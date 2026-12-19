# Changelog

All notable changes to `p5.paymos` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-19

### Added
- Zero-dependency p5.js addon library (`src/p5.paymos.mjs` ESM + `dist/p5.paymos.js` browser UMD + `types/p5.paymos.d.ts`) compatible with both **p5.js 1.x** (`p5.prototype`) and **p5.js 2.x** (`p5.registerAddon`), in both global mode and instance mode (`new p5(...)`).
- Canvas Hosted Checkout Card (`PaymosCheckoutCard`), compact status badge (`paymosCheckoutBadge`), and pure-JS ISO/IEC 18004 QR Code canvas renderer (`paymosDrawQr` / `encodePaymosQrMatrix`) with dark and cream Paymos palettes and interactive CTA hit-testing (`noopener,noreferrer`).
- Canonical Paymos catalogs: 45 ISO 4217 fiat currencies (`0`/`2`/`3` minor units), 4 stablecoins (`USDT`, `USDC`, `USD1`, `DAI`; `2` decimals) strictly separated from gold-backed `XAUT` (`6` decimals), 13 mainnet deposit networks / 11 withdrawal networks (`NEAR` and `SUI` deposit-only), 9 `InvoiceStatus` values, and 18 canonical webhook event types.
- `PaymosCrypto` zero-dependency conformance module: pure-JS FIPS 180-4 SHA-256 / RFC 2104 HMAC-SHA256 + Web Crypto backend, canonical Merchant API v1 request signing (`Authorization: HMAC-SHA256`, `X-Request-Timestamp`, empty body hash `""`), canonical `POST /v1/invoices/{id}/cancel` (`{"reason": "..."}`) builder, fail-closed constant-time `X-Webhook-Signature` verifier with `previousSecret` rotation, linear-time `O(N)` secret redaction, browser live-key hygiene enforcement, and strict RFC 9457 `ProblemDetails` parser passing all 20/20 Paymos SDK conformance vectors.
- Interactive `examples/checkout-card/` sketch and `assets/p5-paymos-featured.png` (`1500x1000`) directory artwork.
