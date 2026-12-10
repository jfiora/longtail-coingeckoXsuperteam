//! `GET /token-check?mint=<base58>`: 3-second Solana SPL token audit powered by CoinGecko Onchain.
//!
//! Fetches token metadata, top DEX pool, recent buy/sell flow, and optional info/holder metrics
//! (cached 60s), then computes a deterministic `SafetyGrade` (`A`..`F`) with plain-English reasons
//! citing the live CoinGecko numbers. Missing fields stay `null` and are never invented.
use std::{
    sync::Mutex,
    time::{Duration, Instant},
};

use jiff::Timestamp;
use serde::Serialize;
use serde_json::Value;

use crate::{
    cg::Cg,
    sessiondesk::{ApiError, https},
    snapshots::iso,
    tape::is_base58_address,
};

const CACHE_TTL: Duration = Duration::from_secs(60);
const CACHE_CAP: usize = 128;

#[derive(Serialize, Debug, Clone, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct TokenCheck {
    pub mint: String,
    pub asset_id: String,
    pub coin_id: Option<String>,
    pub found: bool,
    pub symbol: Option<String>,
    pub name: Option<String>,
    pub image: Option<String>,
    pub price_usd: Option<f64>,
    pub price_change_24h: Option<f64>,
    pub fdv_usd: Option<f64>,
    pub market_cap_usd: Option<f64>,
    pub volume_24h_usd: Option<f64>,
    pub liquidity_usd: Option<f64>,
    pub pool_address: Option<String>,
    pub pool_pair: Option<String>,
    pub pool_created_at: Option<String>,
    pub pool_age_hours: Option<f64>,
    pub buys_24h: Option<u64>,
    pub sells_24h: Option<u64>,
    pub buyers_24h: Option<u64>,
    pub sellers_24h: Option<u64>,
    pub holder_count: Option<u64>,
    pub top10_holder_pct: Option<f64>,
    pub gt_score: Option<f64>,
    pub mint_authority_active: Option<bool>,
    pub freeze_authority_active: Option<bool>,
    pub is_honeypot: Option<bool>,
    pub grade: &'static str,
    pub safety_score: u32,
    pub high_risk: bool,
    pub reasons: Vec<String>,
    pub fetched_at: String,
    pub source: &'static str,
}

static CHECK_CACHE: Mutex<Vec<(String, Instant, TokenCheck)>> = Mutex::new(Vec::new());

/// Strict Solana mint validation: base58 chars, length 32..=44, and decodes to exactly 32 bytes.
pub fn valid_solana_mint(raw: &str) -> bool {
    let trimmed = raw.trim();
    if !is_base58_address(trimmed) {
        return false;
    }
    bs58::decode(trimmed).into_vec().is_ok_and(|bytes| bytes.len() == 32)
}

fn num(value: Option<&Value>) -> Option<f64> {
    let v = value?;
    v.as_f64()
        .or_else(|| v.as_str().and_then(|s| s.trim().parse::<f64>().ok()))
        .filter(|x| x.is_finite())
}

fn pos_num(value: Option<&Value>) -> Option<f64> {
    num(value).filter(|&x| x > 0.0)
}

fn nonneg_num(value: Option<&Value>) -> Option<f64> {
    num(value).filter(|&x| x >= 0.0)
}

fn uint(value: Option<&Value>) -> Option<u64> {
    let v = value?;
    v.as_u64()
        .or_else(|| v.as_i64().and_then(|n| u64::try_from(n).ok()))
        .or_else(|| v.as_str().and_then(|s| s.trim().parse::<u64>().ok()))
}

fn clean_str(value: Option<&Value>) -> Option<String> {
    value
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty() && !s.eq_ignore_ascii_case("missing.png"))
        .map(str::to_string)
}

fn parse_authority_active(value: Option<&Value>) -> Option<bool> {
    let v = value?;
    if let Some(b) = v.as_bool() {
        return Some(b);
    }
    if v.is_null() {
        return None;
    }
    let s = v.as_str()?.trim().to_ascii_lowercase();
    if s.is_empty() || matches!(s.as_str(), "no" | "false" | "none" | "revoked" | "disabled" | "null") {
        Some(false)
    } else if matches!(s.as_str(), "yes" | "true" | "enabled" | "active") || is_base58_address(v.as_str()?.trim()) {
        Some(true)
    } else {
        None
    }
}

fn compact_usd(n: f64) -> String {
    let abs = n.abs();
    if abs >= 1_000_000_000.0 {
        format!("${:.2}B", n / 1_000_000_000.0)
    } else if abs >= 1_000_000.0 {
        format!("${:.2}M", n / 1_000_000.0)
    } else if abs >= 1_000.0 {
        format!("${:.1}K", n / 1_000.0)
    } else {
        format!("${:.0}", n)
    }
}

fn parse_age_hours(created_at: Option<&str>, now_ms: i64) -> Option<f64> {
    let raw = created_at?.trim();
    if raw.is_empty() {
        return None;
    }
    let ts: Timestamp = raw.parse().ok()?;
    let diff_ms = now_ms - ts.as_millisecond();
    if diff_ms < 0 {
        return Some(0.0);
    }
    Some((diff_ms as f64) / 3_600_000.0)
}

#[derive(Debug, Clone, Default)]
pub struct GradeInput {
    pub found: bool,
    pub has_pool: bool,
    pub liquidity_usd: Option<f64>,
    pub volume_24h_usd: Option<f64>,
    pub pool_age_hours: Option<f64>,
    pub buys_24h: Option<u64>,
    pub sells_24h: Option<u64>,
    pub top10_holder_pct: Option<f64>,
    pub gt_score: Option<f64>,
    pub coin_id: Option<String>,
    pub mint_authority_active: Option<bool>,
    pub freeze_authority_active: Option<bool>,
    pub is_honeypot: Option<bool>,
    pub community_sus_report: Option<f64>,
}

fn rank_of(grade: &str) -> u8 {
    match grade {
        "A" => 4,
        "B" => 3,
        "C" => 2,
        "D" => 1,
        _ => 0,
    }
}

fn cap_grade(current: &'static str, max_allowed: &'static str) -> &'static str {
    if rank_of(current) > rank_of(max_allowed) {
        max_allowed
    } else {
        current
    }
}

/// Deterministic `SafetyGrade` (`A`..`F`) + `safetyScore` (`0..=100`) + factual English reasons.
pub fn compute_safety_grade(input: &GradeInput) -> (&'static str, u32, Vec<String>) {
    let mut reasons = Vec::new();
    if !input.found {
        reasons.push("Token not indexed on CoinGecko Solana Onchain.".into());
        return ("F", 0, reasons);
    }
    if !input.has_pool {
        reasons.push("No active Solana DEX pool found on CoinGecko.".into());
        return ("F", 5, reasons);
    }

    let mut score: i32 = 50;
    let mut cap: &'static str = "A";

    if input.is_honeypot == Some(true) {
        reasons.push("Flagged as potential honeypot by CoinGecko Onchain.".into());
        cap = cap_grade(cap, "F");
        score -= 50;
    }

    if let Some(sus) = input.community_sus_report
        && sus >= 50.0
    {
        reasons.push(format!("High community suspicion reports ({sus:.0}%)."));
        cap = cap_grade(cap, "F");
        score -= 35;
    }

    match input.liquidity_usd {
        Some(liq) if liq >= 500_000.0 => {
            score += 25;
            reasons.push(format!("Deep top-pool liquidity ({}).", compact_usd(liq)));
        }
        Some(liq) if liq >= 100_000.0 => {
            score += 18;
            reasons.push(format!("Healthy top-pool liquidity ({}).", compact_usd(liq)));
        }
        Some(liq) if liq >= 25_000.0 => {
            score += 8;
            reasons.push(format!("Moderate top-pool liquidity ({}).", compact_usd(liq)));
        }
        Some(liq) if liq >= 5_000.0 => {
            score -= 10;
            cap = cap_grade(cap, "C");
            reasons.push(format!("Thin top-pool liquidity ({} — slippage risk).", compact_usd(liq)));
        }
        Some(liq) => {
            score -= 35;
            cap = cap_grade(cap, "F");
            reasons.push(format!("Critical liquidity: only {} in top pool.", compact_usd(liq)));
        }
        None => {
            score -= 30;
            cap = cap_grade(cap, "F");
            reasons.push("Top-pool liquidity unavailable.".into());
        }
    }

    if let Some(vol) = input.volume_24h_usd {
        if vol >= 250_000.0 {
            score += 12;
            reasons.push(format!("Active 24h DEX volume ({}).", compact_usd(vol)));
        } else if vol >= 25_000.0 {
            score += 6;
            reasons.push(format!("Steady 24h DEX volume ({}).", compact_usd(vol)));
        } else if vol < 5_000.0 {
            score -= 8;
            reasons.push(format!("Low 24h DEX volume ({}).", compact_usd(vol)));
        }
    }

    if let Some(hours) = input.pool_age_hours {
        if hours >= 720.0 {
            score += 10;
            reasons.push(format!("Established pool age ({:.0}d).", hours / 24.0));
        } else if hours >= 168.0 {
            score += 5;
            reasons.push(format!("Pool age {:.0}d.", hours / 24.0));
        } else if hours < 24.0 {
            score -= 15;
            cap = cap_grade(cap, "D");
            reasons.push(format!("Very new pool ({:.1}h old — elevated risk).", hours));
        }
    }

    if let (Some(buys), Some(sells)) = (input.buys_24h, input.sells_24h) {
        let total = buys + sells;
        if total >= 20 {
            if sells == 0 {
                score -= 30;
                cap = cap_grade(cap, "F");
                reasons.push(format!("Zero sells across {buys} buys in 24h (possible sell block)."));
            } else {
                let buy_ratio = buys as f64 / total as f64;
                if (0.25..=0.75).contains(&buy_ratio) {
                    score += 5;
                } else if buy_ratio < 0.12 {
                    score -= 6;
                }
                reasons.push(format!("24h pool flow: {buys} buys / {sells} sells."));
            }
        } else if total > 0 {
            reasons.push(format!("Light 24h activity: {buys} buys / {sells} sells."));
        }
    }

    match (input.mint_authority_active, input.freeze_authority_active) {
        (Some(false), Some(false)) => {
            score += 5;
            reasons.push("Mint & freeze authorities revoked.".into());
        }
        _ => {
            if input.mint_authority_active == Some(true) {
                score -= 10;
                cap = cap_grade(cap, "C");
                reasons.push("Mint authority active — supply can be increased.".into());
            }
            if input.freeze_authority_active == Some(true) {
                score -= 12;
                cap = cap_grade(cap, "D");
                reasons.push("Freeze authority active — accounts can be frozen.".into());
            }
        }
    }

    if let Some(top10) = input.top10_holder_pct {
        if top10 >= 70.0 {
            score -= 18;
            cap = cap_grade(cap, "D");
            reasons.push(format!("High holder concentration: top 10 own {top10:.1}%."));
        } else if top10 >= 50.0 {
            score -= 8;
            reasons.push(format!("Elevated concentration: top 10 own {top10:.1}%."));
        } else if top10 <= 25.0 {
            score += 8;
            reasons.push(format!("Distributed ownership: top 10 own {top10:.1}%."));
        } else {
            reasons.push(format!("Top 10 holders own {top10:.1}%."));
        }
    }

    if let Some(id) = input.coin_id.as_deref() {
        score += 5;
        reasons.push(format!("Listed in CoinGecko catalog ({id})."));
    }

    if let Some(gt) = input.gt_score {
        if gt >= 75.0 {
            score += 5;
        } else if gt < 35.0 {
            score -= 8;
        }
        reasons.push(format!("CoinGecko Onchain score: {gt:.0}/100."));
    }

    let final_score = score.clamp(0, 100) as u32;
    let raw_grade = if final_score >= 82 {
        "A"
    } else if final_score >= 68 {
        "B"
    } else if final_score >= 52 {
        "C"
    } else if final_score >= 36 {
        "D"
    } else {
        "F"
    };
    let grade = cap_grade(raw_grade, cap);
    let capped_score = if grade == "F" { final_score.min(35) } else { final_score };
    (grade, capped_score, reasons)
}

fn pick_top_pool(body: &Value) -> Option<&Value> {
    let list = body.get("data").and_then(Value::as_array)?;
    list.iter()
        .filter(|row| {
            row.get("attributes")
                .and_then(|a| a.get("address"))
                .and_then(Value::as_str)
                .is_some_and(is_base58_address)
        })
        .max_by(|a, b| {
            let ra = nonneg_num(a.get("attributes").and_then(|x| x.get("reserve_in_usd"))).unwrap_or(-1.0);
            let rb = nonneg_num(b.get("attributes").and_then(|x| x.get("reserve_in_usd"))).unwrap_or(-1.0);
            ra.total_cmp(&rb)
        })
}

fn top10_from_holders_endpoint(body: &Value) -> Option<f64> {
    let holders = body
        .get("data")
        .and_then(|d| d.get("attributes"))
        .and_then(|a| a.get("holders"))
        .and_then(Value::as_array)?;
    if holders.is_empty() {
        return None;
    }
    let mut sum = 0.0;
    let mut count = 0usize;
    for holder in holders.iter().take(10) {
        if let Some(pct) = nonneg_num(holder.get("percentage")) {
            sum += pct;
            count += 1;
        }
    }
    if count == 0 { None } else { Some(sum.min(100.0)) }
}

fn buys_sells_from_trades(body: &Value) -> Option<(u64, u64)> {
    let list = body.get("data").and_then(Value::as_array)?;
    if list.is_empty() {
        return None;
    }
    let mut buys = 0u64;
    let mut sells = 0u64;
    for row in list {
        match row
            .get("attributes")
            .and_then(|a| a.get("kind"))
            .and_then(Value::as_str)
        {
            Some("buy") => buys += 1,
            Some("sell") => sells += 1,
            _ => {}
        }
    }
    if buys == 0 && sells == 0 {
        None
    } else {
        Some((buys, sells))
    }
}

pub async fn load_token_check(cg: &Cg, raw_mint: &str) -> Result<TokenCheck, ApiError> {
    let mint = raw_mint.trim();
    if !valid_solana_mint(mint) {
        return Err(ApiError {
            status: 400,
            message: "Invalid Solana mint address.".into(),
        });
    }

    if !cg.is_replay() {
        let mut cache = CHECK_CACHE.lock().unwrap();
        cache.retain(|(_, at, _)| at.elapsed() < CACHE_TTL);
        if let Some((_, _, hit)) = cache.iter().find(|(k, ..)| k == mint) {
            return Ok(hit.clone());
        }
    }

    let token_path = format!("/onchain/networks/solana/tokens/{mint}");
    let pools_path = format!("/onchain/networks/solana/tokens/{mint}/pools?page=1");
    let info_path = format!("/onchain/networks/solana/tokens/{mint}/info");

    let (token_res, pools_res, info_res) = tokio::join!(
        cg.get(&token_path, CACHE_TTL),
        cg.get(&pools_path, CACHE_TTL),
        cg.get(&info_path, CACHE_TTL),
    );

    if let Err(err) = &token_res
        && err.missing_key
    {
        return Err(ApiError::from(err.clone()));
    }

    let now_ms = cg.now_ms();
    let fetched_at = iso(cg.now_ts());

    let token_attrs = token_res
        .as_ref()
        .ok()
        .and_then(|v| v.get("data"))
        .and_then(|d| d.get("attributes"));

    let top_pool_attrs = pools_res
        .as_ref()
        .ok()
        .and_then(|v| pick_top_pool(v.as_ref()))
        .and_then(|p| p.get("attributes"));

    let info_attrs = info_res
        .as_ref()
        .ok()
        .and_then(|v| v.get("data"))
        .and_then(|d| d.get("attributes"));

    let found = token_attrs.is_some() || top_pool_attrs.is_some();

    let coin_id = clean_str(token_attrs.and_then(|a| a.get("coingecko_coin_id")))
        .or_else(|| clean_str(info_attrs.and_then(|a| a.get("coingecko_coin_id"))));
    let asset_id = coin_id.clone().unwrap_or_else(|| mint.to_string());

    let symbol = clean_str(token_attrs.and_then(|a| a.get("symbol")))
        .or_else(|| clean_str(info_attrs.and_then(|a| a.get("symbol"))))
        .map(|s| s.to_uppercase());
    let name = clean_str(token_attrs.and_then(|a| a.get("name")))
        .or_else(|| clean_str(info_attrs.and_then(|a| a.get("name"))));
    let image = https(token_attrs.and_then(|a| a.get("image_url")).and_then(Value::as_str))
        .or_else(|| https(info_attrs.and_then(|a| a.get("image_url")).and_then(Value::as_str)));

    let price_usd = pos_num(token_attrs.and_then(|a| a.get("price_usd")))
        .or_else(|| pos_num(top_pool_attrs.and_then(|a| a.get("base_token_price_usd"))))
        .or_else(|| pos_num(top_pool_attrs.and_then(|a| a.get("token_price_usd"))));

    let price_change_24h = num(
        top_pool_attrs
            .and_then(|a| a.get("price_change_percentage"))
            .and_then(|p| p.get("h24")),
    );
    let fdv_usd = pos_num(token_attrs.and_then(|a| a.get("fdv_usd")))
        .or_else(|| pos_num(top_pool_attrs.and_then(|a| a.get("fdv_usd"))));
    let market_cap_usd = pos_num(token_attrs.and_then(|a| a.get("market_cap_usd")))
        .or_else(|| pos_num(top_pool_attrs.and_then(|a| a.get("market_cap_usd"))));

    let volume_24h_usd = nonneg_num(token_attrs.and_then(|a| a.get("volume_usd")).and_then(|v| v.get("h24")))
        .or_else(|| nonneg_num(top_pool_attrs.and_then(|a| a.get("volume_usd")).and_then(|v| v.get("h24"))));

    let pool_address = clean_str(top_pool_attrs.and_then(|a| a.get("address")));
    let pool_pair = clean_str(top_pool_attrs.and_then(|a| a.get("name")));
    let pool_created_at = clean_str(top_pool_attrs.and_then(|a| a.get("pool_created_at")));
    let pool_age_hours = parse_age_hours(pool_created_at.as_deref(), now_ms);

    let liquidity_usd = nonneg_num(top_pool_attrs.and_then(|a| a.get("reserve_in_usd")))
        .or_else(|| nonneg_num(token_attrs.and_then(|a| a.get("total_reserve_in_usd"))));

    let tx_h24 = top_pool_attrs
        .and_then(|a| a.get("transactions"))
        .and_then(|t| t.get("h24"));
    let mut buys_24h = uint(tx_h24.and_then(|t| t.get("buys")));
    let mut sells_24h = uint(tx_h24.and_then(|t| t.get("sells")));
    let buyers_24h = uint(tx_h24.and_then(|t| t.get("buyers")));
    let sellers_24h = uint(tx_h24.and_then(|t| t.get("sellers")));

    if found && buys_24h.is_none() && sells_24h.is_none() && pool_address.is_some() {
        let trades_path = format!("/onchain/networks/solana/tokens/{mint}/trades");
        if let Ok(trades_body) = cg.get(&trades_path, CACHE_TTL).await
            && let Some((b, s)) = buys_sells_from_trades(trades_body.as_ref())
        {
            buys_24h = Some(b);
            sells_24h = Some(s);
        }
    }

    let holders_obj = info_attrs.and_then(|a| a.get("holders"));
    let holder_count = uint(holders_obj.and_then(|h| h.get("count")));
    let mut top10_holder_pct = nonneg_num(
        holders_obj
            .and_then(|h| h.get("distribution_percentage"))
            .and_then(|d| d.get("top_10")),
    );

    if found && top10_holder_pct.is_none() {
        let holders_path = format!("/onchain/networks/solana/tokens/{mint}/top_holders");
        if let Ok(holders_body) = cg.get(&holders_path, CACHE_TTL).await {
            top10_holder_pct = top10_from_holders_endpoint(holders_body.as_ref());
        }
    }

    let gt_score = nonneg_num(info_attrs.and_then(|a| a.get("gt_score")));
    let mint_authority_active = parse_authority_active(info_attrs.and_then(|a| a.get("mint_authority")));
    let freeze_authority_active = parse_authority_active(info_attrs.and_then(|a| a.get("freeze_authority")));
    let is_honeypot = info_attrs.and_then(|a| a.get("is_honeypot")).and_then(Value::as_bool);
    let community_sus_report = nonneg_num(top_pool_attrs.and_then(|a| a.get("community_sus_report")));

    let (grade, safety_score, reasons) = compute_safety_grade(&GradeInput {
        found,
        has_pool: pool_address.is_some(),
        liquidity_usd,
        volume_24h_usd,
        pool_age_hours,
        buys_24h,
        sells_24h,
        top10_holder_pct,
        gt_score,
        coin_id: coin_id.clone(),
        mint_authority_active,
        freeze_authority_active,
        is_honeypot,
        community_sus_report,
    });

    let result = TokenCheck {
        mint: mint.to_string(),
        asset_id,
        coin_id,
        found,
        symbol,
        name,
        image,
        price_usd,
        price_change_24h,
        fdv_usd,
        market_cap_usd,
        volume_24h_usd,
        liquidity_usd,
        pool_address,
        pool_pair,
        pool_created_at,
        pool_age_hours,
        buys_24h,
        sells_24h,
        buyers_24h,
        sellers_24h,
        holder_count,
        top10_holder_pct,
        gt_score,
        mint_authority_active,
        freeze_authority_active,
        is_honeypot,
        grade,
        safety_score,
        high_risk: grade == "F",
        reasons,
        fetched_at,
        source: "coingecko-onchain",
    };

    if !cg.is_replay() {
        let mut cache = CHECK_CACHE.lock().unwrap();
        cache.retain(|(k, at, _)| k != mint && at.elapsed() < CACHE_TTL);
        if cache.len() >= CACHE_CAP {
            cache.remove(0);
        }
        cache.push((mint.to_string(), Instant::now(), result.clone()));
    }

    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::session::et_instant;
    use serde_json::json;
    use std::{collections::HashMap, sync::Arc};

    const ORIGIN: &str = "https://pro-api.coingecko.com/api/v3";
    const BONK_MINT: &str = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
    const BONK_POOL: &str = "8QaXeHBrShJTdtN1rWHbp3pDTN4Y7hG6c6u4s225nP7o";

    #[test]
    fn validates_solana_mint_addresses() {
        assert!(valid_solana_mint(BONK_MINT));
        assert!(valid_solana_mint("So11111111111111111111111111111111111111112"));
        assert!(!valid_solana_mint("not-a-mint"));
        assert!(!valid_solana_mint("../etc/passwd"));
        assert!(!valid_solana_mint("0OIl111111111111111111111111111111111111111"));
        assert!(!valid_solana_mint("1111"));
    }

    #[tokio::test]
    async fn invalid_mint_returns_400() {
        let cg = Cg::replay(HashMap::new(), et_instant(2026, 12, 10, 12, 0), ORIGIN);
        let err = load_token_check(&cg, "bad-mint").await.unwrap_err();
        assert_eq!(err.status, 400);
    }

    #[tokio::test]
    async fn healthy_solana_mint_grades_a_with_real_metrics() {
        let now_ms = et_instant(2026, 12, 10, 12, 0);
        let mut r = HashMap::new();
        r.insert(
            format!("/onchain/networks/solana/tokens/{BONK_MINT}"),
            Ok(Arc::new(json!({
                "data": {
                    "attributes": {
                        "address": BONK_MINT,
                        "symbol": "bonk",
                        "name": "Bonk",
                        "coingecko_coin_id": "bonk",
                        "image_url": "https://assets.coingecko.com/bonk.png",
                        "price_usd": "0.000018",
                        "fdv_usd": "1400000000",
                        "market_cap_usd": "1300000000",
                        "total_reserve_in_usd": "5400000",
                        "volume_usd": { "h24": "42000000" }
                    }
                }
            }))),
        );
        r.insert(
            format!("/onchain/networks/solana/tokens/{BONK_MINT}/pools?page=1"),
            Ok(Arc::new(json!({
                "data": [{
                    "attributes": {
                        "address": BONK_POOL,
                        "name": "BONK / SOL",
                        "pool_created_at": "2023-06-01T00:00:00Z",
                        "reserve_in_usd": "2100000",
                        "price_change_percentage": { "h24": "4.2" },
                        "transactions": {
                            "h24": { "buys": 1420, "sells": 1310, "buyers": 620, "sellers": 580 }
                        }
                    }
                }]
            }))),
        );
        r.insert(
            format!("/onchain/networks/solana/tokens/{BONK_MINT}/info"),
            Ok(Arc::new(json!({
                "data": {
                    "attributes": {
                        "gt_score": 88.5,
                        "mint_authority": "no",
                        "freeze_authority": "no",
                        "is_honeypot": false,
                        "holders": {
                            "count": 820000,
                            "distribution_percentage": { "top_10": "19.4" }
                        }
                    }
                }
            }))),
        );
        let cg = Cg::replay(r, now_ms, ORIGIN);
        let res = load_token_check(&cg, BONK_MINT).await.unwrap();
        assert!(res.found);
        assert_eq!(res.grade, "A");
        assert!(!res.high_risk);
        assert_eq!(res.asset_id, "bonk");
        assert_eq!(res.pool_address.as_deref(), Some(BONK_POOL));
        assert_eq!(res.buys_24h, Some(1420));
        assert_eq!(res.sells_24h, Some(1310));
        assert_eq!(res.top10_holder_pct, Some(19.4));
        assert_eq!(res.mint_authority_active, Some(false));
        assert!(!res.reasons.is_empty());
    }

    #[tokio::test]
    async fn valid_mint_without_pool_grades_f_and_never_invents_metrics() {
        let now_ms = et_instant(2026, 12, 10, 12, 0);
        let mut r = HashMap::new();
        r.insert(
            format!("/onchain/networks/solana/tokens/{BONK_MINT}"),
            Ok(Arc::new(json!({
                "data": {
                    "attributes": {
                        "address": BONK_MINT,
                        "symbol": "GHOST",
                        "name": "Ghost Token"
                    }
                }
            }))),
        );
        r.insert(
            format!("/onchain/networks/solana/tokens/{BONK_MINT}/pools?page=1"),
            Ok(Arc::new(json!({ "data": [] }))),
        );
        let cg = Cg::replay(r, now_ms, ORIGIN);
        let res = load_token_check(&cg, BONK_MINT).await.unwrap();
        assert!(res.found);
        assert_eq!(res.grade, "F");
        assert!(res.high_risk);
        assert_eq!(res.asset_id, BONK_MINT);
        assert_eq!(res.pool_address, None);
        assert_eq!(res.liquidity_usd, None);
        assert_eq!(res.price_usd, None);
        assert_eq!(res.buys_24h, None);
    }

    #[test]
    fn zero_sells_honeypot_pattern_caps_at_f() {
        let (grade, score, reasons) = compute_safety_grade(&GradeInput {
            found: true,
            has_pool: true,
            liquidity_usd: Some(250_000.0),
            volume_24h_usd: Some(100_000.0),
            pool_age_hours: Some(200.0),
            buys_24h: Some(45),
            sells_24h: Some(0),
            ..Default::default()
        });
        assert_eq!(grade, "F");
        assert!(score <= 35);
        assert!(reasons.iter().any(|r| r.contains("Zero sells")));
    }
}
