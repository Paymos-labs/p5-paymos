/*!
 * p5.paymos v1.0.0 — Generated from src/p5.paymos.mjs (do not edit directly)
 * Zero-dependency p5.js addon for Paymos crypto checkout cards, canvas badges,
 * scannable QR codes, and Paymos Merchant API v1 crypto utilities.
 * License: MIT | Copyright (c) 2026 Paymos Labs | https://paymos.io/docs/overview
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && typeof module.exports === "object") {
    module.exports = api;
  } else if (typeof define === "function" && define.amd) {
    define([], function () {
      return api;
    });
  } else if (root) {
    root.PaymosP5 = api;
    if (root.p5) {
      api.registerPaymosAddon(root.p5);
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LIBRARY_VERSION = "1.0.0";
  const LIBRARY_NAME = "p5.paymos";
  const PAYMOS_USER_AGENT = `paymos-p5/${LIBRARY_VERSION}`;

  /** Single shared Paymos Merchant API v1 origin (serves both Production and Sandbox keys). */
  const PAYMOS_API_ORIGIN = "https://api.paymos.io";
  const ALLOWED_API_ORIGINS = Object.freeze([PAYMOS_API_ORIGIN]);

  /** Canonical Paymos Hosted Checkout origins. */
  const PAYMOS_CHECKOUT_ORIGIN = "https://checkout.paymos.io";
  const PAYMOS_SHORT_CHECKOUT_ORIGIN = "https://pay.paymos.io";
  const PAYMOS_PROBLEM_TYPE_BASE = "https://paymos.io/docs/errors/codes#";

  const PAYMOS_AUTH_SCHEME = "HMAC-SHA256";
  const PAYMOS_TIMESTAMP_HEADER = "X-Request-Timestamp";
  const PAYMOS_WEBHOOK_SIGNATURE_HEADER = "X-Webhook-Signature";

  /** Exact 4 supported Paymos stablecoins (2 invoice decimal places). */
  const PAYMOS_STABLECOINS = Object.freeze(["USDT", "USDC", "USD1", "DAI"]);

  /** Exact 1 supported gold-backed real-world asset (6 invoice decimal places; never a stablecoin). */
  const PAYMOS_GOLD_BACKED_ASSETS = Object.freeze(["XAUT"]);

  /** All 5 accepted Paymos settlement crypto assets (4 stablecoins + gold-backed XAUT). */
  const PAYMOS_CRYPTO_ASSETS = Object.freeze([
    ...PAYMOS_STABLECOINS,
    ...PAYMOS_GOLD_BACKED_ASSETS,
  ]);

  /** Canonical invoice decimal precision for each supported crypto asset. */
  const CRYPTO_INVOICE_DECIMALS = Object.freeze({
    USDT: 2,
    USDC: 2,
    USD1: 2,
    DAI: 2,
    XAUT: 6,
  });

  /** Asset metadata strictly separating stablecoins from gold-backed XAUT. */
  const CRYPTO_ASSET_INFO = Object.freeze({
    USDT: Object.freeze({
      code: "USDT",
      name: "Tether USD",
      category: "stablecoin",
      invoiceDecimals: 2,
    }),
    USDC: Object.freeze({
      code: "USDC",
      name: "USD Coin",
      category: "stablecoin",
      invoiceDecimals: 2,
    }),
    USD1: Object.freeze({
      code: "USD1",
      name: "World Liberty USD1",
      category: "stablecoin",
      invoiceDecimals: 2,
    }),
    DAI: Object.freeze({
      code: "DAI",
      name: "Dai",
      category: "stablecoin",
      invoiceDecimals: 2,
    }),
    XAUT: Object.freeze({
      code: "XAUT",
      name: "Tether Gold",
      category: "gold_backed",
      invoiceDecimals: 6,
    }),
  });

  /** Exact 13 mainnet deposit networks (canonical API wire codes; Tron uses TRC20). */
  const PAYMOS_DEPOSIT_NETWORKS = Object.freeze([
    "TRC20",
    "ERC20",
    "BEP20",
    "POLYGON",
    "ARBITRUM",
    "OPTIMISM",
    "BASE",
    "TON",
    "AVAX",
    "SOL",
    "NEAR",
    "SUI",
    "PLASMA",
  ]);

  /** Exact 11 mainnet withdrawal networks (NEAR and SUI are deposit-only). */
  const PAYMOS_WITHDRAWAL_NETWORKS = Object.freeze([
    "TRC20",
    "ERC20",
    "BEP20",
    "POLYGON",
    "ARBITRUM",
    "OPTIMISM",
    "BASE",
    "TON",
    "AVAX",
    "SOL",
    "PLASMA",
  ]);

  /** Networks accepted for deposits only (withdrawals are not supported). */
  const PAYMOS_DEPOSIT_ONLY_NETWORKS = Object.freeze(["NEAR", "SUI"]);

  /** Canonical network labels, withdrawal availability, and supported assets. */
  const NETWORK_METADATA = Object.freeze({
    TRC20: Object.freeze({
      code: "TRC20",
      label: "Tron (TRC20)",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT"]),
    }),
    ERC20: Object.freeze({
      code: "ERC20",
      label: "Ethereum (ERC20)",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC", "USD1", "DAI", "XAUT"]),
    }),
    BEP20: Object.freeze({
      code: "BEP20",
      label: "BNB Smart Chain (BEP20)",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    POLYGON: Object.freeze({
      code: "POLYGON",
      label: "Polygon",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    ARBITRUM: Object.freeze({
      code: "ARBITRUM",
      label: "Arbitrum",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    OPTIMISM: Object.freeze({
      code: "OPTIMISM",
      label: "Optimism",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    BASE: Object.freeze({
      code: "BASE",
      label: "Base",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDC"]),
    }),
    TON: Object.freeze({
      code: "TON",
      label: "TON",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT"]),
    }),
    AVAX: Object.freeze({
      code: "AVAX",
      label: "Avalanche",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    SOL: Object.freeze({
      code: "SOL",
      label: "Solana",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT", "USDC", "USD1"]),
    }),
    NEAR: Object.freeze({
      code: "NEAR",
      label: "NEAR (deposits only)",
      withdrawalsSupported: false,
      assets: Object.freeze(["USDT", "USDC"]),
    }),
    SUI: Object.freeze({
      code: "SUI",
      label: "Sui (deposits only)",
      withdrawalsSupported: false,
      assets: Object.freeze(["USDC"]),
    }),
    PLASMA: Object.freeze({
      code: "PLASMA",
      label: "Plasma",
      withdrawalsSupported: true,
      assets: Object.freeze(["USDT"]),
    }),
  });

  /**
   * Exact 45 Paymos ISO 4217 fiat currencies mapped to minor-unit precision:
   * - 0 decimals (4): JPY, KRW, VND, CLP
   * - 3 decimals (2): BHD, KWD
   * - 2 decimals (39): all remaining supported fiat currencies
   */
  const FIAT_MINOR_UNITS = Object.freeze({
    USD: 2,
    EUR: 2,
    GBP: 2,
    CHF: 2,
    CAD: 2,
    AUD: 2,
    NZD: 2,
    JPY: 0,
    PLN: 2,
    CZK: 2,
    DKK: 2,
    SEK: 2,
    NOK: 2,
    HUF: 2,
    RUB: 2,
    UAH: 2,
    GEL: 2,
    CNY: 2,
    HKD: 2,
    KRW: 0,
    INR: 2,
    IDR: 2,
    MYR: 2,
    PHP: 2,
    THB: 2,
    VND: 0,
    PKR: 2,
    SGD: 2,
    BRL: 2,
    MXN: 2,
    ARS: 2,
    CLP: 0,
    TRY: 2,
    AED: 2,
    ILS: 2,
    NGN: 2,
    ZAR: 2,
    BDT: 2,
    BHD: 3,
    BMD: 2,
    KWD: 3,
    LKR: 2,
    MMK: 2,
    SAR: 2,
    TWD: 2,
  });

  /** Exact 45 ISO 4217 fiat invoicing currency codes. */
  const PAYMOS_FIAT_CURRENCIES = Object.freeze(Object.keys(FIAT_MINOR_UNITS));

  /** All 50 supported Paymos invoice pricing currencies (45 fiat + 5 crypto assets). */
  const PAYMOS_CURRENCIES = Object.freeze([
    ...PAYMOS_FIAT_CURRENCIES,
    ...PAYMOS_CRYPTO_ASSETS,
  ]);

  /** Exact 9 canonical Paymos InvoiceStatus values. */
  const PAYMOS_INVOICE_STATUSES = Object.freeze([
    "awaiting_client",
    "awaiting_payment",
    "confirming",
    "underpaid_waiting",
    "paid",
    "paid_over",
    "underpaid",
    "expired",
    "cancelled",
  ]);

  /** Terminal Paymos invoice statuses (5). */
  const PAYMOS_TERMINAL_INVOICE_STATUSES = Object.freeze([
    "paid",
    "paid_over",
    "underpaid",
    "expired",
    "cancelled",
  ]);

  /** Human-readable display labels and semantic tones for all 9 invoice statuses. */
  const INVOICE_STATUS_META = Object.freeze({
    awaiting_client: Object.freeze({
      status: "awaiting_client",
      label: "Awaiting Client",
      tone: "neutral",
      terminal: false,
    }),
    awaiting_payment: Object.freeze({
      status: "awaiting_payment",
      label: "Awaiting Payment",
      tone: "pending",
      terminal: false,
    }),
    confirming: Object.freeze({
      status: "confirming",
      label: "Confirming",
      tone: "info",
      terminal: false,
    }),
    underpaid_waiting: Object.freeze({
      status: "underpaid_waiting",
      label: "Underpaid (Waiting)",
      tone: "warning",
      terminal: false,
    }),
    paid: Object.freeze({
      status: "paid",
      label: "Paid",
      tone: "success",
      terminal: true,
    }),
    paid_over: Object.freeze({
      status: "paid_over",
      label: "Paid Over",
      tone: "success",
      terminal: true,
    }),
    underpaid: Object.freeze({
      status: "underpaid",
      label: "Underpaid",
      tone: "warning",
      terminal: true,
    }),
    expired: Object.freeze({
      status: "expired",
      label: "Expired",
      tone: "muted",
      terminal: true,
    }),
    cancelled: Object.freeze({
      status: "cancelled",
      label: "Cancelled",
      tone: "danger",
      terminal: true,
    }),
  });

  /** Invoice webhook event types (9). */
  const PAYMOS_INVOICE_WEBHOOK_EVENTS = Object.freeze([
    "invoice.awaiting_payment",
    "invoice.confirming",
    "invoice.underpaid_waiting",
    "invoice.paid",
    "invoice.paid_over",
    "invoice.underpaid",
    "invoice.expired",
    "invoice.cancelled",
    "invoice.paid_late",
  ]);

  /** Withdrawal webhook event types (6; also covers refunds where data.type === "refund"). */
  const PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS = Object.freeze([
    "withdrawal.created",
    "withdrawal.processing",
    "withdrawal.completed",
    "withdrawal.failed",
    "withdrawal.cancelled",
    "withdrawal.completion_rewound",
  ]);

  /** Payment channel deposit webhook event types (3). */
  const PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS = Object.freeze([
    "payment_channel.deposit.confirming",
    "payment_channel.deposit.reorged",
    "payment_channel.deposit.confirmed",
  ]);

  /** Exact 18 canonical Paymos webhook event types. */
  const PAYMOS_WEBHOOK_EVENTS = Object.freeze([
    ...PAYMOS_INVOICE_WEBHOOK_EVENTS,
    ...PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS,
    ...PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS,
  ]);

  /** Canonical HTTP error categories from Paymos SDK conformance contract. */
  const PAYMOS_HTTP_ERROR_CATEGORIES = Object.freeze({
    400: "validation",
    401: "authentication",
    403: "permission",
    404: "not_found",
    409: "conflict",
    410: "gone",
    429: "rate_limit",
    500: "server",
    503: "unavailable",
  });

  /** Canonical Paymos fee truths (custodial processor; no cards or fiat off-ramp). */
  const PAYMOS_FEES = Object.freeze({
    incomingStandardPercent: "1.0",
    incomingHighVolumeMinPercent: "0.3",
    withdrawalPaymosCommission: "0",
    payerPassThroughMinPercent: 0,
    payerPassThroughMaxPercent: 100,
  });

  /** Canonical Paymos identifier and credential prefixes. */
  const PAYMOS_ID_PREFIXES = Object.freeze({
    paymentKey: "pk_",
    payoutKey: "rk_",
    apiSecret: "sk_",
    payoutSecretLegacy: "rs_",
    webhookSecret: "whsec_",
    widgetKey: "wgt_",
    invoice: "inv_",
    withdrawal: "wdr_",
    paymentChannel: "pc_",
    paymentChannelDeposit: "pcd_",
    event: "evt_",
    project: "prj_",
  });

  /** Canonical RFC 9457 ProblemDetails response headers. */
  const PROBLEM_JSON_HEADERS = Object.freeze({
    "Content-Type": "application/problem+json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });

  /** Paymos visual brand themes for p5.js canvas components (`dark` and `cream`). */
  const PAYMOS_THEMES = Object.freeze({
    dark: Object.freeze({
      name: "dark",
      background: "#0E1217",
      surface: "#151B23",
      border: "#273140",
      textPrimary: "#F5F2EB",
      textSecondary: "#9AA5B4",
      accent: "#10B981",
      accentHover: "#34D399",
      accentText: "#062319",
      qrBackground: "#FFFFFF",
      qrForeground: "#0E1217",
      tones: Object.freeze({
        neutral: Object.freeze({ bg: "#1F2937", fg: "#D1D5DB", dot: "#9CA3AF" }),
        pending: Object.freeze({ bg: "#2B2211", fg: "#FBBF24", dot: "#F59E0B" }),
        info: Object.freeze({ bg: "#112437", fg: "#60A5FA", dot: "#3B82F6" }),
        warning: Object.freeze({ bg: "#2E1C10", fg: "#FB923C", dot: "#F97316" }),
        success: Object.freeze({ bg: "#0D2B22", fg: "#34D399", dot: "#10B981" }),
        muted: Object.freeze({ bg: "#1F242D", fg: "#9CA3AF", dot: "#6B7280" }),
        danger: Object.freeze({ bg: "#2F1518", fg: "#F87171", dot: "#EF4444" }),
      }),
    }),
    cream: Object.freeze({
      name: "cream",
      background: "#F7F4EC",
      surface: "#FFFFFF",
      border: "#DDD6C5",
      textPrimary: "#111827",
      textSecondary: "#525D6E",
      accent: "#059669",
      accentHover: "#047857",
      accentText: "#FFFFFF",
      qrBackground: "#FFFFFF",
      qrForeground: "#111827",
      tones: Object.freeze({
        neutral: Object.freeze({ bg: "#ECEAE3", fg: "#374151", dot: "#6B7280" }),
        pending: Object.freeze({ bg: "#FEF3C7", fg: "#92400E", dot: "#D97706" }),
        info: Object.freeze({ bg: "#DBEAFE", fg: "#1E40AF", dot: "#2563EB" }),
        warning: Object.freeze({ bg: "#FFEDD5", fg: "#9A3412", dot: "#EA580C" }),
        success: Object.freeze({ bg: "#D1FAE5", fg: "#065F46", dot: "#059669" }),
        muted: Object.freeze({ bg: "#E5E7EB", fg: "#4B5563", dot: "#6B7280" }),
        danger: Object.freeze({ bg: "#FEE2E2", fg: "#991B1B", dot: "#DC2626" }),
      }),
    }),
  });

  // ── Bounds & Configuration Constants ──

  const DEFAULT_MAX_JSON_DEPTH = 64;
  const MAX_PROBLEM_BODY_BYTES = 65536;
  const MAX_PROBLEM_STRING_LEN = 512;
  const MAX_PROBLEM_CODE_LEN = 128;
  const MAX_PROBLEM_ERRORS = 50;
  const MIN_EXPLICIT_SECRET_LENGTH = 6;
  const MAX_URL_LENGTH = 2048;
  const MAX_PATH_DECODE_PASSES = 6;
  const MAX_CANCEL_REASON_LENGTH = 500;
  const MAX_INVOICE_PRODUCTS = 50;
  const MAX_EXTERNAL_ORDER_ID_LENGTH = 128;
  const MAX_CLIENT_ID_LENGTH = 200;
  const MAX_PRODUCT_TITLE_LENGTH = 200;
  const MAX_PRODUCT_DESCRIPTION_LENGTH = 2000;
  const MAX_INT32 = 2147483647;

  const DEFAULT_WEBHOOK_TOLERANCE_SECONDS = 300;
  const MIN_WEBHOOK_TOLERANCE_SECONDS = 1;
  const MAX_WEBHOOK_TOLERANCE_SECONDS = 86400;
  const DEFAULT_WEBHOOK_MAX_BODY_BYTES = 1048576; // 1 MiB
  const MAX_WEBHOOK_HEADER_LENGTH = 4096;
  const MAX_WEBHOOK_SIGNATURES = 16;
  const MAX_ROTATION_SECRETS = 8;
  const MAX_UNIX_TIMESTAMP = 999999999999;

  // ── Internal Sets & Regular Expressions ──

  const STABLECOIN_SET = new Set(PAYMOS_STABLECOINS);
  const GOLD_BACKED_SET = new Set(PAYMOS_GOLD_BACKED_ASSETS);
  const CRYPTO_ASSET_SET = new Set(PAYMOS_CRYPTO_ASSETS);
  const FIAT_CURRENCY_SET = new Set(PAYMOS_FIAT_CURRENCIES);
  const CURRENCY_SET = new Set(PAYMOS_CURRENCIES);
  const DEPOSIT_NETWORK_SET = new Set(PAYMOS_DEPOSIT_NETWORKS);
  const WITHDRAWAL_NETWORK_SET = new Set(PAYMOS_WITHDRAWAL_NETWORKS);
  const DEPOSIT_ONLY_NETWORK_SET = new Set(PAYMOS_DEPOSIT_ONLY_NETWORKS);
  const INVOICE_STATUS_SET = new Set(PAYMOS_INVOICE_STATUSES);
  const WEBHOOK_EVENT_SET = new Set(PAYMOS_WEBHOOK_EVENTS);
  const ALLOWED_ORIGIN_SET = new Set(ALLOWED_API_ORIGINS);
  const FORBIDDEN_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);
  const FORBIDDEN_CANVAS_CREDENTIAL_KEYS = Object.freeze([
    "apiSecret",
    "api_secret",
    "secret",
    "webhookSecret",
    "webhook_secret",
    "previousSecret",
    "previous_secret",
    "apiKey",
    "api_key",
  ]);

  const REDACTED = "[REDACTED]";
  const REDACTED_LOWER = "[redacted]";
  const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  const DECIMAL_AMOUNT_RE = /^(?:0|[1-9][0-9]{0,19})(?:\.[0-9]{1,18})?$/;
  const NON_ZERO_DIGIT_RE = /[1-9]/;
  const POSITIVE_UNIX_TS_RE = /^[1-9][0-9]{0,11}$/;
  const HEX_64_LOWER_RE = /^[0-9a-f]{64}$/;
  const ASCII_METHOD_RE = /^[A-Za-z]+$/;
  const CONTROL_OR_C1_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;
  const CONTROL_AND_LINE_SEP_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;
  const NON_PRINTABLE_ASCII_RE = /[^\x21-\x7e]/;
  const NON_PRINTABLE_OR_CRLF_HEADER_RE = /[^\x20-\x7e]/;
  const BAD_PERCENT_ESCAPE_RE = /%(?![0-9A-Fa-f]{2})/;
  const HAS_PERCENT_SEQ_RE = /%[0-9A-Fa-f]{2}/;
  const FORBIDDEN_PATH_CHARS_RE = /[?#\\"<>{}|^`]/;
  const FORBIDDEN_SEGMENT_PREENCODED_RE = /%(?:2e|2f|5c|00|0a|0d|3f|23)|%25(?:2e|2f|25|5c)/i;
  const DOT_SEGMENT_RE = /(?:^|\/)\.\.?(?:\/|$)/;
  const RFC7230_TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
  const STRICT_DNS_HOST_RE =
    /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/;
  const STRICT_RFC3986_URI_CHARS_RE = /^[A-Za-z0-9\-._~:/?#&=+$,;@!*'()%]+$/;

  const RAW_ALLOWLIST_ORIGIN_RE = /^https:\/\/api\.paymos\.io\/?$/i;
  const CHECKOUT_INVOICE_PATH_RE = /^\/invoice\/([A-Za-z0-9_-]{1,128})$/;
  const PAY_SHORT_PATH_RE = /^\/i\/([A-Za-z0-9_-]{1,128})$/;
  const CHECKOUT_ID_SECRET_PREFIX_RE = /(?:^|[_-])(?:pk|rk|sk|rs|whsec|wgt)_/i;
  const INVOICE_ID_RE = /^inv_[A-Za-z0-9_-]{1,96}$/;
  const PROJECT_ID_RE = /^prj_[A-Za-z0-9_-]{1,96}$/;
  const WIDGET_KEY_PREFIX_RE = /^wgt_/i;

  const LIVE_API_KEY_PREFIX_RE = /^(?:pk|rk)_live_/i;
  const LIVE_API_SECRET_PREFIX_RE = /^sk_live_/i;
  const FORBIDDEN_API_KEY_PREFIX_RE = /^(?:sk|rs|whsec|wgt)_/i;
  const FORBIDDEN_SECRET_PREFIX_RE = /^(?:rs|pk|rk|whsec|wgt)_/i;
  const PROBLEM_CODE_RE = /^[a-z0-9_.-]{1,64}$/;

  // Strictly linear O(N) redaction regexes (zero nested quantifiers):
  const HMAC_AUTH_REDACT_RE =
    /\b(HMAC-SHA256)([ \t]+)((?:\\\/|\[REDACTED\]|[^\s:,;"'\\}\])<>\[])+):((?:\\\/|\[REDACTED\]|[^\s,;"'\\}\])<>\[])+)/gi;

  const HTTP_AUTH_HEADER_REDACT_RE =
    /\b((?:Proxy-)?Authorization(?:\\?["'][ \t]*)?:[ \t]*(?:\\?["'])?)(Basic|Token|Bearer)([ \t]+)((?:\\\/|\[REDACTED\]|[^\s,;"'\\}\])<>\[])+)/gi;

  const STANDALONE_BEARER_REDACT_RE =
    /\b(Bearer)([ \t]+)((?:\\\/|\[REDACTED\]|[^\s,;"'\\}\])<>\[])+)/gi;

  const WEBHOOK_V1_REDACT_RE =
    /(^|[^A-Za-z0-9])(v1)[ \t]*=[ \t]*((?:[0-9a-fA-F]|\[REDACTED\])+)(?![0-9a-fA-F])/g;

  const CREDENTIAL_TOKEN_REDACT_RE =
    /(^|[^A-Za-z0-9])((?:pk|rk|sk|rs|whsec|wgt)_(?:\\\/|\[REDACTED\]|[^\s,;"'\\}\])<>\[])+)/gi;

  const TOKEN_PREFIX_ONLY_RE =
    /^(?:(?:pk|rk|sk|rs|wgt)_(?:live|test)_|whsec_|(?:pk|rk|sk|rs|wgt)_)/i;
  const BARE_SCOPE_WORD_RE = /^(?:pk|rk|sk|rs)_(?:live|test)$/i;
  const TRAILING_SENTENCE_PUNCT_RE = /([.!?:]+)$/;
  const HAS_ALNUM_RE = /[A-Za-z0-9]/;
  const PLAIN_PROSE_WORD_RE = /^[A-Z]?[a-z]+$/;

  // ── Pure-JS FIPS 180-4 SHA-256 & RFC 2104 HMAC-SHA256 ──

  const SHA256_H0 = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  function sha256BytesPureJs(inputBytes) {
    const bytes = isUint8Array(inputBytes) ? inputBytes : toBytes(inputBytes);
    const byteLen = bytes.byteLength;
    const paddedLen = Math.ceil((byteLen + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(bytes, 0);
    padded[byteLen] = 0x80;

    const bitLen = byteLen * 8;
    const bitLenHi = Math.floor(bitLen / 4294967296);
    const bitLenLo = bitLen >>> 0;
    const dv = new DataView(padded.buffer, padded.byteOffset, padded.byteLength);
    dv.setUint32(paddedLen - 8, bitLenHi, false);
    dv.setUint32(paddedLen - 4, bitLenLo, false);

    let h0 = SHA256_H0[0];
    let h1 = SHA256_H0[1];
    let h2 = SHA256_H0[2];
    let h3 = SHA256_H0[3];
    let h4 = SHA256_H0[4];
    let h5 = SHA256_H0[5];
    let h6 = SHA256_H0[6];
    let h7 = SHA256_H0[7];

    const w = new Uint32Array(64);

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        w[i] = dv.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i += 1) {
        const x = w[i - 15];
        const y = w[i - 2];
        const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;
      let f = h5;
      let g = h6;
      let h = h7;

      for (let i = 0; i < 64; i += 1) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, h0, false);
    outView.setUint32(4, h1, false);
    outView.setUint32(8, h2, false);
    outView.setUint32(12, h3, false);
    outView.setUint32(16, h4, false);
    outView.setUint32(20, h5, false);
    outView.setUint32(24, h6, false);
    outView.setUint32(28, h7, false);
    return out;
  }

  function hmacSha256BytesPureJs(keyInput, dataInput) {
    let keyBytes = isUint8Array(keyInput) ? keyInput : toBytes(keyInput);
    const dataBytes = isUint8Array(dataInput) ? dataInput : toBytes(dataInput);
    if (keyBytes.byteLength === 0) {
      throw new TypeError("HMAC secret must be non-empty.");
    }
    if (keyBytes.byteLength > 64) {
      keyBytes = sha256BytesPureJs(keyBytes);
    }

    const ipad = new Uint8Array(64);
    const opad = new Uint8Array(64);
    for (let i = 0; i < 64; i += 1) {
      const kb = i < keyBytes.byteLength ? keyBytes[i] : 0;
      ipad[i] = kb ^ 0x36;
      opad[i] = kb ^ 0x5c;
    }

    const innerHash = sha256BytesPureJs(concatBytes(ipad, dataBytes));
    return sha256BytesPureJs(concatBytes(opad, innerHash));
  }

  // ── Portable Strict RFC 3629 UTF-8 Adapters ──

  const nativeTextEncoder = typeof TextEncoder === "function" ? new TextEncoder() : null;
  const nativeFatalUtf8Decoder =
    typeof TextDecoder === "function"
      ? new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
      : null;

  function encodeUtf8PureJs(str) {
    const bytes = [];
    for (let i = 0; i < str.length; i += 1) {
      const code = str.charCodeAt(i);
      if (code <= 0x7f) {
        bytes.push(code);
      } else if (code <= 0x7ff) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff) {
        if (i + 1 < str.length) {
          const next = str.charCodeAt(i + 1);
          if (next >= 0xdc00 && next <= 0xdfff) {
            const cp = ((code - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
            bytes.push(
              0xf0 | (cp >> 18),
              0x80 | ((cp >> 12) & 0x3f),
              0x80 | ((cp >> 6) & 0x3f),
              0x80 | (cp & 0x3f),
            );
            i += 1;
            continue;
          }
        }
        bytes.push(0xef, 0xbf, 0xbd);
      } else if (code >= 0xdc00 && code <= 0xdfff) {
        bytes.push(0xef, 0xbf, 0xbd);
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return new Uint8Array(bytes);
  }

  function encodeUtf8Portable(str) {
    if (nativeTextEncoder) {
      const encoded = nativeTextEncoder.encode(str);
      const out = new Uint8Array(encoded.byteLength);
      out.set(encoded);
      return out;
    }
    return encodeUtf8PureJs(str);
  }

  function decodeUtf8StrictPureJs(bytes) {
    if (!isUint8Array(bytes)) {
      throw new TypeError("Input must be a Uint8Array.");
    }
    const len = bytes.byteLength;
    let out = "";
    let i = 0;

    while (i < len) {
      const b0 = bytes[i];
      if (b0 <= 0x7f) {
        out += String.fromCharCode(b0);
        i += 1;
        continue;
      }
      if (b0 >= 0xc2 && b0 <= 0xdf) {
        if (i + 1 >= len) throw new TypeError("Truncated 2-byte UTF-8 sequence.");
        const b1 = bytes[i + 1];
        if ((b1 & 0xc0) !== 0x80) throw new TypeError("Invalid UTF-8 continuation byte.");
        out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
        i += 2;
        continue;
      }
      if (b0 >= 0xe0 && b0 <= 0xef) {
        if (i + 2 >= len) throw new TypeError("Truncated 3-byte UTF-8 sequence.");
        const b1 = bytes[i + 1];
        const b2 = bytes[i + 2];
        if ((b1 & 0xc0) !== 0x80 || (b2 & 0xc0) !== 0x80) {
          throw new TypeError("Invalid UTF-8 continuation byte.");
        }
        if ((b0 === 0xe0 && b1 < 0xa0) || (b0 === 0xed && b1 >= 0xa0)) {
          throw new TypeError("Invalid overlong or surrogate UTF-8 sequence.");
        }
        out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
        i += 3;
        continue;
      }
      if (b0 >= 0xf0 && b0 <= 0xf4) {
        if (i + 3 >= len) throw new TypeError("Truncated 4-byte UTF-8 sequence.");
        const b1 = bytes[i + 1];
        const b2 = bytes[i + 2];
        const b3 = bytes[i + 3];
        if ((b1 & 0xc0) !== 0x80 || (b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80) {
          throw new TypeError("Invalid UTF-8 continuation byte.");
        }
        if ((b0 === 0xf0 && b1 < 0x90) || (b0 === 0xf4 && b1 > 0x8f)) {
          throw new TypeError("Invalid overlong or out-of-range UTF-8 sequence.");
        }
        const cp =
          ((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
        const offset = cp - 0x10000;
        out += String.fromCharCode(0xd800 + (offset >> 10), 0xdc00 + (offset & 0x3ff));
        i += 4;
        continue;
      }
      throw new TypeError("Invalid UTF-8 leading byte.");
    }

    return out;
  }

  function decodeUtf8Strict(bytes) {
    if (!isUint8Array(bytes)) {
      throw new TypeError("Input must be a Uint8Array.");
    }
    if (nativeFatalUtf8Decoder) {
      return nativeFatalUtf8Decoder.decode(bytes);
    }
    return decodeUtf8StrictPureJs(bytes);
  }

  // ── Catalog Predicates, Formatting & Validators ──

  function isPaymosStablecoin(value) {
    return typeof value === "string" && STABLECOIN_SET.has(value);
  }

  function isPaymosGoldBackedAsset(value) {
    return typeof value === "string" && GOLD_BACKED_SET.has(value);
  }

  function isPaymosCryptoAsset(value) {
    return typeof value === "string" && CRYPTO_ASSET_SET.has(value);
  }

  function isPaymosFiatCurrency(value) {
    return typeof value === "string" && FIAT_CURRENCY_SET.has(value);
  }

  function isPaymosSupportedCurrency(value) {
    return typeof value === "string" && CURRENCY_SET.has(value);
  }

  function isPaymosDepositNetwork(value) {
    return typeof value === "string" && DEPOSIT_NETWORK_SET.has(value);
  }

  function isPaymosWithdrawalNetwork(value) {
    return typeof value === "string" && WITHDRAWAL_NETWORK_SET.has(value);
  }

  function isPaymosDepositOnlyNetwork(value) {
    return typeof value === "string" && DEPOSIT_ONLY_NETWORK_SET.has(value);
  }

  function isPaymosInvoiceStatus(value) {
    return typeof value === "string" && INVOICE_STATUS_SET.has(value);
  }

  function isPaymosWebhookEvent(value) {
    return typeof value === "string" && WEBHOOK_EVENT_SET.has(value);
  }

  function getHttpErrorCategory(status) {
    return Object.prototype.hasOwnProperty.call(PAYMOS_HTTP_ERROR_CATEGORIES, status)
      ? PAYMOS_HTTP_ERROR_CATEGORIES[status]
      : undefined;
  }

  function getInvoiceStatusMeta(status) {
    if (!isPaymosInvoiceStatus(status)) return null;
    return INVOICE_STATUS_META[status];
  }

  function getNetworkMetadata(network) {
    if (typeof network !== "string") return null;
    const upper = network.trim().toUpperCase();
    return DEPOSIT_NETWORK_SET.has(upper) ? NETWORK_METADATA[upper] : null;
  }

  function getFiatMinorUnits(code) {
    if (typeof code !== "string") return null;
    const upper = code.trim().toUpperCase();
    return FIAT_CURRENCY_SET.has(upper) ? FIAT_MINOR_UNITS[upper] : null;
  }

  function getCryptoInvoiceDecimals(code) {
    if (typeof code !== "string") return null;
    const upper = code.trim().toUpperCase();
    return CRYPTO_ASSET_SET.has(upper) ? CRYPTO_INVOICE_DECIMALS[upper] : null;
  }

  function getCurrencyMaxDecimals(code) {
    const fiat = getFiatMinorUnits(code);
    if (fiat !== null) return fiat;
    return getCryptoInvoiceDecimals(code);
  }

  function getSupportedNetworksForAsset(asset) {
    if (typeof asset !== "string") return [];
    const upper = asset.trim().toUpperCase();
    if (!CRYPTO_ASSET_SET.has(upper)) return [];
    return PAYMOS_DEPOSIT_NETWORKS.filter((network) =>
      NETWORK_METADATA[network].assets.includes(upper),
    );
  }

  function isAssetSupportedOnNetwork(asset, network) {
    if (typeof asset !== "string" || typeof network !== "string") return false;
    const upperAsset = asset.trim().toUpperCase();
    const upperNetwork = network.trim().toUpperCase();
    const meta = NETWORK_METADATA[upperNetwork];
    return Boolean(meta && meta.assets.includes(upperAsset));
  }

  function normalizeDepositNetwork(network) {
    if (typeof network !== "string") {
      throw new TypeError("Deposit network must be a canonical Paymos network code.");
    }
    const upper = network.trim().toUpperCase();
    if (upper === "TRON") {
      throw new TypeError("Use canonical Paymos network code 'TRC20' instead of 'TRON'.");
    }
    if (!DEPOSIT_NETWORK_SET.has(upper)) {
      throw new TypeError(
        `Unsupported Paymos deposit network. Allowed: ${PAYMOS_DEPOSIT_NETWORKS.join(", ")}.`,
      );
    }
    return upper;
  }

  function validateAmountForCurrency(amount, currency) {
    if (typeof currency !== "string") {
      return { valid: false, reason: "Currency must be a valid Paymos currency code." };
    }
    const upperCurrency = currency.trim().toUpperCase();
    if (!CURRENCY_SET.has(upperCurrency)) {
      return {
        valid: false,
        reason:
          "Unsupported currency. Choose one of the 45 supported ISO 4217 fiat currencies, 4 stablecoins (USDT, USDC, USD1, DAI), or gold-backed XAUT.",
      };
    }
    if (typeof amount !== "string") {
      return { valid: false, reason: "Amount must be a positive decimal string." };
    }
    const trimmed = amount.trim();
    if (
      trimmed.length === 0 ||
      trimmed.length > 40 ||
      !DECIMAL_AMOUNT_RE.test(trimmed) ||
      !NON_ZERO_DIGIT_RE.test(trimmed)
    ) {
      return {
        valid: false,
        reason:
          "Amount must be a positive decimal string (e.g. '47.00') with up to 20 integer digits.",
      };
    }
    const maxDecimals = getCurrencyMaxDecimals(upperCurrency);
    const dotIndex = trimmed.indexOf(".");
    if (dotIndex !== -1) {
      const fractional = trimmed.slice(dotIndex + 1);
      if (fractional.length > maxDecimals) {
        const unitLabel = FIAT_CURRENCY_SET.has(upperCurrency)
          ? "ISO 4217 minor units"
          : "Paymos invoice precision";
        return {
          valid: false,
          reason: `${upperCurrency} supports at most ${maxDecimals} decimal ${maxDecimals === 1 ? "place" : "places"} (${unitLabel}).`,
        };
      }
    }
    return { valid: true, normalized: trimmed, currency: upperCurrency, decimals: maxDecimals };
  }

  function formatCanonicalAmount(amount, currency) {
    const checked = validateAmountForCurrency(amount, currency);
    if (!checked.valid) {
      throw new TypeError(checked.reason);
    }
    const { normalized, currency: code, decimals } = checked;
    const dotIdx = normalized.indexOf(".");
    const intPart = dotIdx === -1 ? normalized : normalized.slice(0, dotIdx);
    const fracPart = dotIdx === -1 ? "" : normalized.slice(dotIdx + 1);
    const formattedAmount =
      decimals === 0 ? intPart : `${intPart}.${fracPart.padEnd(decimals, "0")}`;

    return {
      amount: formattedAmount,
      currency: code,
      decimals,
      display: `${formattedAmount} ${code}`,
      isFiat: FIAT_CURRENCY_SET.has(code),
      isStablecoin: STABLECOIN_SET.has(code),
      isGoldBacked: GOLD_BACKED_SET.has(code),
    };
  }

  function buildHostedCheckoutUrl(invoiceId, options) {
    const opts = toOptionsObject(options);
    if (typeof invoiceId !== "string") {
      throw new TypeError(
        "invoiceId must start with 'inv_' followed by 1 to 96 URL-safe identifier characters.",
      );
    }
    const trimmed = invoiceId.trim();
    if (!INVOICE_ID_RE.test(trimmed)) {
      throw new TypeError(
        "invoiceId must start with 'inv_' followed by 1 to 96 URL-safe identifier characters.",
      );
    }
    const url = opts.short === true
      ? `${PAYMOS_SHORT_CHECKOUT_ORIGIN}/i/${trimmed}`
      : `${PAYMOS_CHECKOUT_ORIGIN}/invoice/${trimmed}`;
    if (!isSafePaymosCheckoutUrl(url)) {
      throw new TypeError("invoiceId contains a disallowed Paymos credential prefix.");
    }
    return url;
  }

  // ── UTF-8, Binary, Base64, Hex & Constant-Time Primitives ──

  function isWellFormedUtf8String(value) {
    if (typeof value !== "string") return false;
    for (let i = 0; i < value.length; i += 1) {
      const code = value.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = value.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          i += 1;
        } else {
          return false;
        }
      } else if (code >= 0xdc00 && code <= 0xdfff) {
        return false;
      }
    }
    return true;
  }

  function utf8ByteLength(value) {
    let bytes = 0;
    for (let i = 0; i < value.length; i += 1) {
      const code = value.charCodeAt(i);
      if (code <= 0x7f) {
        bytes += 1;
      } else if (code <= 0x7ff) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff) {
        const next = value.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          bytes += 4;
          i += 1;
        } else {
          bytes += 3;
        }
      } else {
        bytes += 3;
      }
    }
    return bytes;
  }

  function toAsciiLowerCase(input) {
    let out = "";
    let last = 0;
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i);
      if (code >= 0x41 && code <= 0x5a) {
        if (i > last) out += input.slice(last, i);
        out += String.fromCharCode(code + 0x20);
        last = i + 1;
      }
    }
    if (last === 0) return input;
    if (last < input.length) out += input.slice(last);
    return out;
  }

  function isUint8Array(value) {
    return (
      value instanceof Uint8Array ||
      (ArrayBuffer.isView(value) && Object.prototype.toString.call(value) === "[object Uint8Array]")
    );
  }

  function isStringOrBytes(input) {
    return typeof input === "string" || isUint8Array(input);
  }

  function toBytes(input) {
    if (typeof input === "string") {
      return encodeUtf8Portable(input);
    }
    if (isUint8Array(input)) {
      const out = new Uint8Array(input.byteLength);
      out.set(input);
      return out;
    }
    throw new TypeError("Input must be a string or Uint8Array.");
  }

  function concatBytes(a, b) {
    const out = new Uint8Array(a.byteLength + b.byteLength);
    out.set(a, 0);
    out.set(b, a.byteLength);
    return out;
  }

  function bytesToHex(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 1) {
      out += bytes[i].toString(16).padStart(2, "0");
    }
    return out;
  }

  function hexToBytes(hex) {
    if (
      typeof hex !== "string" ||
      hex.length === 0 ||
      hex.length % 2 !== 0 ||
      !/^[0-9a-fA-F]+$/.test(hex)
    ) {
      return null;
    }
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i += 1) {
      out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function bytesToBase64(bytes) {
    let out = "";
    let i = 0;
    for (; i + 2 < bytes.length; i += 3) {
      const chunk = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      out +=
        BASE64_ALPHABET[(chunk >>> 18) & 63] +
        BASE64_ALPHABET[(chunk >>> 12) & 63] +
        BASE64_ALPHABET[(chunk >>> 6) & 63] +
        BASE64_ALPHABET[chunk & 63];
    }
    const remaining = bytes.length - i;
    if (remaining === 1) {
      const chunk = bytes[i] << 16;
      out += BASE64_ALPHABET[(chunk >>> 18) & 63] + BASE64_ALPHABET[(chunk >>> 12) & 63] + "==";
    } else if (remaining === 2) {
      const chunk = (bytes[i] << 16) | (bytes[i + 1] << 8);
      out +=
        BASE64_ALPHABET[(chunk >>> 18) & 63] +
        BASE64_ALPHABET[(chunk >>> 12) & 63] +
        BASE64_ALPHABET[(chunk >>> 6) & 63] +
        "=";
    }
    return out;
  }

  function timingSafeEqualBytes(bytesA, bytesB) {
    if (!isUint8Array(bytesA) || !isUint8Array(bytesB) || bytesA.byteLength !== bytesB.byteLength) {
      return false;
    }
    let diff = 0;
    for (let i = 0; i < bytesA.byteLength; i += 1) {
      diff |= bytesA[i] ^ bytesB[i];
    }
    return diff === 0;
  }

  function timingSafeEqual(a, b) {
    if (!isStringOrBytes(a) || !isStringOrBytes(b)) {
      return false;
    }
    const bytesA = typeof a === "string" ? toBytes(a) : a;
    const bytesB = typeof b === "string" ? toBytes(b) : b;
    return timingSafeEqualBytes(bytesA, bytesB);
  }

  function resolveCryptoBackend(preferred = "auto") {
    const subtle =
      typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.subtle
        ? globalThis.crypto.subtle
        : null;
    if (preferred === "purejs") {
      return { kind: "purejs" };
    }
    if (preferred === "webcrypto") {
      if (!subtle) {
        throw new Error("Web Crypto API (globalThis.crypto.subtle) is unavailable.");
      }
      return { kind: "webcrypto", subtle };
    }
    if (preferred !== "auto" && preferred !== undefined) {
      throw new TypeError("Unsupported cryptoBackend. Use 'auto', 'webcrypto', or 'purejs'.");
    }
    if (subtle) {
      return { kind: "webcrypto", subtle };
    }
    return { kind: "purejs" };
  }

  function toOptionsObject(options) {
    return options && typeof options === "object" ? options : {};
  }

  async function sha256Hex(input, options) {
    const opts = toOptionsObject(options);
    const dataBytes = toBytes(input);
    const backend = resolveCryptoBackend(opts.cryptoBackend);
    if (backend.kind === "webcrypto") {
      const digest = await backend.subtle.digest("SHA-256", dataBytes);
      return bytesToHex(new Uint8Array(digest));
    }
    return bytesToHex(sha256BytesPureJs(dataBytes));
  }

  async function hmacSha256Bytes(secret, data, options) {
    const opts = toOptionsObject(options);
    const keyBytes = toBytes(secret);
    if (keyBytes.byteLength === 0) {
      throw new TypeError("HMAC secret must be non-empty.");
    }
    const dataBytes = toBytes(data);
    const backend = resolveCryptoBackend(opts.cryptoBackend);
    if (backend.kind === "webcrypto") {
      const key = await backend.subtle.importKey(
        "raw",
        keyBytes,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const sigBuffer = await backend.subtle.sign("HMAC", key, dataBytes);
      return new Uint8Array(sigBuffer);
    }
    return hmacSha256BytesPureJs(keyBytes, dataBytes);
  }

  // ── Browser Secret Hygiene Guards ──

  function isBrowserRuntime(env) {
    const root = env && typeof env === "object" ? env : globalThis;
    if (typeof root === "undefined" || root === null) return false;
    const hasDom =
      typeof root.window === "object" &&
      root.window !== null &&
      typeof root.document === "object" &&
      root.document !== null;
    if (hasDom) return true;
    const hasWorkerGlobalScope =
      typeof root.WorkerGlobalScope === "function" && root instanceof root.WorkerGlobalScope;
    const hasImportScriptsSelf =
      typeof root.importScripts === "function" &&
      typeof root.self === "object" &&
      root.self !== null;
    return hasWorkerGlobalScope || hasImportScriptsSelf;
  }

  function isLiveApiKey(apiKey) {
    return typeof apiKey === "string" && LIVE_API_KEY_PREFIX_RE.test(apiKey.trim());
  }

  function isLiveApiSecret(apiSecret) {
    return typeof apiSecret === "string" && LIVE_API_SECRET_PREFIX_RE.test(apiSecret.trim());
  }

  /**
   * Enforces browser secret hygiene monotonically: blocks signing with live Paymos keys
   * (`pk_live_*`, `rk_live_*`) or live secrets (`sk_live_*`) inside browser DOM runtimes and
   * Web Workers so production secrets are never shipped in client-side sketches.
   * Cannot be bypassed in a real browser environment via `{ browserRuntime: false }`.
   */
  function assertBrowserSecretHygiene(apiKey, options) {
    const opts = toOptionsObject(options);
    const inBrowser = isBrowserRuntime(opts.env) || opts.browserRuntime === true;
    if (inBrowser && (isLiveApiKey(apiKey) || isLiveApiSecret(opts.apiSecret))) {
      throw new PaymosConfigurationError(
        "Live Paymos credentials (pk_live_*, rk_live_*, sk_live_*) must never be used in client-side browser sketches or Web Workers. Proxy production Paymos Merchant API calls through your merchant backend.",
      );
    }
  }

  /**
   * Ensures canvas widget configs never accidentally accept API keys or signing secrets.
   */
  function assertNoCanvasCredentials(config) {
    if (!config || typeof config !== "object") return;
    for (let i = 0; i < FORBIDDEN_CANVAS_CREDENTIAL_KEYS.length; i += 1) {
      const key = FORBIDDEN_CANVAS_CREDENTIAL_KEYS[i];
      if (
        Object.prototype.hasOwnProperty.call(config, key) &&
        config[key] !== undefined &&
        config[key] !== null &&
        config[key] !== ""
      ) {
        throw new PaymosConfigurationError(
          "Paymos API keys and secrets must never be passed to canvas checkout widgets. Create invoices on your merchant backend and pass only the hosted checkout URL or invoice ID.",
        );
      }
    }
  }

  // ── ReDoS-Safe Linear O(N) Secret Redaction & Control-Char Scrubbing ──

  function scrubControlChars(input) {
    if (typeof input !== "string" || input.length === 0) return "";
    return input.replace(CONTROL_AND_LINE_SEP_RE, " ").trim();
  }

  function isSafeExplicitSecretVariant(candidate) {
    if (typeof candidate !== "string" || candidate.length < MIN_EXPLICIT_SECRET_LENGTH) {
      return false;
    }
    const lower = toAsciiLowerCase(candidate);
    if (lower === REDACTED_LOWER || REDACTED_LOWER.includes(lower)) {
      return false;
    }
    return true;
  }

  function rfc3986EncodeSafe(value) {
    if (!isWellFormedUtf8String(value)) return null;
    try {
      return encodeURIComponent(value).replace(
        /[!'()*]/g,
        (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
      );
    } catch {
      return null;
    }
  }

  function lowercasePercentEscapes(value) {
    return value.replace(/%[0-9A-F]{2}/g, (match) => match.toLowerCase());
  }

  function expandExplicitSecretVariants(secrets) {
    if (!Array.isArray(secrets) || secrets.length === 0) return [];
    const variants = new Set();

    function addIfSafe(candidate) {
      if (typeof candidate === "string" && isSafeExplicitSecretVariant(candidate)) {
        variants.add(candidate);
      }
    }

    for (const raw of secrets) {
      if (typeof raw !== "string") continue;
      const trimmed = raw.trim();
      if (!isSafeExplicitSecretVariant(trimmed)) continue;

      addIfSafe(raw);
      addIfSafe(trimmed);

      const jsonEscaped = JSON.stringify(trimmed).slice(1, -1);
      addIfSafe(jsonEscaped);
      if (jsonEscaped.includes("/")) {
        addIfSafe(jsonEscaped.split("/").join("\\/"));
      }
      if (trimmed.includes("/")) {
        addIfSafe(trimmed.split("/").join("\\/"));
      }
      if (isWellFormedUtf8String(trimmed)) {
        try {
          const urlEncoded = encodeURIComponent(trimmed);
          addIfSafe(urlEncoded);
          addIfSafe(lowercasePercentEscapes(urlEncoded));
        } catch {
          // Ignore unencodable strings.
        }
      }
      const rfc3986 = rfc3986EncodeSafe(trimmed);
      if (rfc3986 !== null) {
        addIfSafe(rfc3986);
        addIfSafe(lowercasePercentEscapes(rfc3986));
      }
    }

    return [...variants].sort((a, b) => b.length - a.length);
  }

  function replaceExplicitSecretsLinear(input, secrets) {
    const needles = expandExplicitSecretVariants(secrets);
    if (needles.length === 0) return input;

    const spans = [];
    for (const needle of needles) {
      if (needle.length > input.length) continue;
      let pos = 0;
      while (pos <= input.length - needle.length) {
        const idx = input.indexOf(needle, pos);
        if (idx === -1) break;
        spans.push({ start: idx, end: idx + needle.length });
        pos = idx + needle.length;
      }
    }

    if (spans.length === 0) return input;

    spans.sort((a, b) => (a.start !== b.start ? a.start - b.start : b.end - a.end));
    const merged = [spans[0]];
    for (let i = 1; i < spans.length; i += 1) {
      const cur = spans[i];
      const last = merged[merged.length - 1];
      if (cur.start <= last.end) {
        if (cur.end > last.end) last.end = cur.end;
      } else {
        merged.push(cur);
      }
    }

    let out = "";
    let cursor = 0;
    for (const span of merged) {
      if (span.start > cursor) out += input.slice(cursor, span.start);
      out += REDACTED;
      cursor = span.end;
    }
    if (cursor < input.length) out += input.slice(cursor);
    return out;
  }

  function looksLikeBearerCredential(tokenCore) {
    if (tokenCore.length === 0) return false;
    if (tokenCore === REDACTED) return false;
    if (tokenCore.includes(REDACTED)) return true;
    if (PLAIN_PROSE_WORD_RE.test(tokenCore)) return false;
    if (/[0-9._+/=:\/-]/.test(tokenCore)) return true;
    return tokenCore.length >= 8 && /[A-Z]/.test(tokenCore);
  }

  function redactSecrets(input, extraSecrets = []) {
    if (typeof input !== "string" || input.length === 0) return "";

    let output = replaceExplicitSecretsLinear(input, extraSecrets);

    output = output.replace(
      HMAC_AUTH_REDACT_RE,
      (fullMatch, scheme, ws, _keyPart, sigPart) => {
        const trailingMatch = TRAILING_SENTENCE_PUNCT_RE.exec(sigPart);
        const trailing = trailingMatch ? trailingMatch[1] : "";
        const sigCore = trailing ? sigPart.slice(0, -trailing.length) : sigPart;
        if (sigCore.length === 0) return fullMatch;
        return `${scheme}${ws}${REDACTED}${trailing}`;
      },
    );

    output = output.replace(
      HTTP_AUTH_HEADER_REDACT_RE,
      (fullMatch, headerPrefix, scheme, ws, credPart) => {
        const trailingMatch = TRAILING_SENTENCE_PUNCT_RE.exec(credPart);
        const trailing = trailingMatch ? trailingMatch[1] : "";
        const credCore = trailing ? credPart.slice(0, -trailing.length) : credPart;
        if (credCore.length === 0) return fullMatch;
        return `${headerPrefix}${scheme}${ws}${REDACTED}${trailing}`;
      },
    );

    output = output.replace(
      STANDALONE_BEARER_REDACT_RE,
      (fullMatch, scheme, ws, tokenPart) => {
        const trailingMatch = TRAILING_SENTENCE_PUNCT_RE.exec(tokenPart);
        const trailing = trailingMatch ? trailingMatch[1] : "";
        const tokenCore = trailing ? tokenPart.slice(0, -trailing.length) : tokenPart;
        if (!looksLikeBearerCredential(tokenCore)) return fullMatch;
        return `${scheme}${ws}${REDACTED}${trailing}`;
      },
    );

    output = output.replace(WEBHOOK_V1_REDACT_RE, (fullMatch, lead, _key, sigVal) => {
      if (sigVal.includes(REDACTED) || sigVal.length >= 64) {
        return `${lead}v1=${REDACTED}`;
      }
      return fullMatch;
    });

    output = output.replace(CREDENTIAL_TOKEN_REDACT_RE, (fullMatch, lead, token) => {
      const trailingMatch = TRAILING_SENTENCE_PUNCT_RE.exec(token);
      const trailing = trailingMatch ? trailingMatch[1] : "";
      const core = trailing ? token.slice(0, -trailing.length) : token;
      if (BARE_SCOPE_WORD_RE.test(core)) return fullMatch;
      const suffix = core.replace(TOKEN_PREFIX_ONLY_RE, "");
      if (!HAS_ALNUM_RE.test(suffix)) return fullMatch;
      return `${lead}${REDACTED}${trailing}`;
    });

    return output;
  }

  function maskKeyId(apiKey) {
    if (typeof apiKey !== "string" || apiKey.length === 0) return "****";
    const prefixes = ["pk_live_", "pk_test_", "rk_live_", "rk_test_"];
    for (const prefix of prefixes) {
      if (apiKey.startsWith(prefix)) {
        return `${prefix}****`;
      }
    }
    return "****";
  }

  // ── Depth-Bounded, Prototype-Pollution-Safe JSON Parsing ──

  class UnsafeJsonKeyError extends Error {
    constructor(key) {
      super(`Forbidden prototype-polluting key '${key}' is not allowed in JSON payloads.`);
      this.name = "UnsafeJsonKeyError";
      this.forbiddenKey = key;
    }
  }

  class JsonNestingDepthError extends Error {
    constructor(maxDepth) {
      super(`JSON nesting depth exceeds maximum allowed depth (${maxDepth}).`);
      this.name = "JsonNestingDepthError";
      this.maxDepth = maxDepth;
    }
  }

  function assertSafeJsonNestingDepth(jsonText, maxDepth = DEFAULT_MAX_JSON_DEPTH) {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = 0; i < jsonText.length; i += 1) {
      const code = jsonText.charCodeAt(i);
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (code === 0x5c) {
          escaped = true;
        } else if (code === 0x22) {
          inString = false;
        }
        continue;
      }
      if (code === 0x22) {
        inString = true;
        continue;
      }
      if (code === 0x7b || code === 0x5b) {
        depth += 1;
        if (depth > maxDepth) throw new JsonNestingDepthError(maxDepth);
      } else if (code === 0x7d || code === 0x5d) {
        if (depth > 0) depth -= 1;
      }
    }
  }

  function safeJsonParse(jsonText, maxDepth = DEFAULT_MAX_JSON_DEPTH) {
    assertSafeJsonNestingDepth(jsonText, maxDepth);
    return JSON.parse(jsonText, (key, value) => {
      if (key !== "" && FORBIDDEN_OBJECT_KEYS.has(key)) {
        throw new UnsafeJsonKeyError(key);
      }
      return value;
    });
  }

  function hasUnsafeOwnKeys(value, maxDepth = DEFAULT_MAX_JSON_DEPTH) {
    const seen = new WeakSet();

    function walk(node, depth) {
      if (node === null || typeof node !== "object") return false;
      if (depth > maxDepth) return true;
      if (seen.has(node)) return false;
      seen.add(node);

      const keys = Object.getOwnPropertyNames(node);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        if (FORBIDDEN_OBJECT_KEYS.has(key)) return true;
        if (Array.isArray(node) && key === "length") continue;
        if (walk(node[key], depth + 1)) return true;
      }
      return false;
    }

    return walk(value, 0);
  }

  // ── Pure-JS RFC 3986 Percent-Decoding, URL Parser, Path Traversal & Query Guards ──

  function isAsciiHexDigit(code) {
    return (
      (code >= 0x30 && code <= 0x39) ||
      (code >= 0x41 && code <= 0x46) ||
      (code >= 0x61 && code <= 0x66)
    );
  }

  function decodePercentUtf8Once(str, strictPercent = true) {
    let changed = false;
    let out = "";
    let i = 0;
    const len = str.length;

    while (i < len) {
      if (str.charCodeAt(i) === 0x25) {
        if (
          i + 2 < len &&
          isAsciiHexDigit(str.charCodeAt(i + 1)) &&
          isAsciiHexDigit(str.charCodeAt(i + 2))
        ) {
          const run = [];
          while (
            i + 2 < len &&
            str.charCodeAt(i) === 0x25 &&
            isAsciiHexDigit(str.charCodeAt(i + 1)) &&
            isAsciiHexDigit(str.charCodeAt(i + 2))
          ) {
            run.push(Number.parseInt(str.slice(i + 1, i + 3), 16));
            i += 3;
          }
          changed = true;
          out += decodeUtf8Strict(new Uint8Array(run));
          continue;
        }
        if (strictPercent) {
          throw new TypeError("Malformed percent-encoding sequence.");
        }
      }
      out += str[i];
      i += 1;
    }

    return { decoded: out, changed };
  }

  const MAX_DNS_HOSTNAME_LENGTH = 253;
  const NUMERIC_IPV4_LABEL_RE = /^(?:[0-9]+|0[xX][0-9A-Fa-f]+)$/;

  function isNumericIpv4LikeHostname(hostname) {
    const labels = hostname.split(".");
    const lastLabel = labels[labels.length - 1];
    return NUMERIC_IPV4_LABEL_RE.test(lastLabel);
  }

  function parseHttpsUrlStrictPureJs(rawUrl, options) {
    const opts = toOptionsObject(options);
    const maxLen = typeof opts.maxLen === "number" && opts.maxLen > 0 ? opts.maxLen : MAX_URL_LENGTH;
    const allowCaseInsensitiveSchemeAndHost = opts.allowCaseInsensitiveSchemeAndHost === true;

    if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > maxLen) {
      return null;
    }
    if (
      rawUrl !== rawUrl.trim() ||
      !isWellFormedUtf8String(rawUrl) ||
      NON_PRINTABLE_ASCII_RE.test(rawUrl) ||
      CONTROL_OR_C1_RE.test(rawUrl) ||
      rawUrl.includes("\\")
    ) {
      return null;
    }

    const schemeSep = rawUrl.indexOf("://");
    if (schemeSep !== 5) return null;
    const rawScheme = rawUrl.slice(0, 5);
    const scheme = toAsciiLowerCase(rawScheme);
    if (scheme !== "https") return null;
    if (!allowCaseInsensitiveSchemeAndHost && rawScheme !== "https") return null;

    const afterScheme = rawUrl.slice(8);
    if (afterScheme.length === 0) return null;

    let authEnd = afterScheme.length;
    for (let i = 0; i < afterScheme.length; i += 1) {
      const ch = afterScheme[i];
      if (ch === "/" || ch === "?" || ch === "#") {
        authEnd = i;
        break;
      }
    }

    const rawAuthority = afterScheme.slice(0, authEnd);
    if (
      rawAuthority.length === 0 ||
      rawAuthority.length > MAX_DNS_HOSTNAME_LENGTH ||
      rawAuthority.includes("@") ||
      rawAuthority.includes(":") ||
      rawAuthority.includes("[") ||
      rawAuthority.includes("]") ||
      !STRICT_DNS_HOST_RE.test(rawAuthority) ||
      isNumericIpv4LikeHostname(rawAuthority)
    ) {
      return null;
    }

    const hostname = toAsciiLowerCase(rawAuthority);
    if (!allowCaseInsensitiveSchemeAndHost && rawAuthority !== hostname) return null;

    const rest = afterScheme.slice(authEnd);
    const hashIdx = rest.indexOf("#");
    if (hashIdx !== -1 && rest.indexOf("#", hashIdx + 1) !== -1) return null;
    const beforeHash = hashIdx === -1 ? rest : rest.slice(0, hashIdx);
    const hash = hashIdx === -1 ? "" : rest.slice(hashIdx);

    const queryIdx = beforeHash.indexOf("?");
    const rawPathname = queryIdx === -1 ? beforeHash : beforeHash.slice(0, queryIdx);
    const search = queryIdx === -1 ? "" : beforeHash.slice(queryIdx);
    const pathname = rawPathname === "" ? "/" : rawPathname;

    if (!pathname.startsWith("/")) return null;

    if (typeof URL === "function") {
      let parsed;
      try {
        parsed = new URL(rawUrl);
      } catch {
        return null;
      }
      if (
        parsed.protocol !== "https:" ||
        parsed.username !== "" ||
        parsed.password !== "" ||
        parsed.port !== "" ||
        toAsciiLowerCase(parsed.hostname) !== hostname
      ) {
        return null;
      }
    }

    return {
      scheme,
      rawAuthority,
      hostname,
      rawPathname,
      pathname,
      search,
      hash,
      href: `https://${hostname}${pathname}${search}${hash}`,
    };
  }

  function rfc3986Encode(value) {
    if (typeof value !== "string" || !isWellFormedUtf8String(value)) {
      throw new TypeError("Input contains invalid UTF-8 (unpaired surrogate code units).");
    }
    return encodeURIComponent(value).replace(
      /[!'()*]/g,
      (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
    );
  }

  function validateRequestPath(path) {
    if (
      typeof path !== "string" ||
      path.length === 0 ||
      path.length > MAX_URL_LENGTH ||
      !path.startsWith("/") ||
      path.includes("//") ||
      NON_PRINTABLE_ASCII_RE.test(path) ||
      FORBIDDEN_PATH_CHARS_RE.test(path) ||
      BAD_PERCENT_ESCAPE_RE.test(path) ||
      DOT_SEGMENT_RE.test(path)
    ) {
      throw new TypeError(
        "Request path must start with '/' and contain only printable ASCII without dot-segments, traversal, or control characters.",
      );
    }

    const segments = path.split("/");
    for (let s = 1; s < segments.length; s += 1) {
      let current = segments[s];
      for (let pass = 0; pass < MAX_PATH_DECODE_PASSES; pass += 1) {
        const strictPercent = pass === 0;
        const { decoded, changed } = decodePercentUtf8Once(current, strictPercent);
        if (!changed) break;
        current = decoded;
        if (
          current === "." ||
          current === ".." ||
          current.includes("/") ||
          current.includes("\\") ||
          current.includes("?") ||
          current.includes("#") ||
          CONTROL_OR_C1_RE.test(current)
        ) {
          throw new TypeError("Request path contains disallowed traversal or control characters.");
        }
      }
      if (HAS_PERCENT_SEQ_RE.test(current)) {
        throw new TypeError("Request path exceeds maximum percent-encoding nesting depth.");
      }
    }

    return path;
  }

  function encodePathSegment(value, label = "identifier") {
    if (
      typeof value !== "string" ||
      value.length === 0 ||
      value === "." ||
      value === ".." ||
      !isWellFormedUtf8String(value) ||
      CONTROL_OR_C1_RE.test(value) ||
      /[/?#\\]/.test(value) ||
      FORBIDDEN_SEGMENT_PREENCODED_RE.test(value)
    ) {
      throw new TypeError(
        `${label} must be a non-empty path segment without '/', '\\', '?', '#', dot-segments, encoded traversal, or control characters.`,
      );
    }
    return rfc3986Encode(value);
  }

  function normalizeQueryScalar(key, value) {
    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        throw new TypeError(`Paymos query filter value for '${key}' must be a finite number.`);
      }
      return String(value);
    }
    if (typeof value !== "string") {
      throw new TypeError(`Paymos query filter value for '${key}' must be a string or finite number.`);
    }
    if (value === "" || CONTROL_OR_C1_RE.test(value)) {
      throw new TypeError(`Invalid Paymos query filter value for: ${key}`);
    }
    return value;
  }

  function buildCanonicalQuery(params) {
    const encodedPairs = [];

    if (typeof URLSearchParams === "function" && params instanceof URLSearchParams) {
      for (const [key, value] of params.entries()) {
        if (key === "" || CONTROL_OR_C1_RE.test(key)) {
          throw new TypeError("Paymos query parameter key cannot be empty or contain control chars.");
        }
        if (value === "" || CONTROL_OR_C1_RE.test(value)) {
          throw new TypeError(`Invalid Paymos query filter value for: ${key}`);
        }
        encodedPairs.push([rfc3986Encode(key), rfc3986Encode(value)]);
      }
    } else if (params && typeof params === "object") {
      for (const key of Object.keys(params)) {
        const raw = params[key];
        if (raw === undefined || raw === null) continue;
        if (key === "" || CONTROL_OR_C1_RE.test(key)) {
          throw new TypeError("Paymos query parameter key cannot be empty or contain control chars.");
        }
        const encKey = rfc3986Encode(key);
        const list = Array.isArray(raw) ? raw : [raw];
        if (list.length === 0) {
          throw new TypeError(`Paymos query filter cannot be empty: ${key}`);
        }
        for (const item of list) {
          encodedPairs.push([encKey, rfc3986Encode(normalizeQueryScalar(key, item))]);
        }
      }
    } else {
      return "";
    }

    encodedPairs.sort((a, b) => {
      if (a[0] < b[0]) return -1;
      if (a[0] > b[0]) return 1;
      if (a[1] < b[1]) return -1;
      if (a[1] > b[1]) return 1;
      return 0;
    });

    if (encodedPairs.length === 0) return "";
    return `?${encodedPairs.map(([k, v]) => `${k}=${v}`).join("&")}`;
  }

  function validatePercentEncodedValue(rawValue, label) {
    if (BAD_PERCENT_ESCAPE_RE.test(rawValue)) {
      throw new TypeError(`${label} contains malformed percent-encoding.`);
    }
    let current = rawValue;
    for (let pass = 0; pass < MAX_PATH_DECODE_PASSES; pass += 1) {
      const strictPercent = pass === 0;
      const { decoded, changed } = decodePercentUtf8Once(current, strictPercent);
      if (!changed) break;
      current = decoded;
      if (CONTROL_OR_C1_RE.test(current)) {
        throw new TypeError(`${label} contains percent-encoded control characters.`);
      }
    }
    if (HAS_PERCENT_SEQ_RE.test(current)) {
      throw new TypeError(`${label} exceeds maximum percent-encoding nesting depth.`);
    }
  }

  function normalizeRawQueryString(query) {
    if (query === undefined || query === null || query === "") return "";
    if (typeof query !== "string") {
      throw new TypeError("Request query must be a string.");
    }
    if (
      query.length > MAX_URL_LENGTH ||
      query === "?" ||
      NON_PRINTABLE_ASCII_RE.test(query) ||
      CONTROL_OR_C1_RE.test(query) ||
      query.includes("#") ||
      BAD_PERCENT_ESCAPE_RE.test(query)
    ) {
      throw new TypeError(
        "Request query must contain only printable ASCII without lone '?', '#', whitespace, control chars, or malformed '%'.",
      );
    }

    const body = query.startsWith("?") ? query.slice(1) : query;
    if (body.length === 0 || body.includes("?")) {
      throw new TypeError("Request query must not be empty or contain duplicate '?' characters.");
    }

    const segments = body.split("&");
    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i];
      if (seg.length === 0) {
        throw new TypeError("Request query must not contain empty '&' segments.");
      }
      validatePercentEncodedValue(seg, "Request query");
    }

    return `?${body}`;
  }

  function isAllowedApiOrigin(rawUrl) {
    if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > 256) return false;
    if (!RAW_ALLOWLIST_ORIGIN_RE.test(rawUrl)) return false;
    const parsed = parseHttpsUrlStrictPureJs(rawUrl, {
      maxLen: 256,
      allowCaseInsensitiveSchemeAndHost: true,
    });
    if (!parsed) return false;
    if (parsed.search !== "" || parsed.hash !== "") return false;
    if (parsed.rawPathname !== "" && parsed.rawPathname !== "/") return false;
    return ALLOWED_ORIGIN_SET.has(`https://${parsed.hostname}`);
  }

  function normalizeApiBaseUrl(rawUrl) {
    if (rawUrl === undefined || rawUrl === null || rawUrl === "") {
      return PAYMOS_API_ORIGIN;
    }
    if (typeof rawUrl !== "string" || !isAllowedApiOrigin(rawUrl)) {
      throw new PaymosConfigurationError(
        `Rejected API origin. Only ${PAYMOS_API_ORIGIN} is allowed over HTTPS without credentials, custom ports, whitespace, control characters, or paths.`,
      );
    }
    return PAYMOS_API_ORIGIN;
  }

  function hasCheckoutSecretPrefix(invoiceId) {
    return CHECKOUT_ID_SECRET_PREFIX_RE.test(invoiceId);
  }

  /**
   * Strictly parses a Paymos Hosted Checkout URL:
   * Accepts ONLY `https://checkout.paymos.io/invoice/{safeId}` and `https://pay.paymos.io/i/{safeId}`.
   */
  function parsePaymosCheckoutUrl(rawUrl) {
    if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > MAX_URL_LENGTH) {
      return null;
    }
    if (
      rawUrl.includes("?") ||
      rawUrl.includes("#") ||
      rawUrl.includes("@") ||
      rawUrl.includes("%") ||
      rawUrl.includes("\\")
    ) {
      return null;
    }

    const parsed = parseHttpsUrlStrictPureJs(rawUrl, {
      maxLen: MAX_URL_LENGTH,
      allowCaseInsensitiveSchemeAndHost: false,
    });
    if (!parsed || parsed.search !== "" || parsed.hash !== "" || parsed.href !== rawUrl) {
      return null;
    }
    if (parsed.pathname.includes("//") || DOT_SEGMENT_RE.test(parsed.pathname)) {
      return null;
    }

    let match = null;
    let origin = null;
    if (parsed.hostname === "checkout.paymos.io") {
      match = CHECKOUT_INVOICE_PATH_RE.exec(parsed.pathname);
      origin = PAYMOS_CHECKOUT_ORIGIN;
    } else if (parsed.hostname === "pay.paymos.io") {
      match = PAY_SHORT_PATH_RE.exec(parsed.pathname);
      origin = PAYMOS_SHORT_CHECKOUT_ORIGIN;
    } else {
      return null;
    }

    if (!match) return null;

    const invoiceId = match[1];
    if (hasCheckoutSecretPrefix(invoiceId)) return null;

    return Object.freeze({
      origin,
      hostname: parsed.hostname,
      invoiceId,
      href: parsed.href,
    });
  }

  function isSafePaymosCheckoutUrl(rawUrl) {
    return parsePaymosCheckoutUrl(rawUrl) !== null;
  }

  function validateCheckoutUrlSpec(rawUrl) {
    if (typeof rawUrl !== "string" || rawUrl.trim().length === 0) {
      return { valid: false, reason: "empty_url", message: "Checkout URL is empty." };
    }

    const trimmed = rawUrl.trim();
    const parsed = parsePaymosCheckoutUrl(rawUrl);
    if (parsed) {
      return {
        valid: true,
        reason: "ok",
        origin: parsed.origin,
        hostname: parsed.hostname,
        invoiceId: parsed.invoiceId,
        href: parsed.href,
        message: `Valid Paymos hosted checkout URL (${parsed.hostname}, ${parsed.invoiceId}).`,
      };
    }

    if (redactSecrets(trimmed) !== trimmed) {
      return {
        valid: false,
        reason: "secret_prefix_detected",
        message:
          "Rejected: Paymos API key or secret token detected. Never embed credentials in browser sketches.",
      };
    }

    const lastSlash = trimmed.lastIndexOf("/");
    if (lastSlash !== -1) {
      const tail = trimmed.slice(lastSlash + 1);
      if (tail.length > 0 && hasCheckoutSecretPrefix(tail)) {
        return {
          valid: false,
          reason: "secret_prefix_detected",
          message:
            "Rejected: URL segment contains a Paymos credential prefix. Never embed credentials in browser sketches.",
        };
      }
    }

    if (rawUrl !== trimmed || CONTROL_OR_C1_RE.test(rawUrl) || NON_PRINTABLE_ASCII_RE.test(rawUrl)) {
      return {
        valid: false,
        reason: "unsafe_url_syntax",
        message: "Rejected: Checkout URL must not contain whitespace or control characters.",
      };
    }

    if (!trimmed.startsWith("https://")) {
      return {
        valid: false,
        reason: "invalid_scheme",
        message:
          "Rejected: Checkout URL must use HTTPS (https://checkout.paymos.io/invoice/{id} or https://pay.paymos.io/i/{id}).",
      };
    }

    if (
      trimmed.includes("@") ||
      trimmed.includes("?") ||
      trimmed.includes("#") ||
      trimmed.includes("%") ||
      trimmed.includes("\\")
    ) {
      return {
        valid: false,
        reason: "unsafe_url_syntax",
        message:
          "Rejected: Checkout URL must not contain userinfo, query parameters, fragments, backslashes, or percent-encoding.",
      };
    }

    const afterScheme = trimmed.slice(8);
    const slashIdx = afterScheme.indexOf("/");
    const authority = slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx);
    if (authority.includes(":")) {
      return {
        valid: false,
        reason: "unsafe_url_syntax",
        message: "Rejected: Explicit port numbers are not allowed in Paymos checkout URLs.",
      };
    }
    if (authority !== "checkout.paymos.io" && authority !== "pay.paymos.io") {
      return {
        valid: false,
        reason: "forbidden_host",
        message:
          "Rejected: Host must be strictly checkout.paymos.io (/invoice/{id}) or pay.paymos.io (/i/{id}).",
      };
    }

    return {
      valid: false,
      reason: "invalid_checkout_path",
      message:
        "Rejected: Path must match https://checkout.paymos.io/invoice/{safeId} or https://pay.paymos.io/i/{safeId}.",
    };
  }

  /**
   * Safely opens an allowlisted Paymos Hosted Checkout URL in a new tab with `noopener,noreferrer`.
   * Strictly rejects any non-HTTPS, non-allowlisted, or `javascript:` URL before touching `window.open`.
   */
  function openPaymosCheckout(rawUrl, targetWindow) {
    const diag = validateCheckoutUrlSpec(rawUrl);
    if (!diag.valid) {
      throw new PaymosConfigurationError(diag.message);
    }
    const win =
      targetWindow !== undefined
        ? targetWindow
        : typeof globalThis !== "undefined" && globalThis.window
          ? globalThis.window
          : null;

    if (win && typeof win.open === "function") {
      win.open(diag.href, "_blank", "noopener,noreferrer");
      return { opened: true, url: diag.href, invoiceId: diag.invoiceId };
    }
    return { opened: false, url: diag.href, invoiceId: diag.invoiceId };
  }

  // ── Canonical Paymos Merchant API v1 Request Signing & Request Builders ──

  async function computeBodyHash(body, options) {
    const opts = toOptionsObject(options);
    if (body === undefined || body === null) return "";
    if (typeof body === "string") {
      if (!isWellFormedUtf8String(body)) {
        throw new TypeError("Request body contains invalid UTF-8 (unpaired surrogate code units).");
      }
      return body.length === 0 ? "" : sha256Hex(body, opts);
    }
    if (isUint8Array(body)) {
      return body.byteLength === 0 ? "" : sha256Hex(body, opts);
    }
    throw new TypeError("Request body must be a string, Uint8Array, or undefined.");
  }

  function normalizeSigningTimestamp(timestamp) {
    if (typeof timestamp === "number") {
      if (!Number.isSafeInteger(timestamp) || timestamp < 1 || timestamp > MAX_UNIX_TIMESTAMP) {
        throw new TypeError(
          `Request timestamp must be a positive Unix timestamp between 1 and ${MAX_UNIX_TIMESTAMP}.`,
        );
      }
      return String(timestamp);
    }
    if (typeof timestamp !== "string" || !POSITIVE_UNIX_TS_RE.test(timestamp)) {
      throw new TypeError(
        "Request timestamp must be a positive integer Unix timestamp string without leading zeros.",
      );
    }
    return timestamp;
  }

  function normalizeQueryForSigning(query) {
    if (query === undefined || query === null || query === "") return "";
    if (typeof query === "string") return normalizeRawQueryString(query);
    return buildCanonicalQuery(query);
  }

  /**
   * Signs a Paymos Merchant API v1 request using canonical HMAC-SHA256:
   * - Canonical string: `{timestamp}\n{UPPER_METHOD}\n{path}\n{query}\n{body_hash}`
   * - Headers: `Authorization: HMAC-SHA256 {api_key}:{base64}` and `X-Request-Timestamp: {timestamp}`
   * - Enforces browser secret hygiene (blocks `pk_live_*` / `rk_live_*` in browser DOM runtimes).
   */
  async function signPaymosRequest(input) {
    if (
      !input ||
      typeof input.apiKey !== "string" ||
      input.apiKey.length === 0 ||
      NON_PRINTABLE_ASCII_RE.test(input.apiKey) ||
      input.apiKey.includes(":") ||
      FORBIDDEN_API_KEY_PREFIX_RE.test(input.apiKey)
    ) {
      throw new TypeError(
        "apiKey must be a non-empty printable ASCII Paymos key without whitespace, control chars, or ':'.",
      );
    }
    assertBrowserSecretHygiene(input.apiKey, {
      apiSecret: input.apiSecret,
      browserRuntime: input.browserRuntime,
    });

    if (
      typeof input.apiSecret !== "string" ||
      input.apiSecret.trim() === "" ||
      !isWellFormedUtf8String(input.apiSecret) ||
      CONTROL_OR_C1_RE.test(input.apiSecret) ||
      FORBIDDEN_SECRET_PREFIX_RE.test(input.apiSecret)
    ) {
      throw new TypeError("apiSecret must be a valid non-empty UTF-8 Paymos signing secret.");
    }
    if (typeof input.method !== "string" || !ASCII_METHOD_RE.test(input.method)) {
      throw new TypeError("HTTP method must be a non-empty ASCII alphabetic token.");
    }

    const cryptoOpts = input.cryptoBackend ? { cryptoBackend: input.cryptoBackend } : {};
    const cleanPath = validateRequestPath(input.path);
    const timestamp = normalizeSigningTimestamp(input.timestamp);
    const upperMethod = input.method.toUpperCase();
    const query = normalizeQueryForSigning(input.query);
    const bodyHash = await computeBodyHash(input.body, cryptoOpts);
    const stringToSign = `${timestamp}\n${upperMethod}\n${cleanPath}\n${query}\n${bodyHash}`;
    const digest = await hmacSha256Bytes(input.apiSecret, toBytes(stringToSign), cryptoOpts);
    const signature = bytesToBase64(digest);
    const authorization = `${PAYMOS_AUTH_SCHEME} ${input.apiKey}:${signature}`;

    return {
      timestamp,
      bodyHash,
      stringToSign,
      signature,
      authorization,
      headers: {
        Authorization: authorization,
        [PAYMOS_TIMESTAMP_HEADER]: timestamp,
      },
    };
  }

  /**
   * Builds a canonical `POST /v1/invoices/{id}/cancel` request descriptor.
   * Requires a non-empty `reason` (`1..500` trimmed chars, matching live `Invoice.MaxCancelReasonLength`)
   * and always emits `{"reason":"..."}` with `Content-Type: application/json; charset=utf-8`.
   */
  function buildCancelInvoiceRequest(invoiceId, reason, options) {
    const opts = toOptionsObject(options);
    const origin = normalizeApiBaseUrl(opts.baseUrl);
    if (typeof invoiceId !== "string" || !INVOICE_ID_RE.test(invoiceId.trim())) {
      throw new TypeError(
        "invoiceId must start with 'inv_' followed by 1 to 96 URL-safe identifier characters.",
      );
    }
    const cleanId = invoiceId.trim();
    if (hasCheckoutSecretPrefix(cleanId)) {
      throw new TypeError("invoiceId contains a disallowed Paymos credential prefix.");
    }

    if (
      typeof reason !== "string" ||
      !isWellFormedUtf8String(reason) ||
      CONTROL_OR_C1_RE.test(reason)
    ) {
      throw new TypeError(
        `Cancel reason is required and must be a clean UTF-8 string (1 to ${MAX_CANCEL_REASON_LENGTH} characters) without control characters.`,
      );
    }
    const trimmedReason = reason.trim();
    if (trimmedReason.length === 0 || trimmedReason.length > MAX_CANCEL_REASON_LENGTH) {
      throw new TypeError(
        `Cancel reason must be between 1 and ${MAX_CANCEL_REASON_LENGTH} characters.`,
      );
    }
    if (redactSecrets(trimmedReason) !== trimmedReason) {
      throw new TypeError("Cancel reason must not contain Paymos API keys or secrets.");
    }

    const encodedId = encodePathSegment(cleanId, "invoiceId");
    const path = validateRequestPath(`/v1/invoices/${encodedId}/cancel`);

    return {
      method: "POST",
      origin,
      path,
      query: "",
      url: `${origin}${path}`,
      body: JSON.stringify({ reason: trimmedReason }),
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    };
  }

  /**
   * Builds and signs a canonical `POST /v1/invoices/{id}/cancel` request.
   */
  async function buildSignedCancelInvoiceRequest(input) {
    if (!input || typeof input !== "object") {
      throw new TypeError("buildSignedCancelInvoiceRequest input must be an object.");
    }
    const req = buildCancelInvoiceRequest(input.invoiceId, input.reason, {
      baseUrl: input.baseUrl,
    });
    const signed = await signPaymosRequest({
      apiKey: input.apiKey,
      apiSecret: input.apiSecret,
      timestamp: input.timestamp,
      method: req.method,
      path: req.path,
      query: req.query,
      body: req.body,
      cryptoBackend: input.cryptoBackend,
      browserRuntime: input.browserRuntime,
    });

    return {
      method: req.method,
      origin: req.origin,
      path: req.path,
      query: req.query,
      url: req.url,
      body: req.body,
      bodyHash: signed.bodyHash,
      timestamp: signed.timestamp,
      signature: signed.signature,
      authorization: signed.authorization,
      headers: Object.assign({}, req.headers, signed.headers, {
        "User-Agent": PAYMOS_USER_AGENT,
      }),
    };
  }

  /**
   * Builds a canonical `POST /v1/invoices` payload and request descriptor aligned with the live
   * Paymos Merchant API v1 schema:
   * - Requires `project_id` (`prj_...`), `external_order_id` (`1..128` chars, not starting with `wgt_`),
   *   `amount`, and `currency`.
   * - Supports optional `network` (crypto currencies only, validated against `isAssetSupportedOnNetwork`),
   *   `customer_fee_percent` (`0..100` integer), `client_id` (`1..200` chars, no NUL/control chars),
   *   and `products[]` (`1..50` items, `title` `<= 200`, `description` `<= 2000`, `quantity` `1..2147483647`,
   *   non-negative decimal string `unit_amount` `<= 39` chars).
   */
  function buildCreateInvoiceRequest(payload, options) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new TypeError("Invoice payload must be a plain object.");
    }
    if (hasUnsafeOwnKeys(payload)) {
      throw new TypeError("Invoice payload contains unsafe object keys.");
    }
    const opts = toOptionsObject(options);
    const origin = normalizeApiBaseUrl(opts.baseUrl);
    const formatted = formatCanonicalAmount(payload.amount, payload.currency);

    if (
      typeof payload.project_id !== "string" ||
      !isWellFormedUtf8String(payload.project_id) ||
      CONTROL_OR_C1_RE.test(payload.project_id) ||
      !PROJECT_ID_RE.test(payload.project_id.trim()) ||
      hasCheckoutSecretPrefix(payload.project_id.trim())
    ) {
      throw new TypeError(
        "project_id is required and must start with 'prj_' followed by 1 to 96 URL-safe identifier characters.",
      );
    }
    const cleanProjectId = payload.project_id.trim();

    if (
      typeof payload.external_order_id !== "string" ||
      !isWellFormedUtf8String(payload.external_order_id) ||
      CONTROL_OR_C1_RE.test(payload.external_order_id)
    ) {
      throw new TypeError(
        `external_order_id is required and must be a clean string (1 to ${MAX_EXTERNAL_ORDER_ID_LENGTH} characters).`,
      );
    }
    const cleanExternalOrderId = payload.external_order_id.trim();
    if (
      cleanExternalOrderId.length === 0 ||
      cleanExternalOrderId.length > MAX_EXTERNAL_ORDER_ID_LENGTH ||
      WIDGET_KEY_PREFIX_RE.test(cleanExternalOrderId)
    ) {
      throw new TypeError(
        `external_order_id must be 1 to ${MAX_EXTERNAL_ORDER_ID_LENGTH} characters and must not start with 'wgt_'.`,
      );
    }

    const wireBody = {
      project_id: cleanProjectId,
      amount: formatted.amount,
      currency: formatted.currency,
      external_order_id: cleanExternalOrderId,
    };

    if (payload.network !== undefined && payload.network !== null && payload.network !== "") {
      if (!isPaymosCryptoAsset(formatted.currency)) {
        throw new TypeError(
          "network may only be specified when invoice currency is a supported Paymos crypto asset.",
        );
      }
      const normNet = normalizeDepositNetwork(payload.network);
      if (!isAssetSupportedOnNetwork(formatted.currency, normNet)) {
        throw new TypeError(
          `Asset ${formatted.currency} is not supported on deposit network ${normNet}.`,
        );
      }
      wireBody.network = normNet;
    }

    if (payload.customer_fee_percent !== undefined && payload.customer_fee_percent !== null) {
      if (
        typeof payload.customer_fee_percent !== "number" ||
        !Number.isInteger(payload.customer_fee_percent) ||
        payload.customer_fee_percent < PAYMOS_FEES.payerPassThroughMinPercent ||
        payload.customer_fee_percent > PAYMOS_FEES.payerPassThroughMaxPercent
      ) {
        throw new TypeError("customer_fee_percent must be an integer between 0 and 100.");
      }
      wireBody.customer_fee_percent = payload.customer_fee_percent;
    }

    if (payload.client_id !== undefined && payload.client_id !== null) {
      if (
        typeof payload.client_id !== "string" ||
        !isWellFormedUtf8String(payload.client_id) ||
        payload.client_id.includes("\u0000") ||
        CONTROL_OR_C1_RE.test(payload.client_id)
      ) {
        throw new TypeError(
          `client_id must be a clean UTF-8 string (1 to ${MAX_CLIENT_ID_LENGTH} characters) without control characters.`,
        );
      }
      const cleanClientId = payload.client_id.trim();
      if (cleanClientId.length === 0 || cleanClientId.length > MAX_CLIENT_ID_LENGTH) {
        throw new TypeError(`client_id must be between 1 and ${MAX_CLIENT_ID_LENGTH} characters.`);
      }
      wireBody.client_id = cleanClientId;
    }

    if (payload.products !== undefined && payload.products !== null) {
      if (!Array.isArray(payload.products)) {
        throw new TypeError("products must be an array of 1 to 50 line items or null.");
      }
      if (payload.products.length < 1 || payload.products.length > MAX_INVOICE_PRODUCTS) {
        throw new TypeError(`products must contain between 1 and ${MAX_INVOICE_PRODUCTS} items.`);
      }
      wireBody.products = payload.products.map((item, idx) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          throw new TypeError(`products[${idx}] must be an object.`);
        }
        if (
          typeof item.title !== "string" ||
          !isWellFormedUtf8String(item.title) ||
          CONTROL_OR_C1_RE.test(item.title)
        ) {
          throw new TypeError(
            `products[${idx}].title must be a clean string (1 to ${MAX_PRODUCT_TITLE_LENGTH} characters).`,
          );
        }
        const cleanTitle = item.title.trim();
        if (cleanTitle.length === 0 || cleanTitle.length > MAX_PRODUCT_TITLE_LENGTH) {
          throw new TypeError(
            `products[${idx}].title must be between 1 and ${MAX_PRODUCT_TITLE_LENGTH} characters.`,
          );
        }
        if (
          typeof item.quantity !== "number" ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > MAX_INT32
        ) {
          throw new TypeError(
            `products[${idx}].quantity must be an integer between 1 and ${MAX_INT32}.`,
          );
        }
        if (typeof item.unit_amount !== "string") {
          throw new TypeError(
            `products[${idx}].unit_amount must be a non-negative decimal string (<= 39 chars).`,
          );
        }
        const trimmedUnitAmount = item.unit_amount.trim();
        if (
          trimmedUnitAmount.length === 0 ||
          trimmedUnitAmount.length > 39 ||
          !DECIMAL_AMOUNT_RE.test(trimmedUnitAmount)
        ) {
          throw new TypeError(
            `products[${idx}].unit_amount must be a non-negative decimal string (e.g. '0.00' or '24.50', <= 39 chars).`,
          );
        }
        const cleanItem = {
          title: cleanTitle,
          quantity: item.quantity,
          unit_amount: trimmedUnitAmount,
        };
        if (item.description !== undefined && item.description !== null) {
          if (
            typeof item.description !== "string" ||
            !isWellFormedUtf8String(item.description) ||
            CONTROL_OR_C1_RE.test(item.description)
          ) {
            throw new TypeError(
              `products[${idx}].description must be a clean UTF-8 string (<= ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters).`,
            );
          }
          const trimmedDesc = item.description.trim();
          if (trimmedDesc.length > MAX_PRODUCT_DESCRIPTION_LENGTH) {
            throw new TypeError(
              `products[${idx}].description must not exceed ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters.`,
            );
          }
          if (trimmedDesc.length > 0) {
            cleanItem.description = trimmedDesc;
          }
        }
        return cleanItem;
      });
    }

    const path = "/v1/invoices";
    return {
      method: "POST",
      origin,
      path,
      query: "",
      url: `${origin}${path}`,
      body: JSON.stringify(wireBody),
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    };
  }

  // ── Fail-Closed Constant-Time Offline X-Webhook-Signature Verifier ──

  function parseWebhookSignatureHeader(header) {
    if (
      typeof header !== "string" ||
      header.length === 0 ||
      header.length > MAX_WEBHOOK_HEADER_LENGTH ||
      utf8ByteLength(header) > MAX_WEBHOOK_HEADER_LENGTH ||
      CONTROL_OR_C1_RE.test(header) ||
      NON_PRINTABLE_OR_CRLF_HEADER_RE.test(header) ||
      header.trim() === ""
    ) {
      return null;
    }

    let timestamp;
    let timestampCount = 0;
    const signatures = [];

    for (const rawPart of header.split(",")) {
      if (rawPart.length === 0 || rawPart !== rawPart.trim()) return null;
      const separator = rawPart.indexOf("=");
      if (separator < 1) return null;
      const key = rawPart.slice(0, separator);
      const value = rawPart.slice(separator + 1);
      if (key === "" || value === "" || value.includes("=") || /\s/.test(key) || /\s/.test(value)) {
        return null;
      }

      if (key === "t") {
        timestampCount += 1;
        if (timestampCount > 1 || !POSITIVE_UNIX_TS_RE.test(value)) return null;
        const parsedTimestamp = Number(value);
        if (
          !Number.isSafeInteger(parsedTimestamp) ||
          parsedTimestamp < 1 ||
          parsedTimestamp > MAX_UNIX_TIMESTAMP
        ) {
          return null;
        }
        timestamp = parsedTimestamp;
      } else if (key === "v1") {
        if (!HEX_64_LOWER_RE.test(value) || signatures.length >= MAX_WEBHOOK_SIGNATURES) {
          return null;
        }
        signatures.push(value);
      } else {
        return null;
      }
    }

    if (timestamp === undefined || timestampCount !== 1 || signatures.length === 0) {
      return null;
    }

    return { timestamp, signatures };
  }

  function isValidWebhookSecretString(value) {
    return (
      typeof value === "string" &&
      value.trim() !== "" &&
      isWellFormedUtf8String(value) &&
      !CONTROL_OR_C1_RE.test(value)
    );
  }

  function normalizeWebhookSecrets(secret, previousSecret) {
    const entries = [];
    const seen = new Set();

    if (typeof secret === "string") {
      if (!isValidWebhookSecretString(secret)) return null;
      seen.add(secret);
      entries.push({ value: secret, label: "primary" });
    } else if (Array.isArray(secret)) {
      if (secret.length === 0 || secret.length > MAX_ROTATION_SECRETS) return null;
      for (let i = 0; i < secret.length; i += 1) {
        const item = secret[i];
        if (!isValidWebhookSecretString(item)) return null;
        if (!seen.has(item)) {
          seen.add(item);
          entries.push({ value: item, label: i === 0 ? "primary" : "previous" });
        }
      }
    } else {
      return null;
    }

    if (previousSecret !== undefined && previousSecret !== null && previousSecret !== "") {
      if (!isValidWebhookSecretString(previousSecret)) return null;
      if (!seen.has(previousSecret)) {
        if (entries.length >= MAX_ROTATION_SECRETS) return null;
        seen.add(previousSecret);
        entries.push({ value: previousSecret, label: "previous" });
      }
    }

    return entries.length > 0 ? entries : null;
  }

  function lookupSingleHeader(headers, targetHeaderName) {
    if (typeof Headers === "function" && headers instanceof Headers) {
      const val = headers.get(targetHeaderName);
      if (val === null) return { found: false };
      if (val.trim() === "") return { found: true, valid: false, reason: "missing_signature" };
      return { found: true, valid: true, value: val };
    }

    const targetLower = toAsciiLowerCase(targetHeaderName);
    let foundValue;
    let matchCount = 0;

    for (const key of Object.keys(headers)) {
      if (toAsciiLowerCase(key) === targetLower) {
        matchCount += 1;
        if (matchCount > 1) return { found: true, valid: false, reason: "malformed_header" };
        foundValue = headers[key];
      }
    }

    if (matchCount === 0 || foundValue === undefined) return { found: false };
    if (Array.isArray(foundValue)) {
      if (foundValue.length === 0) return { found: true, valid: false, reason: "missing_signature" };
      if (foundValue.length > 1) return { found: true, valid: false, reason: "malformed_header" };
      const single = foundValue[0];
      if (typeof single !== "string" || single.trim() === "") {
        return { found: true, valid: false, reason: "missing_signature" };
      }
      return { found: true, valid: true, value: single };
    }
    if (typeof foundValue !== "string" || foundValue.trim() === "") {
      return { found: true, valid: false, reason: "missing_signature" };
    }
    return { found: true, valid: true, value: foundValue };
  }

  function resolveSignatureHeader(input) {
    const headerName =
      input.headerName === undefined ? PAYMOS_WEBHOOK_SIGNATURE_HEADER : input.headerName;
    if (
      typeof headerName !== "string" ||
      !RFC7230_TOKEN_RE.test(headerName) ||
      toAsciiLowerCase(headerName) !== "x-webhook-signature"
    ) {
      return { ok: false, reason: "malformed_header" };
    }

    if (input.signatureHeader !== undefined) {
      if (typeof input.signatureHeader !== "string" || input.signatureHeader.trim() === "") {
        return { ok: false, reason: "missing_signature" };
      }
      return { ok: true, value: input.signatureHeader };
    }

    const { headers } = input;
    if (headers === undefined || headers === null) {
      return { ok: false, reason: "missing_signature" };
    }
    const isHeadersInstance = typeof Headers === "function" && headers instanceof Headers;
    if (!isHeadersInstance && (typeof headers !== "object" || Array.isArray(headers))) {
      return { ok: false, reason: "malformed_header" };
    }

    const res = lookupSingleHeader(headers, headerName);
    if (!res.found) return { ok: false, reason: "missing_signature" };
    return res.valid ? { ok: true, value: res.value } : { ok: false, reason: res.reason };
  }

  async function signWebhookPayload(secret, timestamp, rawBody, options) {
    const opts = toOptionsObject(options);
    if (!isValidWebhookSecretString(secret)) {
      throw new TypeError("Webhook secret must be a valid non-empty string.");
    }
    if (!Number.isSafeInteger(timestamp) || timestamp < 1 || timestamp > MAX_UNIX_TIMESTAMP) {
      throw new TypeError("Webhook timestamp must be a valid positive Unix timestamp.");
    }
    if (!isStringOrBytes(rawBody)) {
      throw new TypeError("Webhook rawBody must be a string or Uint8Array.");
    }
    if (typeof rawBody === "string" && !isWellFormedUtf8String(rawBody)) {
      throw new TypeError("Webhook rawBody contains invalid UTF-8 (unpaired surrogate code units).");
    }
    if (isUint8Array(rawBody)) {
      decodeUtf8Strict(rawBody);
    }

    const payload = concatBytes(toBytes(`${timestamp}.`), toBytes(rawBody));
    const digest = await hmacSha256Bytes(secret, payload, opts);
    return bytesToHex(digest);
  }

  async function signWebhook(input) {
    if (!input || typeof input !== "object") {
      throw new TypeError("signWebhook input must be an object.");
    }
    const cryptoOpts = input.cryptoBackend ? { cryptoBackend: input.cryptoBackend } : {};
    const signature = await signWebhookPayload(input.secret, input.timestamp, input.rawBody, cryptoOpts);
    const parts = [`t=${input.timestamp}`, `v1=${signature}`];
    let secondarySignature;

    const secondary = input.previousSecret !== undefined ? input.previousSecret : input.secondarySecret;
    if (typeof secondary === "string" && secondary.trim() !== "") {
      secondarySignature = await signWebhookPayload(secondary, input.timestamp, input.rawBody, cryptoOpts);
      parts.push(`v1=${secondarySignature}`);
    }

    return secondarySignature !== undefined
      ? { timestamp: input.timestamp, signature, secondarySignature, header: parts.join(",") }
      : { timestamp: input.timestamp, signature, header: parts.join(",") };
  }

  async function verifyWebhookSignature(input) {
    if (!input || !isStringOrBytes(input.rawBody)) {
      return {
        valid: false,
        reason: "invalid_body",
        message: "Webhook rawBody must be a string or Uint8Array.",
      };
    }
    if (typeof input.rawBody === "string" && !isWellFormedUtf8String(input.rawBody)) {
      return {
        valid: false,
        reason: "invalid_utf8",
        message: "Webhook rawBody contains invalid UTF-8 (unpaired surrogate code units).",
      };
    }

    const maxBodyBytes =
      input.maxBodyBytes === undefined ? DEFAULT_WEBHOOK_MAX_BODY_BYTES : input.maxBodyBytes;
    if (
      typeof maxBodyBytes !== "number" ||
      !Number.isSafeInteger(maxBodyBytes) ||
      maxBodyBytes < 1 ||
      maxBodyBytes > DEFAULT_WEBHOOK_MAX_BODY_BYTES
    ) {
      return {
        valid: false,
        reason: "invalid_body",
        message: `maxBodyBytes must be an integer between 1 and ${DEFAULT_WEBHOOK_MAX_BODY_BYTES}.`,
      };
    }

    if (
      (typeof input.rawBody === "string" && input.rawBody.length > maxBodyBytes) ||
      (isUint8Array(input.rawBody) && input.rawBody.byteLength > maxBodyBytes)
    ) {
      return {
        valid: false,
        reason: "payload_too_large",
        message: `Webhook payload exceeds maximum allowed size (${maxBodyBytes} bytes).`,
      };
    }

    const bodyBytes = toBytes(input.rawBody);
    if (bodyBytes.byteLength > maxBodyBytes) {
      return {
        valid: false,
        reason: "payload_too_large",
        message: `Webhook payload exceeds maximum allowed size (${maxBodyBytes} bytes).`,
      };
    }

    if (isUint8Array(input.rawBody)) {
      try {
        decodeUtf8Strict(bodyBytes);
      } catch {
        return {
          valid: false,
          reason: "invalid_utf8",
          message: "Webhook payload is not valid UTF-8.",
        };
      }
    }

    const secrets = normalizeWebhookSecrets(input.secret, input.previousSecret);
    if (!secrets) {
      return {
        valid: false,
        reason: "empty_secret",
        message: "Webhook signing secret is required.",
      };
    }

    const toleranceSeconds =
      input.toleranceSeconds === undefined
        ? DEFAULT_WEBHOOK_TOLERANCE_SECONDS
        : input.toleranceSeconds;
    if (
      typeof toleranceSeconds !== "number" ||
      !Number.isSafeInteger(toleranceSeconds) ||
      toleranceSeconds < MIN_WEBHOOK_TOLERANCE_SECONDS ||
      toleranceSeconds > MAX_WEBHOOK_TOLERANCE_SECONDS
    ) {
      return {
        valid: false,
        reason: "invalid_tolerance",
        message: `Replay tolerance must be an integer between ${MIN_WEBHOOK_TOLERANCE_SECONDS} and ${MAX_WEBHOOK_TOLERANCE_SECONDS} seconds.`,
      };
    }

    const nowSeconds =
      input.nowSeconds === undefined ? Math.floor(Date.now() / 1000) : input.nowSeconds;
    if (
      typeof nowSeconds !== "number" ||
      !Number.isSafeInteger(nowSeconds) ||
      nowSeconds < 1 ||
      nowSeconds > MAX_UNIX_TIMESTAMP
    ) {
      return {
        valid: false,
        reason: "invalid_timestamp",
        message: "Reference Unix timestamp must be a positive integer.",
      };
    }

    const resolvedHeader = resolveSignatureHeader(input);
    if (!resolvedHeader.ok) {
      return {
        valid: false,
        reason: resolvedHeader.reason,
        message: `Invalid or missing ${PAYMOS_WEBHOOK_SIGNATURE_HEADER} header.`,
      };
    }

    const parsed = parseWebhookSignatureHeader(resolvedHeader.value);
    if (!parsed) {
      return {
        valid: false,
        reason: "malformed_header",
        message: `Malformed ${PAYMOS_WEBHOOK_SIGNATURE_HEADER} header.`,
      };
    }

    const skewSeconds = Math.abs(nowSeconds - parsed.timestamp);
    if (skewSeconds > toleranceSeconds) {
      return {
        valid: false,
        reason: "timestamp_skew",
        message: `Webhook timestamp skew (${skewSeconds}s) exceeds tolerance (${toleranceSeconds}s).`,
        timestamp: parsed.timestamp,
        skewSeconds,
      };
    }

    const cryptoOpts = input.cryptoBackend ? { cryptoBackend: input.cryptoBackend } : {};
    const signedPayload = concatBytes(toBytes(`${parsed.timestamp}.`), bodyBytes);
    const candidateBuffers = parsed.signatures.map((sig) => hexToBytes(sig));

    let matchedIndex = -1;
    let matchedSecretIndex = -1;
    let matchedSecret = null;
    let matchedSignature = null;
    let evaluatedPairs = 0;

    for (let sIdx = 0; sIdx < secrets.length; sIdx += 1) {
      const expectedBytes = await hmacSha256Bytes(secrets[sIdx].value, signedPayload, cryptoOpts);
      for (let sigIdx = 0; sigIdx < candidateBuffers.length; sigIdx += 1) {
        evaluatedPairs += 1;
        const candBytes = candidateBuffers[sigIdx];
        const isMatch = candBytes !== null && timingSafeEqualBytes(expectedBytes, candBytes);
        if (isMatch && matchedIndex === -1) {
          matchedIndex = sigIdx;
          matchedSecretIndex = sIdx;
          matchedSecret = secrets[sIdx].label;
          matchedSignature = parsed.signatures[sigIdx];
        }
      }
    }

    if (matchedIndex !== -1) {
      return {
        valid: true,
        timestamp: parsed.timestamp,
        matchedIndex,
        matchedSecretIndex,
        matchedSecret,
        matchedSignature,
        signatureCount: parsed.signatures.length,
        evaluatedPairs,
        skewSeconds,
      };
    }

    return {
      valid: false,
      reason: "signature_mismatch",
      message: "Webhook signature did not match payload bytes.",
      timestamp: parsed.timestamp,
      signatureCount: parsed.signatures.length,
      evaluatedPairs,
      skewSeconds,
    };
  }

  async function verifyAndInspectWebhook(input) {
    if (!input || typeof input !== "object") {
      return {
        ok: false,
        stage: "signature",
        reason: "invalid_body",
        message: "Webhook input must be an object.",
      };
    }

    const maxBodyBytes =
      input.maxBodyBytes === undefined ? DEFAULT_WEBHOOK_MAX_BODY_BYTES : input.maxBodyBytes;
    const canSnapshot =
      isUint8Array(input.rawBody) &&
      typeof maxBodyBytes === "number" &&
      Number.isSafeInteger(maxBodyBytes) &&
      maxBodyBytes >= 1 &&
      maxBodyBytes <= DEFAULT_WEBHOOK_MAX_BODY_BYTES &&
      input.rawBody.byteLength <= maxBodyBytes;
    const rawBodySnapshot = canSnapshot ? toBytes(input.rawBody) : input.rawBody;

    const verification = await verifyWebhookSignature(
      Object.assign({}, input, { rawBody: rawBodySnapshot }),
    );
    if (!verification.valid) {
      return {
        ok: false,
        stage: "signature",
        reason: verification.reason,
        message: verification.message,
        verification,
      };
    }

    let jsonText;
    if (typeof rawBodySnapshot === "string") {
      jsonText = rawBodySnapshot;
    } else {
      try {
        jsonText = decodeUtf8Strict(rawBodySnapshot);
      } catch {
        return {
          ok: false,
          stage: "payload",
          reason: "invalid_utf8",
          message: "Webhook payload is not valid UTF-8.",
          verification,
        };
      }
    }

    let parsed;
    try {
      parsed = safeJsonParse(jsonText, DEFAULT_MAX_JSON_DEPTH);
    } catch (err) {
      if (err instanceof UnsafeJsonKeyError || err instanceof JsonNestingDepthError) {
        return {
          ok: false,
          stage: "payload",
          reason: "unsafe_json_payload",
          message: err.message,
          verification,
        };
      }
      return {
        ok: false,
        stage: "payload",
        reason: "invalid_json",
        message: "Webhook payload is not valid JSON.",
        verification,
      };
    }

    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        stage: "payload",
        reason: "invalid_envelope",
        message: "Webhook payload root must be a JSON object.",
        verification,
      };
    }

    if (
      typeof parsed.event_id !== "string" ||
      parsed.event_id.trim() === "" ||
      typeof parsed.event_type !== "string" ||
      parsed.event_type.trim() === "" ||
      typeof parsed.version !== "number" ||
      !Number.isSafeInteger(parsed.version) ||
      parsed.version < 1 ||
      typeof parsed.occurred_at !== "number" ||
      !Number.isSafeInteger(parsed.occurred_at) ||
      parsed.occurred_at <= 0 ||
      parsed.data === null ||
      typeof parsed.data !== "object" ||
      Array.isArray(parsed.data)
    ) {
      return {
        ok: false,
        stage: "payload",
        reason: "invalid_envelope",
        message: "Webhook payload is missing required envelope fields.",
        verification,
      };
    }

    return {
      ok: true,
      verification,
      eventId: parsed.event_id,
      eventType: parsed.event_type,
      knownEventType: isPaymosWebhookEvent(parsed.event_type),
      version: parsed.version,
      occurredAt: parsed.occurred_at,
      data: parsed.data,
    };
  }

  // ── Strict RFC 9457 ProblemDetails Parser & Error Classes ──

  function sanitizeBound(value, maxLen, secrets = []) {
    const clean = scrubControlChars(redactSecrets(value, secrets));
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
  }

  function sanitizeNonEmptyText(rawValue, maxLen, secrets = []) {
    if (typeof rawValue !== "string") return undefined;
    const clean = sanitizeBound(rawValue, maxLen, secrets);
    return clean.length > 0 ? clean : undefined;
  }

  function sanitizeStrictProblemCode(rawCode, secrets = []) {
    if (typeof rawCode !== "string" || !PROBLEM_CODE_RE.test(rawCode)) return undefined;
    if (redactSecrets(rawCode, secrets) !== rawCode) return undefined;
    return rawCode;
  }

  function isAllowedProblemTypeUri(rawType, secrets = []) {
    if (typeof rawType !== "string") return false;
    if (rawType === "about:blank") return true;
    if (
      rawType.length === 0 ||
      rawType.length > MAX_PROBLEM_STRING_LEN ||
      !STRICT_RFC3986_URI_CHARS_RE.test(rawType) ||
      !rawType.startsWith("https://paymos.io") ||
      rawType.includes("@") ||
      BAD_PERCENT_ESCAPE_RE.test(rawType)
    ) {
      return false;
    }

    const parsed = parseHttpsUrlStrictPureJs(rawType, {
      maxLen: MAX_PROBLEM_STRING_LEN,
      allowCaseInsensitiveSchemeAndHost: false,
    });
    if (!parsed || parsed.hostname !== "paymos.io") return false;

    try {
      validateRequestPath(parsed.pathname);
      if (parsed.search.length > 0) normalizeRawQueryString(parsed.search);
      if (parsed.hash.length > 0) {
        validatePercentEncodedValue(parsed.hash.slice(1), "Problem type fragment");
      }
    } catch {
      return false;
    }

    if (redactSecrets(rawType, secrets) !== rawType) return false;
    return true;
  }

  function sanitizeProblemErrorItems(rawErrors, secrets = []) {
    const cleaned = [];
    const limit = Math.min(rawErrors.length, MAX_PROBLEM_ERRORS);
    for (let i = 0; i < limit; i += 1) {
      const item = rawErrors[i];
      if (item === null || typeof item !== "object" || Array.isArray(item)) continue;
      const itemCode = sanitizeStrictProblemCode(item.code, secrets);
      const itemMessage = sanitizeNonEmptyText(item.message, MAX_PROBLEM_STRING_LEN, secrets);
      let itemField;
      if (item.field === null) {
        itemField = null;
      } else if (typeof item.field === "string") {
        itemField = sanitizeNonEmptyText(item.field, MAX_PROBLEM_CODE_LEN, secrets);
      }

      if (itemCode !== undefined || itemMessage !== undefined) {
        const entry = {};
        if (itemCode !== undefined) entry.code = itemCode;
        if (itemField !== undefined) entry.field = itemField;
        if (itemMessage !== undefined) entry.message = itemMessage;
        cleaned.push(entry);
      }
    }
    return cleaned;
  }

  function parseProblemDetails(rawBody, options = {}) {
    const opts = options && typeof options === "object" ? options : {};
    const maxBodyBytes =
      opts.maxBodyBytes === undefined ? MAX_PROBLEM_BODY_BYTES : opts.maxBodyBytes;
    if (
      typeof maxBodyBytes !== "number" ||
      !Number.isSafeInteger(maxBodyBytes) ||
      maxBodyBytes < 1 ||
      maxBodyBytes > MAX_PROBLEM_BODY_BYTES
    ) {
      throw new RangeError(
        `maxBodyBytes must be an integer between 1 and ${MAX_PROBLEM_BODY_BYTES}.`,
      );
    }

    if (typeof rawBody !== "string" || rawBody.trim() === "") return null;
    if (rawBody.length > maxBodyBytes || utf8ByteLength(rawBody) > maxBodyBytes) return null;

    let parsed;
    try {
      parsed = safeJsonParse(rawBody, DEFAULT_MAX_JSON_DEPTH);
    } catch {
      return null;
    }

    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    let status;
    let hasParsedStatus = false;
    if (parsed.status !== undefined) {
      if (
        typeof parsed.status !== "number" ||
        !Number.isInteger(parsed.status) ||
        parsed.status < 400 ||
        parsed.status > 599
      ) {
        return null;
      }
      status = parsed.status;
      hasParsedStatus = true;
    } else if (opts.fallbackStatus !== undefined) {
      if (
        typeof opts.fallbackStatus !== "number" ||
        !Number.isInteger(opts.fallbackStatus) ||
        opts.fallbackStatus < 400 ||
        opts.fallbackStatus > 599
      ) {
        return null;
      }
      status = opts.fallbackStatus;
    }

    const secrets = Array.isArray(opts.secrets) ? opts.secrets : [];

    const type = isAllowedProblemTypeUri(parsed.type, secrets) ? parsed.type : undefined;
    const title = sanitizeNonEmptyText(parsed.title, MAX_PROBLEM_STRING_LEN, secrets);
    const detail = sanitizeNonEmptyText(parsed.detail, MAX_PROBLEM_STRING_LEN, secrets);
    const code = sanitizeStrictProblemCode(parsed.code, secrets);
    const instance = sanitizeNonEmptyText(parsed.instance, MAX_PROBLEM_STRING_LEN, secrets);
    const traceId = sanitizeNonEmptyText(parsed.trace_id, MAX_PROBLEM_CODE_LEN, secrets);

    let field;
    if (parsed.field === null) {
      field = null;
    } else if (typeof parsed.field === "string") {
      field = sanitizeNonEmptyText(parsed.field, MAX_PROBLEM_CODE_LEN, secrets);
    }

    let errors;
    if (Array.isArray(parsed.errors)) {
      const sanitizedErrors = sanitizeProblemErrorItems(parsed.errors, secrets);
      if (sanitizedErrors.length > 0) errors = sanitizedErrors;
    }

    if (
      type === undefined &&
      title === undefined &&
      !hasParsedStatus &&
      detail === undefined &&
      code === undefined &&
      errors === undefined
    ) {
      return null;
    }

    const result = {};
    if (type !== undefined) result.type = type;
    if (title !== undefined) result.title = title;
    if (status !== undefined) result.status = status;
    if (detail !== undefined) result.detail = detail;
    if (code !== undefined) result.code = code;
    if (instance !== undefined) result.instance = instance;
    if (field !== undefined) result.field = field;
    if (errors !== undefined) result.errors = errors;
    if (traceId !== undefined) result.trace_id = traceId;
    return result;
  }

  function createProblemDetails(input) {
    if (
      !input ||
      typeof input.status !== "number" ||
      !Number.isInteger(input.status) ||
      input.status < 400 ||
      input.status > 599
    ) {
      throw new RangeError("ProblemDetails status must be an integer HTTP error status (400-599).");
    }
    const secrets = Array.isArray(input.secrets) ? input.secrets : [];
    const safeCode = sanitizeStrictProblemCode(input.code, secrets) || "internal_error";
    const title =
      sanitizeNonEmptyText(input.title, MAX_PROBLEM_STRING_LEN, secrets) || `HTTP ${input.status}`;
    const detail = sanitizeNonEmptyText(input.detail, MAX_PROBLEM_STRING_LEN, secrets) || title;

    const doc = {
      type: `${PAYMOS_PROBLEM_TYPE_BASE}${safeCode}`,
      title,
      status: input.status,
      detail,
      code: safeCode,
    };

    if (input.field === null) {
      doc.field = null;
    } else if (typeof input.field === "string") {
      const cleanField = sanitizeNonEmptyText(input.field, MAX_PROBLEM_CODE_LEN, secrets);
      if (cleanField !== undefined) doc.field = cleanField;
    }

    if (Array.isArray(input.errors)) {
      const cleaned = sanitizeProblemErrorItems(input.errors, secrets);
      if (cleaned.length > 0) doc.errors = cleaned;
    }

    const cleanInstance = sanitizeNonEmptyText(input.instance, MAX_PROBLEM_STRING_LEN, secrets);
    if (cleanInstance !== undefined) doc.instance = cleanInstance;

    const cleanTraceId = sanitizeNonEmptyText(input.traceId, MAX_PROBLEM_CODE_LEN, secrets);
    if (cleanTraceId !== undefined) doc.trace_id = cleanTraceId;

    const category = getHttpErrorCategory(input.status);
    if (category !== undefined) doc.category = category;

    return doc;
  }

  class PaymosError extends Error {
    constructor(message, secrets = []) {
      super(sanitizeBound(String(message), MAX_PROBLEM_STRING_LEN, secrets));
      this.name = new.target.name;
    }

    toJSON() {
      return { name: this.name, message: this.message };
    }
  }

  class PaymosConfigurationError extends PaymosError {}

  class PaymosApiError extends PaymosError {
    constructor(status, rawBody, options = {}) {
      const opts = options && typeof options === "object" ? options : {};
      const secrets = Array.isArray(opts.secrets) ? opts.secrets : [];
      const safeStatus =
        typeof status === "number" && Number.isInteger(status) && status >= 400 && status <= 599
          ? status
          : 500;
      const problem = parseProblemDetails(typeof rawBody === "string" ? rawBody : "", {
        secrets,
        fallbackStatus: safeStatus,
      });
      const code = (problem && problem.code) || getHttpErrorCategory(safeStatus) || "api_error";
      const summary =
        (problem && (problem.detail || problem.title)) || `Paymos API returned HTTP ${safeStatus}.`;
      super(`Paymos API error (HTTP ${safeStatus}): ${summary}`, secrets);
      this.status = safeStatus;
      this.code = code;
      this.problem = problem;
    }

    toJSON() {
      return {
        name: this.name,
        status: this.status,
        code: this.code,
        message: this.message,
      };
    }
  }

  // ── Pure-JS ISO/IEC 18004 QR Code Matrix Generator (Byte Mode, ECC-M, Versions 1..9) ──

  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (function initQrGaloisTables() {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) {
      QR_GF_EXP[i] = QR_GF_EXP[i - 255];
    }
  })();

  function qrGfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      const root = QR_GF_EXP[i];
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= qrGfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function qrRsRemainder(data, ecCount) {
    const gen = qrRsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i += 1) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j += 1) {
        rem[j] = rem[j + 1] ^ qrGfMul(gen[j + 1], factor);
      }
      rem[ecCount - 1] = qrGfMul(gen[ecCount], factor);
    }
    return rem;
  }

  /** ISO/IEC 18004 ECC-M Version 1..9 specifications (up to 180 UTF-8 bytes). */
  const QR_M_SPECS = Object.freeze([
    null,
    Object.freeze({ version: 1, ecPerBlock: 10, g1Blocks: 1, g1Data: 16, g2Blocks: 0, g2Data: 0, align: [] }),
    Object.freeze({ version: 2, ecPerBlock: 16, g1Blocks: 1, g1Data: 28, g2Blocks: 0, g2Data: 0, align: [6, 18] }),
    Object.freeze({ version: 3, ecPerBlock: 26, g1Blocks: 1, g1Data: 44, g2Blocks: 0, g2Data: 0, align: [6, 22] }),
    Object.freeze({ version: 4, ecPerBlock: 18, g1Blocks: 2, g1Data: 32, g2Blocks: 0, g2Data: 0, align: [6, 26] }),
    Object.freeze({ version: 5, ecPerBlock: 24, g1Blocks: 2, g1Data: 43, g2Blocks: 0, g2Data: 0, align: [6, 30] }),
    Object.freeze({ version: 6, ecPerBlock: 16, g1Blocks: 4, g1Data: 27, g2Blocks: 0, g2Data: 0, align: [6, 34] }),
    Object.freeze({ version: 7, ecPerBlock: 18, g1Blocks: 4, g1Data: 31, g2Blocks: 0, g2Data: 0, align: [6, 22, 38] }),
    Object.freeze({ version: 8, ecPerBlock: 22, g1Blocks: 2, g1Data: 38, g2Blocks: 2, g2Data: 39, align: [6, 24, 42] }),
    Object.freeze({ version: 9, ecPerBlock: 22, g1Blocks: 3, g1Data: 36, g2Blocks: 2, g2Data: 37, align: [6, 26, 46] }),
  ]);

  function qrComputeFormatBits(maskIndex) {
    // ECC Level M = 0b00, 3-bit mask index -> 5-bit data
    const data = maskIndex & 0x07;
    let rem = data << 10;
    for (let i = 14; i >= 10; i -= 1) {
      if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function qrComputeVersionBits(version) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i -= 1) {
      if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12);
    }
    return (version << 12) | rem;
  }

  function qrMaskBit(maskIndex, r, c) {
    switch (maskIndex) {
      case 0: return ((r + c) & 1) === 0;
      case 1: return (r & 1) === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return ((Math.floor(r / 2) + Math.floor(c / 3)) & 1) === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0;
      case 7: return ((((r + c) % 2) + ((r * c) % 3)) & 1) === 0;
      default: return false;
    }
  }

  function qrWriteFormatInfo(modules, size, formatBits) {
    const tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i += 1) {
      const bit = (formatBits >>> (14 - i)) & 1;
      const [r, c] = tlCoords[i];
      modules[r][c] = bit;
      if (i < 7) {
        modules[size - 1 - i][8] = bit;
      } else {
        modules[8][size - 15 + i] = bit;
      }
    }
  }

  function qrEvaluatePenalty(modules, size) {
    let penalty = 0;

    // N1: adjacent modules in row/col in same color (>= 5)
    for (let r = 0; r < size; r += 1) {
      let runColor = modules[r][0];
      let runLen = 1;
      for (let c = 1; c < size; c += 1) {
        if (modules[r][c] === runColor) {
          runLen += 1;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c += 1) {
      let runColor = modules[0][c];
      let runLen = 1;
      for (let r = 1; r < size; r += 1) {
        if (modules[r][c] === runColor) {
          runLen += 1;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = modules[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    // N2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // N3: finder-like 1:1:3:1:1 with 4 white modules on either side
    function matchesFinderPattern(arr) {
      let count = 0;
      for (let i = 0; i <= arr.length - 11; i += 1) {
        const a =
          arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 &&
          arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
        const b =
          arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 &&
          arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
        if (a || b) count += 40;
      }
      return count;
    }

    for (let r = 0; r < size; r += 1) {
      penalty += matchesFinderPattern(modules[r]);
    }
    const colBuf = new Uint8Array(size);
    for (let c = 0; c < size; c += 1) {
      for (let r = 0; r < size; r += 1) colBuf[r] = modules[r][c];
      penalty += matchesFinderPattern(colBuf);
    }

    // N4: dark module balance
    let dark = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (modules[r][c] === 1) dark += 1;
      }
    }
    const total = size * size;
    const k = Math.floor(Math.abs(dark * 20 - total * 10) / total);
    penalty += k * 10;

    return penalty;
  }

  /**
   * Generates an ISO/IEC 18004 QR Code matrix (Byte mode, ECC Level M, Versions 1..9)
   * with zero external dependencies.
   */
  function encodePaymosQrMatrix(text) {
    if (typeof text !== "string" || text.length === 0 || !isWellFormedUtf8String(text)) {
      throw new TypeError("QR payload must be a non-empty valid UTF-8 string.");
    }
    const dataBytes = encodeUtf8Portable(text);
    let spec = null;
    for (let v = 1; v < QR_M_SPECS.length; v += 1) {
      const cand = QR_M_SPECS[v];
      const totalDataCodewords = cand.g1Blocks * cand.g1Data + cand.g2Blocks * cand.g2Data;
      if (dataBytes.byteLength <= totalDataCodewords - 2) {
        spec = cand;
        break;
      }
    }
    if (!spec) {
      throw new RangeError("QR payload exceeds maximum capacity (180 bytes for Version 9-M).");
    }

    const version = spec.version;
    const size = 17 + 4 * version;
    const totalDataCodewords = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
    const totalDataBits = totalDataCodewords * 8;

    // Build byte-mode bit stream
    const bits = [];
    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
    }
    pushBits(0x04, 4); // Byte mode indicator
    pushBits(dataBytes.byteLength, 8); // 8-bit char count for Versions 1..9
    for (let i = 0; i < dataBytes.byteLength; i += 1) pushBits(dataBytes[i], 8);
    const terminator = Math.min(4, totalDataBits - bits.length);
    pushBits(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = new Uint8Array(totalDataCodewords);
    for (let i = 0; i < bits.length / 8; i += 1) {
      let b = 0;
      for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i * 8 + j];
      dataCodewords[i] = b;
    }
    const padBytes = [0xec, 0x11];
    for (let i = bits.length / 8, pIdx = 0; i < totalDataCodewords; i += 1, pIdx ^= 1) {
      dataCodewords[i] = padBytes[pIdx];
    }

    // Split blocks & compute Reed-Solomon EC codewords
    const blocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < spec.g1Blocks; i += 1) {
      const slice = dataCodewords.subarray(offset, offset + spec.g1Data);
      blocks.push(slice);
      ecBlocks.push(qrRsRemainder(slice, spec.ecPerBlock));
      offset += spec.g1Data;
    }
    for (let i = 0; i < spec.g2Blocks; i += 1) {
      const slice = dataCodewords.subarray(offset, offset + spec.g2Data);
      blocks.push(slice);
      ecBlocks.push(qrRsRemainder(slice, spec.ecPerBlock));
      offset += spec.g2Data;
    }

    // Interleave data codewords, then EC codewords
    const interleaved = [];
    const maxDataLen = Math.max(spec.g1Data, spec.g2Data);
    for (let i = 0; i < maxDataLen; i += 1) {
      for (let b = 0; b < blocks.length; b += 1) {
        if (i < blocks[b].length) interleaved.push(blocks[b][i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i += 1) {
      for (let b = 0; b < ecBlocks.length; b += 1) {
        interleaved.push(ecBlocks[b][i]);
      }
    }

    // Initialize module & function-mask matrices
    const baseModules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunction = Array.from({ length: size }, () => new Uint8Array(size));

    function setFn(r, c, dark) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        baseModules[r][c] = dark ? 1 : 0;
        isFunction[r][c] = 1;
      }
    }

    // Finder patterns + white separators
    const finderOrigins = [
      [0, 0],
      [0, size - 7],
      [size - 7, 0],
    ];
    for (const [fr, fc] of finderOrigins) {
      for (let dr = -1; dr <= 7; dr += 1) {
        for (let dc = -1; dc <= 7; dc += 1) {
          const r = fr + dr;
          const c = fc + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFn(r, c, inOuter && (onBorder || inCenter));
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i += 1) {
      setFn(6, i, (i & 1) === 0);
      setFn(i, 6, (i & 1) === 0);
    }

    // Alignment patterns
    const align = spec.align;
    for (let i = 0; i < align.length; i += 1) {
      for (let j = 0; j < align.length; j += 1) {
        const ar = align[i];
        const ac = align[j];
        if (
          (i === 0 && j === 0) ||
          (i === 0 && j === align.length - 1) ||
          (i === align.length - 1 && j === 0)
        ) {
          continue;
        }
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFn(ar + dr, ac + dc, dist !== 1);
          }
        }
      }
    }

    // Reserve format info areas & fixed dark module
    for (let i = 0; i <= 8; i += 1) {
      if (i !== 6) {
        setFn(8, i, false);
        setFn(i, 8, false);
      }
    }
    for (let i = 0; i < 8; i += 1) {
      setFn(8, size - 1 - i, false);
      if (i < 7) setFn(size - 1 - i, 8, false);
    }
    setFn(size - 8, 8, true);

    // Version info (Versions 7..9)
    if (version >= 7) {
      const verBits = qrComputeVersionBits(version);
      for (let i = 0; i < 18; i += 1) {
        const bit = ((verBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFn(b, a, bit);
        setFn(a, b, bit);
      }
    }

    // Place interleaved codewords in 2-column upward/downward zigzag
    let bitIndex = 0;
    const totalBits = interleaved.length * 8;
    let upward = true;
    for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
      if (rightCol === 6) rightCol = 5;
      for (let step = 0; step < size; step += 1) {
        const r = upward ? size - 1 - step : step;
        for (let colOffset = 0; colOffset < 2; colOffset += 1) {
          const c = rightCol - colOffset;
          if (isFunction[r][c] === 0) {
            let bit = 0;
            if (bitIndex < totalBits) {
              bit = (interleaved[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1;
              bitIndex += 1;
            }
            baseModules[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Evaluate all 8 masks and choose lowest penalty
    let bestMask = 0;
    let bestPenalty = Infinity;
    let bestModules = null;

    for (let mask = 0; mask < 8; mask += 1) {
      const candidate = baseModules.map((row) => new Uint8Array(row));
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (isFunction[r][c] === 0 && qrMaskBit(mask, r, c)) {
            candidate[r][c] ^= 1;
          }
        }
      }
      qrWriteFormatInfo(candidate, size, qrComputeFormatBits(mask));
      const penalty = qrEvaluatePenalty(candidate, size);
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestMask = mask;
        bestModules = candidate;
      }
    }

    return Object.freeze({
      version,
      eccLevel: "M",
      mask: bestMask,
      size,
      quietZone: 4,
      modules: Object.freeze(bestModules.map((row) => Object.freeze(Array.from(row)))),
    });
  }

  const VERIFIED_QR_PAYLOADS = new WeakSet();

  /**
   * Validates a Paymos Hosted Checkout URL against the strict allowlist and builds a scannable
   * ISO/IEC 18004 QR Code payload.
   */
  function createPaymosQrPayload(checkoutUrl) {
    const diag = validateCheckoutUrlSpec(checkoutUrl);
    if (!diag.valid) {
      throw new PaymosConfigurationError(diag.message);
    }
    const matrix = encodePaymosQrMatrix(diag.href);
    const payload = Object.freeze({
      url: diag.href,
      hostname: diag.hostname,
      invoiceId: diag.invoiceId,
      version: matrix.version,
      eccLevel: matrix.eccLevel,
      mask: matrix.mask,
      size: matrix.size,
      quietZone: matrix.quietZone,
      modules: matrix.modules,
    });
    VERIFIED_QR_PAYLOADS.add(payload);
    return payload;
  }

  // ── p5.js Canvas Hosted Checkout Badge, QR Renderer & Interactive Card ──

  const THEME_SCALAR_KEYS = Object.freeze([
    "name",
    "background",
    "surface",
    "border",
    "textPrimary",
    "textSecondary",
    "accent",
    "accentHover",
    "accentText",
    "qrBackground",
    "qrForeground",
  ]);

  const THEME_TONE_KEYS = Object.freeze([
    "neutral",
    "pending",
    "info",
    "warning",
    "success",
    "muted",
    "danger",
  ]);

  const THEME_TONE_FIELDS = Object.freeze(["bg", "fg", "dot"]);

  function isSafeThemeColorOrName(value) {
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      value.length <= 64 &&
      !CONTROL_OR_C1_RE.test(value)
    );
  }

  function resolveTheme(themeOrName) {
    if (themeOrName === "cream") return PAYMOS_THEMES.cream;
    if (themeOrName === "dark" || themeOrName === undefined || themeOrName === null) {
      return PAYMOS_THEMES.dark;
    }
    if (typeof themeOrName === "object" && !Array.isArray(themeOrName)) {
      if (hasUnsafeOwnKeys(themeOrName)) {
        throw new PaymosConfigurationError(
          "Theme object must not contain prototype-polluting keys.",
        );
      }
      assertNoCanvasCredentials(themeOrName);
      if (
        !isSafeThemeColorOrName(themeOrName.background) ||
        !isSafeThemeColorOrName(themeOrName.textPrimary)
      ) {
        throw new PaymosConfigurationError(
          "Theme must be 'dark', 'cream', or a valid theme palette object.",
        );
      }

      const merged = {};
      for (let i = 0; i < THEME_SCALAR_KEYS.length; i += 1) {
        const key = THEME_SCALAR_KEYS[i];
        const candidate = Object.prototype.hasOwnProperty.call(themeOrName, key)
          ? themeOrName[key]
          : undefined;
        merged[key] = isSafeThemeColorOrName(candidate)
          ? candidate.trim()
          : PAYMOS_THEMES.dark[key];
      }

      const rawTones =
        Object.prototype.hasOwnProperty.call(themeOrName, "tones") &&
        themeOrName.tones &&
        typeof themeOrName.tones === "object" &&
        !Array.isArray(themeOrName.tones)
          ? themeOrName.tones
          : null;

      const mergedTones = {};
      for (let i = 0; i < THEME_TONE_KEYS.length; i += 1) {
        const toneKey = THEME_TONE_KEYS[i];
        const baseTone = PAYMOS_THEMES.dark.tones[toneKey];
        const customTone =
          rawTones &&
          Object.prototype.hasOwnProperty.call(rawTones, toneKey) &&
          rawTones[toneKey] &&
          typeof rawTones[toneKey] === "object" &&
          !Array.isArray(rawTones[toneKey])
            ? rawTones[toneKey]
            : null;

        const safeTone = {};
        for (let j = 0; j < THEME_TONE_FIELDS.length; j += 1) {
          const field = THEME_TONE_FIELDS[j];
          const val =
            customTone && Object.prototype.hasOwnProperty.call(customTone, field)
              ? customTone[field]
              : undefined;
          safeTone[field] = isSafeThemeColorOrName(val) ? val.trim() : baseTone[field];
        }
        mergedTones[toneKey] = Object.freeze(safeTone);
      }
      merged.tones = Object.freeze(mergedTones);
      return Object.freeze(merged);
    }
    throw new PaymosConfigurationError("Theme must be 'dark', 'cream', or a valid theme palette object.");
  }

  function assertP5Canvas(p) {
    if (
      !p ||
      typeof p.rect !== "function" ||
      typeof p.fill !== "function" ||
      typeof p.text !== "function"
    ) {
      throw new TypeError("A valid p5.js sketch or p5.Graphics instance is required to render.");
    }
  }

  function safeP5Call(p, methodName, ...args) {
    if (typeof p[methodName] === "function") {
      return p[methodName](...args);
    }
    return undefined;
  }

  function resetP5DrawModes(p) {
    safeP5Call(p, "rectMode", p.CORNER !== undefined ? p.CORNER : "corner");
    safeP5Call(p, "ellipseMode", p.CENTER !== undefined ? p.CENTER : "center");
    safeP5Call(p, "textStyle", p.NORMAL !== undefined ? p.NORMAL : "normal");
  }

  function sanitizeCanvasLabel(value, fallback, maxLen = 64) {
    if (typeof value !== "string") return fallback;
    const cleaned = sanitizeBound(value, maxLen);
    return cleaned.length > 0 ? cleaned : fallback;
  }

  function validateCanvasAssetAndNetwork(formattedAmount, asset, network) {
    const currencyIsCrypto =
      formattedAmount !== null && isPaymosCryptoAsset(formattedAmount.currency);
    if (currencyIsCrypto && asset !== null && asset !== formattedAmount.currency) {
      throw new PaymosConfigurationError(
        `Mismatched crypto currency (${formattedAmount.currency}) and settlement asset (${asset}).`,
      );
    }
    const effectiveAsset = asset || (currencyIsCrypto ? formattedAmount.currency : null);
    if (effectiveAsset && network && !isAssetSupportedOnNetwork(effectiveAsset, network)) {
      throw new PaymosConfigurationError(
        `Asset ${effectiveAsset} is not supported on deposit network ${network}.`,
      );
    }
  }

  /**
   * Renders a validated Paymos Hosted Checkout QR code directly onto a p5.js canvas.
   * Enforces ISO/IEC 18004 §6.3.7 minimum quiet zone (`>= 4` modules) and clamps corner radius
   * so rounded corners never clip QR finder patterns.
   */
  function renderPaymosQr(p, checkoutUrlOrPayload, x, y, size = 120, options) {
    assertP5Canvas(p);
    const opts = toOptionsObject(options);
    assertNoCanvasCredentials(opts);
    const theme = resolveTheme(opts.theme);

    let payload;
    if (typeof checkoutUrlOrPayload === "string") {
      payload = createPaymosQrPayload(checkoutUrlOrPayload);
    } else if (
      checkoutUrlOrPayload &&
      typeof checkoutUrlOrPayload === "object" &&
      VERIFIED_QR_PAYLOADS.has(checkoutUrlOrPayload)
    ) {
      payload = checkoutUrlOrPayload;
    } else if (
      checkoutUrlOrPayload &&
      typeof checkoutUrlOrPayload === "object" &&
      typeof checkoutUrlOrPayload.url === "string"
    ) {
      payload = createPaymosQrPayload(checkoutUrlOrPayload.url);
    } else {
      throw new PaymosConfigurationError(
        "renderPaymosQr requires a valid Paymos hosted checkout URL or QR payload.",
      );
    }

    let quiet = payload.quietZone || 4;
    if (opts.quietZone !== undefined) {
      if (!Number.isInteger(opts.quietZone) || opts.quietZone < 4) {
        throw new PaymosConfigurationError(
          "QR quietZone must be an integer >= 4 modules (ISO/IEC 18004 §6.3.7).",
        );
      }
      quiet = opts.quietZone;
    }

    const drawX = Number.isFinite(x) ? x : 0;
    const drawY = Number.isFinite(y) ? y : 0;
    const drawSize = Number.isFinite(size) && size >= 40 ? size : 120;
    const bg = typeof opts.background === "string" ? opts.background : theme.qrBackground;
    const fg = typeof opts.foreground === "string" ? opts.foreground : theme.qrForeground;

    const count = payload.size;
    const totalCells = count + quiet * 2;
    const cell = drawSize / totalCells;
    const rawRadius = Number.isFinite(opts.radius) ? opts.radius : 8;
    const radius = Math.min(Math.max(0, rawRadius), Math.floor(quiet * cell));

    safeP5Call(p, "push");
    resetP5DrawModes(p);
    safeP5Call(p, "noStroke");
    p.fill(bg);
    p.rect(drawX, drawY, drawSize, drawSize, radius);

    p.fill(fg);
    for (let r = 0; r < count; r += 1) {
      const row = payload.modules[r];
      for (let c = 0; c < count; c += 1) {
        if (row[c] === 1) {
          p.rect(drawX + (c + quiet) * cell, drawY + (r + quiet) * cell, cell + 0.15, cell + 0.15);
        }
      }
    }
    safeP5Call(p, "pop");

    return {
      x: drawX,
      y: drawY,
      size: drawSize,
      quietZone: quiet,
      radius,
      url: payload.url,
      invoiceId: payload.invoiceId,
      version: payload.version,
      modulesCount: count,
    };
  }

  /**
   * Renders a compact Paymos payment status & formatted amount badge directly on a p5.js canvas.
   */
  function renderPaymosCheckoutBadge(p, x, y, options) {
    assertP5Canvas(p);
    const opts = toOptionsObject(options);
    assertNoCanvasCredentials(opts);

    const status = opts.status === undefined ? "awaiting_payment" : opts.status;
    if (!isPaymosInvoiceStatus(status)) {
      throw new PaymosConfigurationError(
        `Unsupported Paymos invoice status. Allowed: ${PAYMOS_INVOICE_STATUSES.join(", ")}.`,
      );
    }
    const statusMeta = INVOICE_STATUS_META[status];
    const theme = resolveTheme(opts.theme);
    const tone = theme.tones[statusMeta.tone] || theme.tones.neutral;

    let formattedAmount = null;
    if (opts.amount !== undefined && opts.currency !== undefined) {
      formattedAmount = formatCanonicalAmount(opts.amount, opts.currency);
    }

    let networkMeta = null;
    if (opts.network !== undefined && opts.network !== null && opts.network !== "") {
      const normNet = normalizeDepositNetwork(opts.network);
      networkMeta = NETWORK_METADATA[normNet];
    }

    validateCanvasAssetAndNetwork(formattedAmount, null, networkMeta ? networkMeta.code : null);

    const drawX = Number.isFinite(x) ? x : 0;
    const drawY = Number.isFinite(y) ? y : 0;
    const width = Number.isFinite(opts.width) && opts.width >= 140 ? opts.width : 240;
    const height = Number.isFinite(opts.height) && opts.height >= 36 ? opts.height : networkMeta ? 58 : 42;
    const radius = Number.isFinite(opts.radius) ? opts.radius : 12;

    const primaryText = formattedAmount
      ? `${formattedAmount.display} · ${statusMeta.label}`
      : `Paymos · ${statusMeta.label}`;

    safeP5Call(p, "push");
    resetP5DrawModes(p);
    safeP5Call(p, "stroke", theme.border);
    safeP5Call(p, "strokeWeight", 1);
    p.fill(theme.surface);
    p.rect(drawX, drawY, width, height, radius);

    // Status indicator dot
    safeP5Call(p, "noStroke");
    p.fill(tone.dot);
    if (typeof p.circle === "function") {
      p.circle(drawX + 18, drawY + 21, 9);
    } else {
      p.rect(drawX + 14, drawY + 17, 8, 8, 4);
    }

    // Primary status + amount label
    safeP5Call(p, "textAlign", p.LEFT !== undefined ? p.LEFT : "left", p.CENTER !== undefined ? p.CENTER : "center");
    safeP5Call(p, "textSize", 13);
    p.fill(theme.textPrimary);
    p.text(primaryText, drawX + 30, drawY + 21);

    // Optional canonical network label (annotating deposit-only for NEAR/SUI)
    if (networkMeta) {
      safeP5Call(p, "textSize", 11);
      p.fill(theme.textSecondary);
      p.text(networkMeta.label, drawX + 30, drawY + 42);
    }
    safeP5Call(p, "pop");

    return {
      x: drawX,
      y: drawY,
      width,
      height,
      status,
      statusLabel: statusMeta.label,
      terminal: statusMeta.terminal,
      formattedAmount,
      network: networkMeta ? networkMeta.code : null,
      networkLabel: networkMeta ? networkMeta.label : null,
      withdrawalsSupported: networkMeta ? networkMeta.withdrawalsSupported : null,
    };
  }

  /**
   * Interactive Paymos Hosted Checkout Card for p5.js canvases (global mode & instance mode).
   * Displays formatted fiat/crypto amounts, canonical status pill, optional asset/network strip,
   * scannable Hosted Checkout QR code, and hit-tested CTA button opening only allowlisted Paymos URLs.
   */
  class PaymosCheckoutCard {
    constructor(options, defaultP5 = null) {
      if (!options || typeof options !== "object") {
        throw new PaymosConfigurationError("PaymosCheckoutCard requires an options object.");
      }
      assertNoCanvasCredentials(options);

      this._defaultP5 = defaultP5;
      this.showQr = options.showQr !== false;
      this.showButton = options.showButton !== false;
      const minWidth = this.showQr ? 320 : 260;
      this.x = Number.isFinite(options.x) ? options.x : 0;
      this.y = Number.isFinite(options.y) ? options.y : 0;
      this.width = Number.isFinite(options.width)
        ? Math.max(minWidth, options.width)
        : Math.max(380, minWidth);
      this.height = Number.isFinite(options.height) && options.height >= 180 ? options.height : 220;
      this.theme = resolveTheme(options.theme);
      this.title = sanitizeCanvasLabel(options.title, "Paymos Hosted Checkout", 48);
      this.buttonLabel = sanitizeCanvasLabel(options.buttonLabel, "Pay with Paymos", 32);

      // Resolve and strictly validate Hosted Checkout URL
      let resolvedUrl;
      if (options.checkoutUrl !== undefined) {
        const diag = validateCheckoutUrlSpec(options.checkoutUrl);
        if (!diag.valid) {
          throw new PaymosConfigurationError(diag.message);
        }
        resolvedUrl = diag.href;
        this.invoiceId = diag.invoiceId;
      } else if (options.invoiceId !== undefined) {
        resolvedUrl = buildHostedCheckoutUrl(options.invoiceId, { short: options.shortUrl === true });
        this.invoiceId = options.invoiceId.trim();
      } else {
        throw new PaymosConfigurationError(
          "PaymosCheckoutCard requires either a valid 'checkoutUrl' or 'invoiceId'.",
        );
      }
      this.checkoutUrl = resolvedUrl;
      this._qrPayload = createPaymosQrPayload(this.checkoutUrl);

      // Validate and format canonical amount
      this.formattedAmount = formatCanonicalAmount(options.amount, options.currency);

      // Validate canonical status
      this.status = "awaiting_payment";
      this.setStatus(options.status === undefined ? "awaiting_payment" : options.status);

      // Optional canonical settlement asset & deposit network
      this.asset = null;
      this.network = null;
      this.networkMeta = null;

      if (options.asset !== undefined && options.asset !== null && options.asset !== "") {
        if (typeof options.asset !== "string") {
          throw new PaymosConfigurationError("Settlement asset must be a canonical Paymos crypto code.");
        }
        const upperAsset = options.asset.trim().toUpperCase();
        if (!CRYPTO_ASSET_SET.has(upperAsset)) {
          throw new PaymosConfigurationError(
            `Unsupported Paymos settlement asset. Allowed: ${PAYMOS_CRYPTO_ASSETS.join(", ")}.`,
          );
        }
        this.asset = upperAsset;
      }

      if (options.network !== undefined && options.network !== null && options.network !== "") {
        const normNet = normalizeDepositNetwork(options.network);
        this.network = normNet;
        this.networkMeta = NETWORK_METADATA[normNet];
      }

      validateCanvasAssetAndNetwork(this.formattedAmount, this.asset, this.network);
    }

    setStatus(nextStatus) {
      if (!isPaymosInvoiceStatus(nextStatus)) {
        throw new PaymosConfigurationError(
          `Unsupported Paymos invoice status. Allowed: ${PAYMOS_INVOICE_STATUSES.join(", ")}.`,
        );
      }
      this.status = nextStatus;
      return this;
    }

    setAmount(amount, currency) {
      const nextFormatted = formatCanonicalAmount(amount, currency);
      validateCanvasAssetAndNetwork(nextFormatted, this.asset, this.network);
      this.formattedAmount = nextFormatted;
      return this;
    }

    getCheckoutUrl() {
      return this.checkoutUrl;
    }

    getQrPayload() {
      return this._qrPayload;
    }

    getButtonBounds() {
      const pad = 20;
      const qrBoxSize = this.showQr ? Math.min(124, this.height - 64) : 0;
      const btnHeight = 38;
      const btnX = this.x + pad;
      let btnWidth;
      if (this.showQr) {
        const qrX = this.x + this.width - pad - qrBoxSize;
        btnWidth = Math.max(0, qrX - pad - btnX);
      } else {
        btnWidth = Math.max(120, this.width - pad * 2);
      }
      return {
        x: btnX,
        y: this.y + this.height - pad - btnHeight,
        width: btnWidth,
        height: btnHeight,
      };
    }

    hitTest(px, py) {
      if (!this.showButton) return false;
      const tx = px === undefined && this._defaultP5 ? this._defaultP5.mouseX : px;
      const ty = py === undefined && this._defaultP5 ? this._defaultP5.mouseY : py;
      if (!Number.isFinite(tx) || !Number.isFinite(ty)) return false;
      const b = this.getButtonBounds();
      return tx >= b.x && tx <= b.x + b.width && ty >= b.y && ty <= b.y + b.height;
    }

    handleClick(px, py, targetWindow) {
      if (!this.hitTest(px, py)) {
        return { hit: false, opened: false, url: this.checkoutUrl, invoiceId: this.invoiceId };
      }
      const res = openPaymosCheckout(this.checkoutUrl, targetWindow);
      return { hit: true, opened: res.opened, url: res.url, invoiceId: res.invoiceId };
    }

    draw(pInstance) {
      const p = pInstance || this._defaultP5;
      assertP5Canvas(p);
      const theme = this.theme;
      const statusMeta = INVOICE_STATUS_META[this.status];
      const tone = theme.tones[statusMeta.tone] || theme.tones.neutral;
      const pad = 20;
      const qrBoxSize = this.showQr ? Math.min(124, this.height - 64) : 0;
      const leftX = this.x + pad;

      safeP5Call(p, "push");
      resetP5DrawModes(p);

      // Outer card surface
      safeP5Call(p, "stroke", theme.border);
      safeP5Call(p, "strokeWeight", 1.25);
      p.fill(theme.surface);
      p.rect(this.x, this.y, this.width, this.height, 16);

      // Brand accent dot + title
      safeP5Call(p, "noStroke");
      p.fill(theme.accent);
      if (typeof p.circle === "function") {
        p.circle(leftX + 5, this.y + pad + 8, 10);
      } else {
        p.rect(leftX, this.y + pad + 3, 10, 10, 5);
      }

      const leftAlign = p.LEFT !== undefined ? p.LEFT : "left";
      const centerAlign = p.CENTER !== undefined ? p.CENTER : "center";
      safeP5Call(p, "textAlign", leftAlign, centerAlign);
      safeP5Call(p, "textSize", 12);
      p.fill(theme.textSecondary);
      p.text(this.title, leftX + 16, this.y + pad + 8);

      // Status pill
      const pillY = this.y + pad + 26;
      const pillW = Math.min(168, Math.max(96, statusMeta.label.length * 7.5 + 28));
      p.fill(tone.bg);
      p.rect(leftX, pillY, pillW, 24, 12);
      p.fill(tone.dot);
      if (typeof p.circle === "function") {
        p.circle(leftX + 12, pillY + 12, 6);
      } else {
        p.rect(leftX + 9, pillY + 9, 6, 6, 3);
      }
      safeP5Call(p, "textSize", 11);
      p.fill(tone.fg);
      p.text(statusMeta.label, leftX + 22, pillY + 12);

      // Canonical formatted amount
      safeP5Call(p, "textSize", 26);
      p.fill(theme.textPrimary);
      p.text(this.formattedAmount.display, leftX, this.y + pad + 78);

      // Settlement asset / network subtitle
      const metaParts = [];
      if (this.asset) {
        const info = CRYPTO_ASSET_INFO[this.asset];
        metaParts.push(
          info.category === "gold_backed" ? `${this.asset} (Gold-backed)` : this.asset,
        );
      }
      if (this.networkMeta) {
        metaParts.push(this.networkMeta.label);
      }
      const subtitle = metaParts.length > 0 ? metaParts.join(" · ") : `Invoice ${this.invoiceId}`;
      safeP5Call(p, "textSize", 11);
      p.fill(theme.textSecondary);
      p.text(subtitle, leftX, this.y + pad + 106);

      // Interactive Hosted Checkout CTA button
      if (this.showButton) {
        const btn = this.getButtonBounds();
        const hovered =
          Number.isFinite(p.mouseX) && Number.isFinite(p.mouseY)
            ? this.hitTest(p.mouseX, p.mouseY)
            : false;
        p.fill(hovered ? theme.accentHover : theme.accent);
        p.rect(btn.x, btn.y, btn.width, btn.height, 10);
        safeP5Call(p, "textAlign", centerAlign, centerAlign);
        safeP5Call(p, "textSize", 13);
        p.fill(theme.accentText);
        p.text(this.buttonLabel, btn.x + btn.width / 2, btn.y + btn.height / 2);
      }

      // Scannable Hosted Checkout QR code panel
      if (this.showQr) {
        const qrX = this.x + this.width - pad - qrBoxSize;
        const qrY = this.y + Math.round((this.height - qrBoxSize) / 2);
        renderPaymosQr(p, this._qrPayload, qrX, qrY, qrBoxSize, { theme });
      }

      safeP5Call(p, "pop");

      return {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
        invoiceId: this.invoiceId,
        checkoutUrl: this.checkoutUrl,
        status: this.status,
        formattedAmount: this.formattedAmount,
        buttonBounds: this.showButton ? this.getButtonBounds() : null,
      };
    }

    render(pInstance) {
      return this.draw(pInstance);
    }

    toJSON() {
      return {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
        invoiceId: this.invoiceId,
        checkoutUrl: this.checkoutUrl,
        status: this.status,
        statusLabel: INVOICE_STATUS_META[this.status].label,
        amount: this.formattedAmount.amount,
        currency: this.formattedAmount.currency,
        displayAmount: this.formattedAmount.display,
        asset: this.asset,
        network: this.network,
        withdrawalsSupported: this.networkMeta ? this.networkMeta.withdrawalsSupported : null,
        theme: this.theme.name,
      };
    }
  }

  // ── Grouped PaymosCrypto Namespace ──

  const PaymosCrypto = Object.freeze({
    PAYMOS_API_ORIGIN,
    ALLOWED_API_ORIGINS,
    PAYMOS_AUTH_SCHEME,
    PAYMOS_TIMESTAMP_HEADER,
    PAYMOS_WEBHOOK_SIGNATURE_HEADER,
    PROBLEM_JSON_HEADERS,
    isBrowserRuntime,
    isLiveApiKey,
    isLiveApiSecret,
    assertBrowserSecretHygiene,
    encodeUtf8PureJs,
    decodeUtf8StrictPureJs,
    decodeUtf8Strict,
    sha256BytesPureJs,
    hmacSha256BytesPureJs,
    sha256Hex,
    hmacSha256Bytes,
    timingSafeEqualBytes,
    timingSafeEqual,
    computeBodyHash,
    buildCanonicalQuery,
    normalizeRawQueryString,
    validateRequestPath,
    encodePathSegment,
    rfc3986Encode,
    isAllowedApiOrigin,
    normalizeApiBaseUrl,
    signPaymosRequest,
    buildCancelInvoiceRequest,
    buildSignedCancelInvoiceRequest,
    buildCreateInvoiceRequest,
    parseWebhookSignatureHeader,
    signWebhookPayload,
    signWebhook,
    verifyWebhookSignature,
    verifyAndInspectWebhook,
    isAllowedProblemTypeUri,
    parseProblemDetails,
    createProblemDetails,
    redactSecrets,
    maskKeyId,
    safeJsonParse,
    PaymosError,
    PaymosConfigurationError,
    PaymosApiError,
  });

  // ── p5.js 1.x & 2.x Addon Registration (Global Mode & Instance Mode) ──

  /**
   * Official p5.js 2.x addon function (`p5.registerAddon(paymosP5Addon)`),
   * also used directly for p5.js 1.x (`p5.prototype`) via `registerPaymosAddon(p5)`.
   * Uses `function()` methods (never arrow functions) so `this` binds to each p5 instance.
   */
  function paymosP5Addon(p5Ctor, fn) {
    if (!fn || typeof fn !== "object") return;

    if (p5Ctor && (typeof p5Ctor === "function" || typeof p5Ctor === "object")) {
      p5Ctor.PaymosCheckoutCard = PaymosCheckoutCard;
      p5Ctor.PaymosCrypto = PaymosCrypto;
      p5Ctor.Paymos = PaymosP5;
    }

    fn.paymosCheckoutBadge = function paymosCheckoutBadge(x, y, options) {
      return renderPaymosCheckoutBadge(this, x, y, options);
    };

    fn.createPaymosCheckoutCard = function createPaymosCheckoutCard(options) {
      return new PaymosCheckoutCard(options, this);
    };

    fn.paymosDrawQr = function paymosDrawQr(checkoutUrl, x, y, size, options) {
      return renderPaymosQr(this, checkoutUrl, x, y, size, options);
    };

    fn.paymosFormatAmount = function paymosFormatAmount(amount, currency) {
      return formatCanonicalAmount(amount, currency);
    };

    fn.paymosNetworkLabel = function paymosNetworkLabel(networkCode) {
      const norm = normalizeDepositNetwork(networkCode);
      return NETWORK_METADATA[norm].label;
    };

    fn.paymosNetworkMeta = function paymosNetworkMeta(networkCode) {
      const norm = normalizeDepositNetwork(networkCode);
      return NETWORK_METADATA[norm];
    };

    fn.paymosOpenCheckout = function paymosOpenCheckout(checkoutUrl, targetWindow) {
      return openPaymosCheckout(checkoutUrl, targetWindow);
    };
  }

  /**
   * Registers `p5.paymos` onto a p5.js constructor (`p5.registerAddon` on p5.js 2.x;
   * `p5.prototype` on p5.js 1.x). Safe to call in both ESM and browser global setups.
   */
  function registerPaymosAddon(p5Ctor) {
    if (!p5Ctor) return false;
    if (typeof p5Ctor.registerAddon === "function") {
      p5Ctor.registerAddon(paymosP5Addon);
      return true;
    }
    if (p5Ctor.prototype && typeof p5Ctor.prototype === "object") {
      paymosP5Addon(p5Ctor, p5Ctor.prototype, {});
      return true;
    }
    return false;
  }

  const PaymosP5 = Object.freeze({
    // Library metadata & constants
    LIBRARY_VERSION,
    LIBRARY_NAME,
    PAYMOS_USER_AGENT,
    PAYMOS_API_ORIGIN,
    ALLOWED_API_ORIGINS,
    PAYMOS_CHECKOUT_ORIGIN,
    PAYMOS_SHORT_CHECKOUT_ORIGIN,
    PAYMOS_PROBLEM_TYPE_BASE,
    PAYMOS_AUTH_SCHEME,
    PAYMOS_TIMESTAMP_HEADER,
    PAYMOS_WEBHOOK_SIGNATURE_HEADER,
    PAYMOS_STABLECOINS,
    PAYMOS_GOLD_BACKED_ASSETS,
    PAYMOS_CRYPTO_ASSETS,
    CRYPTO_INVOICE_DECIMALS,
    CRYPTO_ASSET_INFO,
    PAYMOS_DEPOSIT_NETWORKS,
    PAYMOS_WITHDRAWAL_NETWORKS,
    PAYMOS_DEPOSIT_ONLY_NETWORKS,
    NETWORK_METADATA,
    FIAT_MINOR_UNITS,
    PAYMOS_FIAT_CURRENCIES,
    PAYMOS_CURRENCIES,
    PAYMOS_INVOICE_STATUSES,
    PAYMOS_TERMINAL_INVOICE_STATUSES,
    INVOICE_STATUS_META,
    PAYMOS_INVOICE_WEBHOOK_EVENTS,
    PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS,
    PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS,
    PAYMOS_WEBHOOK_EVENTS,
    PAYMOS_HTTP_ERROR_CATEGORIES,
    PAYMOS_FEES,
    PAYMOS_ID_PREFIXES,
    PROBLEM_JSON_HEADERS,
    PROBLEM_CODE_RE,
    PAYMOS_THEMES,
    DEFAULT_MAX_JSON_DEPTH,
    MAX_PROBLEM_BODY_BYTES,
    MAX_PROBLEM_ERRORS,
    MIN_EXPLICIT_SECRET_LENGTH,
    DEFAULT_WEBHOOK_TOLERANCE_SECONDS,
    MIN_WEBHOOK_TOLERANCE_SECONDS,
    MAX_WEBHOOK_TOLERANCE_SECONDS,
    DEFAULT_WEBHOOK_MAX_BODY_BYTES,
    MAX_WEBHOOK_HEADER_LENGTH,
    MAX_WEBHOOK_SIGNATURES,
    MAX_ROTATION_SECRETS,
    MAX_UNIX_TIMESTAMP,

    // Catalog helpers & formatters
    isPaymosStablecoin,
    isPaymosGoldBackedAsset,
    isPaymosCryptoAsset,
    isPaymosFiatCurrency,
    isPaymosSupportedCurrency,
    isPaymosDepositNetwork,
    isPaymosWithdrawalNetwork,
    isPaymosDepositOnlyNetwork,
    isPaymosInvoiceStatus,
    isPaymosWebhookEvent,
    getHttpErrorCategory,
    getInvoiceStatusMeta,
    getNetworkMetadata,
    getFiatMinorUnits,
    getCryptoInvoiceDecimals,
    getCurrencyMaxDecimals,
    getSupportedNetworksForAsset,
    isAssetSupportedOnNetwork,
    normalizeDepositNetwork,
    validateAmountForCurrency,
    formatCanonicalAmount,
    buildHostedCheckoutUrl,

    // Browser security hygiene & Hosted Checkout URL allowlist
    isBrowserRuntime,
    isLiveApiKey,
    isLiveApiSecret,
    assertBrowserSecretHygiene,
    assertNoCanvasCredentials,
    parseHttpsUrlStrictPureJs,
    parsePaymosCheckoutUrl,
    isSafePaymosCheckoutUrl,
    validateCheckoutUrlSpec,
    openPaymosCheckout,

    // Pure-JS QR & p5.js canvas components / addon
    encodePaymosQrMatrix,
    createPaymosQrPayload,
    renderPaymosQr,
    renderPaymosCheckoutBadge,
    PaymosCheckoutCard,
    paymosP5Addon,
    registerPaymosAddon,

    // PaymosCrypto namespace + direct crypto / wire / webhook / ProblemDetails exports
    PaymosCrypto,
    isWellFormedUtf8String,
    utf8ByteLength,
    toAsciiLowerCase,
    isStringOrBytes,
    encodeUtf8PureJs,
    decodeUtf8StrictPureJs,
    decodeUtf8Strict,
    toBytes,
    concatBytes,
    bytesToHex,
    hexToBytes,
    bytesToBase64,
    sha256BytesPureJs,
    hmacSha256BytesPureJs,
    timingSafeEqualBytes,
    timingSafeEqual,
    sha256Hex,
    hmacSha256Bytes,
    scrubControlChars,
    redactSecrets,
    maskKeyId,
    UnsafeJsonKeyError,
    JsonNestingDepthError,
    assertSafeJsonNestingDepth,
    safeJsonParse,
    hasUnsafeOwnKeys,
    rfc3986Encode,
    validateRequestPath,
    encodePathSegment,
    buildCanonicalQuery,
    normalizeRawQueryString,
    isAllowedApiOrigin,
    normalizeApiBaseUrl,
    computeBodyHash,
    signPaymosRequest,
    buildCancelInvoiceRequest,
    buildSignedCancelInvoiceRequest,
    buildCreateInvoiceRequest,
    parseWebhookSignatureHeader,
    signWebhookPayload,
    signWebhook,
    verifyWebhookSignature,
    verifyAndInspectWebhook,
    isAllowedProblemTypeUri,
    parseProblemDetails,
    createProblemDetails,
    PaymosError,
    PaymosConfigurationError,
    PaymosApiError,
  });

  return PaymosP5;
});
