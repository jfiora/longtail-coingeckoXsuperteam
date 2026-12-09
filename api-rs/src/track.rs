//! Pure rules for the public track record and diagnostic pushes.
//!
//! A push fires only when a followed asset moves from WAIT to LONG or SHORT.
//! The copy names the asset and the new signal. It never includes a price.
//! A hit rate is emitted only together with N. N of zero has no rate.

use serde_json::{Value, json};

#[derive(Clone)]
pub struct Tally {
    pub address: String,
    pub result: String,
    pub engine_result: Option<String>,
}

pub fn leaves_wait(previous: Option<&str>, current: &str) -> bool {
    previous == Some("wait") && matches!(current, "long" | "short")
}

/// Title and body for a diagnostic push. `None` when the signal is not directional.
pub fn alert_text(asset: &str, side: &str) -> Option<(String, String)> {
    let signal = match side {
        "long" => "LONG",
        "short" => "SHORT",
        _ => return None,
    };
    if asset.is_empty() || asset.len() > 80 {
        return None;
    }
    let title = format!("{asset} signal");
    let body = format!("{asset} left WAIT. Signal is {signal}.");
    Some((title, body))
}

/// Title and body for a thesis resolution push. Only `win` and `loss` emit a push.
pub fn resolved_alert_text(asset: &str, horizon: &str, result: &str) -> Option<(String, String)> {
    let verdict = match result {
        "win" => "CONFIRMED",
        "loss" => "MISSED",
        _ => return None,
    };
    if asset.is_empty() || asset.len() > 80 || horizon.is_empty() || horizon.len() > 16 {
        return None;
    }
    let title = format!("{asset} {horizon} Thesis {verdict}");
    let body = format!("{asset} {horizon} Thesis {verdict} · Tap to reveal stamp");
    Some((title, body))
}

pub fn valid_expo_token(token: &str) -> bool {
    let Some(rest) = token
        .strip_prefix("ExponentPushToken[")
        .or_else(|| token.strip_prefix("ExpoPushToken["))
    else {
        return false;
    };
    let Some(inner) = rest.strip_suffix(']') else {
        return false;
    };
    (8..=120).contains(&inner.len())
        && inner
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

fn tally(results: impl Iterator<Item = String>) -> (u32, u32, u32) {
    let mut wins = 0u32;
    let mut losses = 0u32;
    let mut flats = 0u32;
    for result in results {
        match result.as_str() {
            "win" => wins += 1,
            "loss" => losses += 1,
            "flat" => flats += 1,
            _ => {}
        }
    }
    (wins, losses, flats)
}

fn rate_block(wins: u32, losses: u32, flats: u32) -> Value {
    let n = wins + losses + flats;
    if n == 0 {
        return json!({ "n": 0 });
    }
    json!({
        "n": n,
        "wins": wins,
        "losses": losses,
        "flats": flats,
        "hitRate": wins as f64 / n as f64,
    })
}

/// Auditors are wallets with at least one resolved call. Engine uses only calls that stored an engine result.
pub fn leaderboard(rows: &[Tally]) -> Value {
    let (engine_wins, engine_losses, engine_flats) = tally(
        rows.iter()
            .filter_map(|row| row.engine_result.clone()),
    );
    let mut by_address: Vec<(String, u32, u32, u32)> = Vec::new();
    let mut seen: Vec<String> = Vec::new();
    for row in rows {
        if !matches!(row.result.as_str(), "win" | "loss" | "flat") {
            continue;
        }
        if !seen.iter().any(|address| address == &row.address) {
            seen.push(row.address.clone());
        }
    }
    for address in seen {
        let (wins, losses, flats) = tally(
            rows.iter()
                .filter(|row| row.address == address)
                .map(|row| row.result.clone()),
        );
        if wins + losses + flats > 0 {
            by_address.push((address, wins, losses, flats));
        }
    }
    by_address.sort_by(|a, b| {
        let ar = a.1 as f64 / (a.1 + a.2 + a.3) as f64;
        let br = b.1 as f64 / (b.1 + b.2 + b.3) as f64;
        br.total_cmp(&ar)
            .then_with(|| (b.1 + b.2 + b.3).cmp(&(a.1 + a.2 + a.3)))
            .then_with(|| a.0.cmp(&b.0))
    });
    let auditors: Vec<Value> = by_address
        .into_iter()
        .map(|(address, wins, losses, flats)| {
            let mut block = rate_block(wins, losses, flats);
            if let Some(obj) = block.as_object_mut() {
                obj.insert("address".to_string(), Value::String(address));
            }
            block
        })
        .collect();
    json!({
        "engine": rate_block(engine_wins, engine_losses, engine_flats),
        "auditors": auditors,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_leave_from_wait_alerts() {
        assert!(leaves_wait(Some("wait"), "long"));
        assert!(leaves_wait(Some("wait"), "short"));
        assert!(!leaves_wait(Some("wait"), "wait"));
        assert!(!leaves_wait(None, "long"));
        assert!(!leaves_wait(Some("long"), "short"));
        assert!(!leaves_wait(Some("short"), "wait"));
        assert!(!leaves_wait(Some("long"), "long"));
    }

    #[test]
    fn alert_copy_names_the_asset_and_signal_and_has_no_price() {
        let (title, body) = alert_text("bitcoin", "long").unwrap();
        assert!(title.contains("bitcoin"));
        assert!(body.contains("bitcoin"));
        assert!(body.contains("LONG"));
        assert!(!body.contains('$'));
        assert!(!body.contains('%'));
        assert!(!body.chars().any(|c| c.is_ascii_digit()));
        assert!(alert_text("bitcoin", "wait").is_none());
        assert!(alert_text("bitcoin", "short").unwrap().1.contains("SHORT"));
    }

    #[test]
    fn expo_tokens_are_the_official_shape() {
        assert!(valid_expo_token("ExponentPushToken[abcdefgh]"));
        assert!(valid_expo_token("ExpoPushToken[abc_def-1]"));
        assert!(!valid_expo_token("ExponentPushToken[short]"));
        assert!(!valid_expo_token("ExponentPushToken[abc defgh]"));
        assert!(!valid_expo_token("not-a-token"));
        assert!(!valid_expo_token(""));
    }

    #[test]
    fn a_hit_rate_exists_only_with_n() {
        let board = leaderboard(&[]);
        assert_eq!(board["engine"]["n"], 0);
        assert!(board["engine"].get("hitRate").is_none());
        assert!(board["auditors"].as_array().unwrap().is_empty());

        let board = leaderboard(&[
            Tally {
                address: "a".into(),
                result: "win".into(),
                engine_result: Some("win".into()),
            },
            Tally {
                address: "a".into(),
                result: "loss".into(),
                engine_result: None,
            },
            Tally {
                address: "b".into(),
                result: "flat".into(),
                engine_result: Some("loss".into()),
            },
        ]);
        assert_eq!(board["engine"]["n"], 2);
        assert_eq!(board["engine"]["hitRate"], json!(0.5));
        let auditors = board["auditors"].as_array().unwrap();
        assert_eq!(auditors.len(), 2);
        assert_eq!(auditors[0]["address"], "a");
        assert_eq!(auditors[0]["n"], 2);
        assert_eq!(auditors[0]["hitRate"], json!(0.5));
        assert_eq!(auditors[1]["n"], 1);
        assert!(auditors.iter().all(|row| row.get("hitRate").is_some() && row["n"].as_u64().unwrap() > 0));
    }

    #[test]
    fn resolved_alert_copy_handles_win_loss_and_skips_flat() {
        let (title, body) = resolved_alert_text("nvidia-2", "15m", "win").unwrap();
        assert!(title.contains("nvidia-2"));
        assert!(body.contains("15m"));
        assert!(body.contains("CONFIRMED"));
        assert!(body.contains("Tap to reveal stamp"));
        let (_, loss_body) = resolved_alert_text("bitcoin", "1h", "loss").unwrap();
        assert!(loss_body.contains("MISSED"));
        assert!(resolved_alert_text("bitcoin", "1h", "flat").is_none());
    }
}
