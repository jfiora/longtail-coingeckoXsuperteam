//! Server-side Seeker Genesis Token (SGT) verification via Sign-In-With-Solana (SIWS).
//!
//! Two mandatory halves (per Solana Mobile `seeker-genesis-token` guidelines):
//! 1. Verify wallet ownership via a server-issued, single-use, short-lived SIWS payload
//!    pinned to `solana:mainnet` — deriving the Ed25519 verifying key strictly from `address`.
//! 2. Verify that `address` holds at least one non-zero Token-2022 SGT mint whose
//!    `TokenGroupMember.group` and `MetadataPointer.metadataAddress` match the official
//!    Seeker Genesis Token group mint (`GT22s89nU4iWFkNXj1Bw6uYhJJWDRPpShHt4Bk8f99Te`).
//!
//! RPC lookups are strictly read-only (`getTokenAccountsByOwner` + `getMultipleAccounts`).
use std::time::Duration;

use ed25519_dalek::{Signature, Verifier, VerifyingKey};
use futures::future::BoxFuture;
use jiff::{SignedDuration, Timestamp};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::{env, snapshots};

pub const TOKEN_2022_PROGRAM_ID: &str = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
pub const SGT_GROUP_MINT: &str = "GT22s89nU4iWFkNXj1Bw6uYhJJWDRPpShHt4Bk8f99Te";
pub const SGT_MINT_AUTHORITY: &str = "GT2zuHVaZQYZSyQMgJPLzvkmyztfyXg2NJunqFp4p3A4";
pub const SIWS_TTL_SECS: i64 = 300;
const DEFAULT_MAINNET_RPC: &str = "https://api.mainnet-beta.solana.com";

#[derive(Serialize, Deserialize, Debug, Clone, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SiwsPayload {
    pub chain_id: String,
    pub domain: String,
    pub expiration_time: String,
    pub issued_at: String,
    pub nonce: String,
    pub statement: String,
    pub uri: String,
    pub version: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SgtError {
    RpcUnavailable,
}

pub trait SgtLookup: Send + Sync {
    fn mints_of<'a>(&'a self, address: &'a str) -> BoxFuture<'a, Result<Vec<String>, SgtError>>;
}

pub fn issue_siws(now: Timestamp, domain: &str, uri: &str) -> SiwsPayload {
    let mut bytes = [0u8; 16];
    getrandom::fill(&mut bytes).expect("os entropy");
    let nonce: String = bytes.iter().map(|b| format!("{b:02x}")).collect();
    let exp = now
        .checked_add(SignedDuration::from_secs(SIWS_TTL_SECS))
        .unwrap_or(now);
    SiwsPayload {
        chain_id: "solana:mainnet".into(),
        domain: domain.to_string(),
        expiration_time: snapshots::iso(exp),
        issued_at: snapshots::iso(now),
        nonce,
        statement: "Sign in to verify Seeker ownership".into(),
        uri: uri.to_string(),
        version: "1".into(),
    }
}

/// Verifies an Ed25519 SIWS signature by deriving the verifying key strictly from `address`
/// and checking that the signed text matches the server-issued payload fields.
pub fn verify_siws_signature(
    issued: &SiwsPayload,
    address: &str,
    signature: &[u8],
    signed_message: &[u8],
    now: Timestamp,
) -> Result<(), &'static str> {
    if signature.len() != 64 {
        return Err("Malformed signature.");
    }
    if signed_message.is_empty() || signed_message.len() > 2048 {
        return Err("Malformed signed message.");
    }
    let pk = bs58::decode(address)
        .into_vec()
        .map_err(|_| "Malformed address.")?;
    if pk.len() != 32 {
        return Err("Malformed address.");
    }
    let exp_ts: Timestamp = issued
        .expiration_time
        .parse()
        .map_err(|_| "Invalid issued payload.")?;
    if exp_ts <= now {
        return Err("Verification challenge has expired.");
    }

    let text = std::str::from_utf8(signed_message).map_err(|_| "Malformed signed message.")?;
    // Verify server-pinned fields are bound inside the signed SIWS message.
    let header = format!("{} wants you to sign in with your Solana account:", issued.domain);
    if !text.starts_with(&header) {
        return Err("Signed message domain mismatch.");
    }
    for required in [
        address,
        issued.statement.as_str(),
        &format!("URI: {}", issued.uri),
        &format!("Version: {}", issued.version),
        &format!("Chain ID: {}", issued.chain_id),
        &format!("Nonce: {}", issued.nonce),
        &format!("Issued At: {}", issued.issued_at),
        &format!("Expiration Time: {}", issued.expiration_time),
    ] {
        if !text.contains(required) {
            return Err("Signed message does not match issued challenge.");
        }
    }

    let key = VerifyingKey::from_bytes(pk[..].try_into().expect("32"))
        .map_err(|_| "Invalid wallet key.")?;
    let sig = Signature::from_bytes(signature.try_into().expect("64"));
    key.verify(signed_message, &sig)
        .map_err(|_| "The signature does not match this wallet.")
}

/// Extracts non-zero Token-2022 mints held by the wallet (preserving frozen accounts, skipping 0 balances).
pub fn candidate_token2022_mints(token_accounts_result: &Value) -> Vec<String> {
    let Some(list) = token_accounts_result.get("value").and_then(Value::as_array) else {
        return Vec::new();
    };
    let mut mints = Vec::new();
    for entry in list {
        let info = entry
            .get("account")
            .and_then(|a| a.get("data"))
            .and_then(|d| d.get("parsed"))
            .and_then(|p| p.get("info"));
        let Some(info) = info else { continue };
        let amount = info
            .get("tokenAmount")
            .and_then(|t| t.get("amount"))
            .and_then(Value::as_str)
            .and_then(|s| s.parse::<u128>().ok())
            .unwrap_or(0);
        if amount == 0 {
            continue;
        }
        if let Some(mint) = info.get("mint").and_then(Value::as_str)
            && !mints.iter().any(|m| m == mint)
        {
            mints.push(mint.to_string());
        }
    }
    mints
}

/// Returns true iff a parsed Token-2022 mint account is an authentic Seeker Genesis Token.
pub fn is_authentic_sgt_mint_account(account: &Value) -> bool {
    let Some(info) = account
        .get("data")
        .and_then(|d| d.get("parsed"))
        .and_then(|p| p.get("info"))
    else {
        return false;
    };
    if let Some(authority) = info.get("mintAuthority").and_then(Value::as_str)
        && authority != SGT_MINT_AUTHORITY
    {
        return false;
    }
    let Some(extensions) = info.get("extensions").and_then(Value::as_array) else {
        return false;
    };
    let mut group_ok = false;
    let mut pointer_ok = false;
    for ext in extensions {
        let kind = ext.get("extension").and_then(Value::as_str).unwrap_or("");
        let state = ext.get("state");
        if kind == "tokenGroupMember"
            && state.and_then(|s| s.get("group")).and_then(Value::as_str) == Some(SGT_GROUP_MINT)
        {
            group_ok = true;
        }
        if kind == "metadataPointer"
            && state
                .and_then(|s| s.get("metadataAddress"))
                .and_then(Value::as_str)
                == Some(SGT_GROUP_MINT)
        {
            pointer_ok = true;
        }
    }
    group_ok && pointer_ok
}

pub struct MainnetSgtLookup {
    rpc_url: String,
    http: reqwest::Client,
    dev_allowlist: Vec<String>,
}

impl MainnetSgtLookup {
    pub fn from_env() -> Self {
        let rpc_url = env::var("SEEKER_MAINNET_RPC_URL")
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| DEFAULT_MAINNET_RPC.to_string());
        let dev_allowlist = env::var("SEEKER_DEV_ALLOWLIST")
            .map(|raw| {
                raw.split(',')
                    .map(|s| s.trim().to_string())
                    .filter(|s| !s.is_empty())
                    .collect()
            })
            .unwrap_or_default();
        let http = reqwest::Client::builder()
            .timeout(Duration::from_secs(12))
            .build()
            .unwrap_or_else(|_| reqwest::Client::new());
        Self {
            rpc_url,
            http,
            dev_allowlist,
        }
    }

    async fn rpc_call(&self, method: &str, params: Value) -> Result<Value, SgtError> {
        let response = self
            .http
            .post(&self.rpc_url)
            .json(&json!({
                "jsonrpc": "2.0",
                "id": 1,
                "method": method,
                "params": params,
            }))
            .send()
            .await
            .map_err(|_| SgtError::RpcUnavailable)?;
        if !response.status().is_success() {
            return Err(SgtError::RpcUnavailable);
        }
        let body: Value = response.json().await.map_err(|_| SgtError::RpcUnavailable)?;
        if body.get("error").is_some() {
            return Err(SgtError::RpcUnavailable);
        }
        body.get("result").cloned().ok_or(SgtError::RpcUnavailable)
    }
}

impl SgtLookup for MainnetSgtLookup {
    fn mints_of<'a>(&'a self, address: &'a str) -> BoxFuture<'a, Result<Vec<String>, SgtError>> {
        Box::pin(async move {
            if self.dev_allowlist.iter().any(|allowed| allowed == address) {
                return Ok(vec![format!("dev-allowlist:{address}")]);
            }
            let accounts = self
                .rpc_call(
                    "getTokenAccountsByOwner",
                    json!([
                        address,
                        { "programId": TOKEN_2022_PROGRAM_ID },
                        { "encoding": "jsonParsed" }
                    ]),
                )
                .await?;
            let candidates = candidate_token2022_mints(&accounts);
            if candidates.is_empty() {
                return Ok(Vec::new());
            }
            let mut verified = Vec::new();
            for chunk in candidates.chunks(100) {
                let mints_res = self
                    .rpc_call(
                        "getMultipleAccounts",
                        json!([chunk, { "encoding": "jsonParsed" }]),
                    )
                    .await?;
                let values = mints_res
                    .get("value")
                    .and_then(Value::as_array)
                    .ok_or(SgtError::RpcUnavailable)?;
                for (mint, account) in chunk.iter().zip(values.iter()) {
                    if !account.is_null() && is_authentic_sgt_mint_account(account) {
                        verified.push(mint.clone());
                    }
                }
            }
            Ok(verified)
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ed25519_dalek::{Signer, SigningKey};

    #[test]
    fn siws_verifies_authentic_signature_and_rejects_forgery_or_mismatch() {
        let now: Timestamp = "2026-12-10T15:00:00Z".parse().unwrap();
        let issued = issue_siws(now, "macrostrategy.app", "https://macrostrategy.app");
        let signing = SigningKey::from_bytes(&[7u8; 32]);
        let address = bs58::encode(signing.verifying_key().to_bytes()).into_string();

        let message = format!(
            "{} wants you to sign in with your Solana account:\n{}\n\n{}\n\nURI: {}\nVersion: {}\nChain ID: {}\nNonce: {}\nIssued At: {}\nExpiration Time: {}",
            issued.domain,
            address,
            issued.statement,
            issued.uri,
            issued.version,
            issued.chain_id,
            issued.nonce,
            issued.issued_at,
            issued.expiration_time
        );
        let sig = signing.sign(message.as_bytes()).to_bytes();

        assert!(verify_siws_signature(&issued, &address, &sig, message.as_bytes(), now).is_ok());

        // Different wallet address with same signature must fail
        let other = SigningKey::from_bytes(&[9u8; 32]);
        let other_addr = bs58::encode(other.verifying_key().to_bytes()).into_string();
        assert!(verify_siws_signature(&issued, &other_addr, &sig, message.as_bytes(), now).is_err());

        // Expired challenge must fail
        let later = now.checked_add(SignedDuration::from_secs(SIWS_TTL_SECS + 1)).unwrap();
        assert!(verify_siws_signature(&issued, &address, &sig, message.as_bytes(), later).is_err());
    }

    #[test]
    fn token2022_sgt_check_skips_zero_balance_accepts_frozen_and_requires_both_extensions() {
        let accounts = json!({
            "value": [
                {
                    "account": {
                        "data": {
                            "parsed": {
                                "info": {
                                    "mint": "MintZeroBalance1111111111111111111111111111",
                                    "state": "initialized",
                                    "tokenAmount": { "amount": "0" }
                                }
                            }
                        }
                    }
                },
                {
                    "account": {
                        "data": {
                            "parsed": {
                                "info": {
                                    "mint": "MintFrozenValid1111111111111111111111111111",
                                    "state": "frozen",
                                    "tokenAmount": { "amount": "1" }
                                }
                            }
                        }
                    }
                }
            ]
        });
        assert_eq!(
            candidate_token2022_mints(&accounts),
            vec!["MintFrozenValid1111111111111111111111111111".to_string()]
        );

        let authentic = json!({
            "data": {
                "parsed": {
                    "info": {
                        "mintAuthority": SGT_MINT_AUTHORITY,
                        "extensions": [
                            { "extension": "tokenGroupMember", "state": { "group": SGT_GROUP_MINT } },
                            { "extension": "metadataPointer", "state": { "metadataAddress": SGT_GROUP_MINT } }
                        ]
                    }
                }
            }
        });
        assert!(is_authentic_sgt_mint_account(&authentic));

        let spoofed = json!({
            "data": {
                "parsed": {
                    "info": {
                        "mintAuthority": SGT_MINT_AUTHORITY,
                        "extensions": [
                            { "extension": "tokenGroupMember", "state": { "group": SGT_GROUP_MINT } },
                            { "extension": "metadataPointer", "state": { "metadataAddress": "WrongGroup11111111111111111111111111111111" } }
                        ]
                    }
                }
            }
        });
        assert!(!is_authentic_sgt_mint_account(&spoofed));
    }
}
