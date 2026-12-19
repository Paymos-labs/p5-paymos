/**
 * TypeScript definitions for `p5.paymos` (`Paymos-labs/p5-paymos` v1.0.0).
 * Compatible with ESM (`src/p5.paymos.mjs`), UMD (`dist/p5.paymos.js`),
 * p5.js 1.x (`p5.prototype`), and p5.js 2.x (`p5.registerAddon`).
 */

export type PaymosStablecoin = "USDT" | "USDC" | "USD1" | "DAI";
export type PaymosGoldBackedAsset = "XAUT";
export type PaymosCryptoAsset = PaymosStablecoin | PaymosGoldBackedAsset;

export type PaymosDepositNetwork =
  | "TRC20"
  | "ERC20"
  | "BEP20"
  | "POLYGON"
  | "ARBITRUM"
  | "OPTIMISM"
  | "BASE"
  | "TON"
  | "AVAX"
  | "SOL"
  | "NEAR"
  | "SUI"
  | "PLASMA";

export type PaymosWithdrawalNetwork = Exclude<PaymosDepositNetwork, "NEAR" | "SUI">;
export type PaymosDepositOnlyNetwork = "NEAR" | "SUI";

export type PaymosFiatCurrency =
  | "USD" | "EUR" | "GBP" | "CHF" | "CAD" | "AUD" | "NZD" | "JPY" | "PLN"
  | "CZK" | "DKK" | "SEK" | "NOK" | "HUF" | "RUB" | "UAH" | "GEL" | "CNY"
  | "HKD" | "KRW" | "INR" | "IDR" | "MYR" | "PHP" | "THB" | "VND" | "PKR"
  | "SGD" | "BRL" | "MXN" | "ARS" | "CLP" | "TRY" | "AED" | "ILS" | "NGN"
  | "ZAR" | "BDT" | "BHD" | "BMD" | "KWD" | "LKR" | "MMK" | "SAR" | "TWD";

export type PaymosCurrency = PaymosFiatCurrency | PaymosCryptoAsset;

export type PaymosInvoiceStatus =
  | "awaiting_client"
  | "awaiting_payment"
  | "confirming"
  | "underpaid_waiting"
  | "paid"
  | "paid_over"
  | "underpaid"
  | "expired"
  | "cancelled";

export type PaymosWebhookEventType =
  | "invoice.awaiting_payment"
  | "invoice.confirming"
  | "invoice.underpaid_waiting"
  | "invoice.paid"
  | "invoice.paid_over"
  | "invoice.underpaid"
  | "invoice.expired"
  | "invoice.cancelled"
  | "invoice.paid_late"
  | "withdrawal.created"
  | "withdrawal.processing"
  | "withdrawal.completed"
  | "withdrawal.failed"
  | "withdrawal.cancelled"
  | "withdrawal.completion_rewound"
  | "payment_channel.deposit.confirming"
  | "payment_channel.deposit.reorged"
  | "payment_channel.deposit.confirmed";

export type PaymosCryptoBackend = "auto" | "webcrypto" | "purejs";
export type PaymosThemeName = "dark" | "cream";

export interface PaymosCryptoAssetInfo {
  readonly code: PaymosCryptoAsset;
  readonly name: string;
  readonly category: "stablecoin" | "gold_backed";
  readonly invoiceDecimals: 2 | 6;
}

export interface PaymosNetworkMetadata {
  readonly code: PaymosDepositNetwork;
  readonly label: string;
  readonly withdrawalsSupported: boolean;
  readonly assets: readonly PaymosCryptoAsset[];
}

export interface PaymosInvoiceStatusMeta {
  readonly status: PaymosInvoiceStatus;
  readonly label: string;
  readonly tone: "neutral" | "pending" | "info" | "warning" | "success" | "muted" | "danger";
  readonly terminal: boolean;
}

export interface FormattedPaymosAmount {
  amount: string;
  currency: PaymosCurrency;
  decimals: 0 | 2 | 3 | 6;
  display: string;
  isFiat: boolean;
  isStablecoin: boolean;
  isGoldBacked: boolean;
}

export interface AmountValidationResult {
  valid: boolean;
  reason?: string;
  normalized?: string;
  currency?: PaymosCurrency;
  decimals?: 0 | 2 | 3 | 6;
}

export interface ParsedHttpsUrl {
  scheme: "https";
  rawAuthority: string;
  hostname: string;
  rawPathname: string;
  pathname: string;
  search: string;
  hash: string;
  href: string;
}

export interface ParsedPaymosCheckoutUrl {
  readonly origin: "https://checkout.paymos.io" | "https://pay.paymos.io";
  readonly hostname: "checkout.paymos.io" | "pay.paymos.io";
  readonly invoiceId: string;
  readonly href: string;
}

export interface CheckoutUrlDiagnostic {
  valid: boolean;
  reason: string;
  message: string;
  origin?: string;
  hostname?: string;
  invoiceId?: string;
  href?: string;
}

export interface PaymosQrMatrix {
  readonly version: number;
  readonly eccLevel: "M";
  readonly mask: number;
  readonly size: number;
  readonly quietZone: number;
  readonly modules: readonly (readonly number[])[];
}

export interface PaymosQrPayload extends PaymosQrMatrix {
  readonly url: string;
  readonly hostname: string;
  readonly invoiceId: string;
}

export interface PaymosP5CanvasLike {
  rect(x: number, y: number, w: number, h: number, r?: number): unknown;
  fill(...args: unknown[]): unknown;
  text(str: string, x: number, y: number): unknown;
  push?(): unknown;
  pop?(): unknown;
  stroke?(...args: unknown[]): unknown;
  strokeWeight?(w: number): unknown;
  noStroke?(): unknown;
  circle?(x: number, y: number, d: number): unknown;
  rectMode?(mode: unknown): unknown;
  ellipseMode?(mode: unknown): unknown;
  textStyle?(style: unknown): unknown;
  textSize?(size: number): unknown;
  textAlign?(horiz: unknown, vert?: unknown): unknown;
  mouseX?: number;
  mouseY?: number;
  LEFT?: unknown;
  CENTER?: unknown;
  CORNER?: unknown;
  NORMAL?: unknown;
}

export interface PaymosThemePalette {
  readonly name: string;
  readonly background: string;
  readonly surface: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly accent: string;
  readonly accentHover: string;
  readonly accentText: string;
  readonly qrBackground: string;
  readonly qrForeground: string;
  readonly tones: Readonly<Record<string, { readonly bg: string; readonly fg: string; readonly dot: string }>>;
}

export interface PaymosCheckoutBadgeOptions {
  status?: PaymosInvoiceStatus;
  amount?: string;
  currency?: PaymosCurrency | string;
  network?: PaymosDepositNetwork | string;
  width?: number;
  height?: number;
  radius?: number;
  theme?: PaymosThemeName | PaymosThemePalette;
}

export interface PaymosCheckoutBadgeResult {
  x: number;
  y: number;
  width: number;
  height: number;
  status: PaymosInvoiceStatus;
  statusLabel: string;
  terminal: boolean;
  formattedAmount: FormattedPaymosAmount | null;
  network: PaymosDepositNetwork | null;
  networkLabel: string | null;
  withdrawalsSupported: boolean | null;
}

export interface PaymosQrRenderOptions {
  theme?: PaymosThemeName | PaymosThemePalette;
  /** Quiet zone width in modules (ISO/IEC 18004 §6.3.7 requires integer >= 4). */
  quietZone?: number;
  radius?: number;
  background?: string;
  foreground?: string;
}

export interface PaymosQrRenderResult {
  x: number;
  y: number;
  size: number;
  quietZone: number;
  radius: number;
  url: string;
  invoiceId: string;
  version: number;
  modulesCount: number;
}

export interface PaymosCheckoutCardOptions {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  checkoutUrl?: string;
  invoiceId?: string;
  shortUrl?: boolean;
  amount: string;
  currency: PaymosCurrency | string;
  status?: PaymosInvoiceStatus;
  asset?: PaymosCryptoAsset | string;
  network?: PaymosDepositNetwork | string;
  title?: string;
  buttonLabel?: string;
  showQr?: boolean;
  showButton?: boolean;
  theme?: PaymosThemeName | PaymosThemePalette;
}

export interface PaymosButtonBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PaymosClickResult {
  hit: boolean;
  opened: boolean;
  url: string;
  invoiceId: string;
}

export class PaymosCheckoutCard {
  x: number;
  y: number;
  width: number;
  height: number;
  invoiceId: string;
  checkoutUrl: string;
  status: PaymosInvoiceStatus;
  formattedAmount: FormattedPaymosAmount;
  asset: PaymosCryptoAsset | null;
  network: PaymosDepositNetwork | null;
  networkMeta: PaymosNetworkMetadata | null;
  title: string;
  buttonLabel: string;
  showQr: boolean;
  showButton: boolean;
  theme: PaymosThemePalette;

  constructor(options: PaymosCheckoutCardOptions, defaultP5?: PaymosP5CanvasLike | null);
  setStatus(nextStatus: PaymosInvoiceStatus): this;
  setAmount(amount: string, currency: PaymosCurrency | string): this;
  getCheckoutUrl(): string;
  getQrPayload(): PaymosQrPayload;
  getButtonBounds(): PaymosButtonBounds;
  hitTest(px?: number, py?: number): boolean;
  handleClick(px?: number, py?: number, targetWindow?: { open?: Function } | null): PaymosClickResult;
  draw(pInstance?: PaymosP5CanvasLike): {
    x: number;
    y: number;
    width: number;
    height: number;
    invoiceId: string;
    checkoutUrl: string;
    status: PaymosInvoiceStatus;
    formattedAmount: FormattedPaymosAmount;
    buttonBounds: PaymosButtonBounds | null;
  };
  render(pInstance?: PaymosP5CanvasLike): ReturnType<PaymosCheckoutCard["draw"]>;
  toJSON(): Record<string, unknown>;
}

export interface SignPaymosRequestInput {
  apiKey: string;
  apiSecret: string;
  timestamp: string | number;
  method: string;
  path: string;
  query?: string | URLSearchParams | Record<string, string | number | Array<string | number> | null | undefined>;
  body?: string | Uint8Array | null;
  cryptoBackend?: PaymosCryptoBackend;
  browserRuntime?: boolean;
}

export interface SignedPaymosRequest {
  timestamp: string;
  bodyHash: string;
  stringToSign: string;
  signature: string;
  authorization: string;
  headers: {
    Authorization: string;
    "X-Request-Timestamp": string;
  };
}

export interface CancelInvoiceRequestDescriptor {
  method: "POST";
  origin: "https://api.paymos.io";
  path: string;
  query: "";
  url: string;
  body: string;
  headers: {
    "Content-Type": "application/json; charset=utf-8";
  };
}

export interface SignedCancelInvoiceRequest extends CancelInvoiceRequestDescriptor {
  bodyHash: string;
  timestamp: string;
  signature: string;
  authorization: string;
  headers: {
    "Content-Type": "application/json; charset=utf-8";
    Authorization: string;
    "X-Request-Timestamp": string;
    "User-Agent": string;
  };
}

export interface CreateInvoiceLineItem {
  title: string;
  description?: string | null;
  quantity: number;
  unit_amount: string;
}

export interface CreateInvoicePayload {
  project_id: string;
  amount: string;
  currency: PaymosCurrency | string;
  external_order_id: string;
  network?: PaymosDepositNetwork | string | null;
  customer_fee_percent?: number | null;
  client_id?: string | null;
  products?: CreateInvoiceLineItem[] | null;
}

export interface CreateInvoiceRequestDescriptor {
  method: "POST";
  origin: "https://api.paymos.io";
  path: "/v1/invoices";
  query: "";
  url: "https://api.paymos.io/v1/invoices";
  body: string;
  headers: { "Content-Type": "application/json; charset=utf-8" };
}

export interface VerifyWebhookInput {
  secret: string | string[];
  previousSecret?: string | null;
  signatureHeader?: string;
  headers?: Headers | Record<string, string | string[] | undefined>;
  /** Must be `"X-Webhook-Signature"` (case-insensitive) when provided. */
  headerName?: string;
  rawBody: string | Uint8Array;
  nowSeconds?: number;
  toleranceSeconds?: number;
  maxBodyBytes?: number;
  cryptoBackend?: PaymosCryptoBackend;
}

export interface WebhookVerificationResult {
  valid: boolean;
  reason?: string;
  message?: string;
  timestamp?: number;
  matchedIndex?: number;
  matchedSecretIndex?: number;
  matchedSecret?: "primary" | "previous" | null;
  matchedSignature?: string | null;
  signatureCount?: number;
  evaluatedPairs?: number;
  skewSeconds?: number;
}

export interface WebhookInspectionResult {
  ok: boolean;
  stage?: "signature" | "payload";
  reason?: string;
  message?: string;
  verification?: WebhookVerificationResult;
  eventId?: string;
  eventType?: string;
  knownEventType?: boolean;
  version?: number;
  occurredAt?: number;
  data?: Record<string, unknown>;
}

export interface ProblemDetailsErrorItem {
  code?: string;
  field?: string | null;
  message?: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  code?: string;
  instance?: string;
  field?: string | null;
  errors?: ProblemDetailsErrorItem[];
  trace_id?: string;
  category?: string;
}

export class PaymosError extends Error {
  constructor(message: string, secrets?: string[]);
  toJSON(): { name: string; message: string };
}

export class PaymosConfigurationError extends PaymosError {}

export class PaymosApiError extends PaymosError {
  status: number;
  code: string;
  problem: ProblemDetails | null;
  constructor(status: number, rawBody?: string, options?: { secrets?: string[] });
  toJSON(): { name: string; status: number; code: string; message: string };
}

export class UnsafeJsonKeyError extends Error {
  forbiddenKey: string;
  constructor(key: string);
}

export class JsonNestingDepthError extends Error {
  maxDepth: number;
  constructor(maxDepth: number);
}

export const LIBRARY_VERSION: string;
export const LIBRARY_NAME: string;
export const PAYMOS_USER_AGENT: string;
export const PAYMOS_API_ORIGIN: "https://api.paymos.io";
export const ALLOWED_API_ORIGINS: readonly ["https://api.paymos.io"];
export const PAYMOS_CHECKOUT_ORIGIN: "https://checkout.paymos.io";
export const PAYMOS_SHORT_CHECKOUT_ORIGIN: "https://pay.paymos.io";
export const PAYMOS_PROBLEM_TYPE_BASE: "https://paymos.io/docs/errors/codes#";
export const PAYMOS_AUTH_SCHEME: "HMAC-SHA256";
export const PAYMOS_TIMESTAMP_HEADER: "X-Request-Timestamp";
export const PAYMOS_WEBHOOK_SIGNATURE_HEADER: "X-Webhook-Signature";
export const PAYMOS_STABLECOINS: readonly PaymosStablecoin[];
export const PAYMOS_GOLD_BACKED_ASSETS: readonly PaymosGoldBackedAsset[];
export const PAYMOS_CRYPTO_ASSETS: readonly PaymosCryptoAsset[];
export const CRYPTO_INVOICE_DECIMALS: Readonly<Record<PaymosCryptoAsset, 2 | 6>>;
export const CRYPTO_ASSET_INFO: Readonly<Record<PaymosCryptoAsset, PaymosCryptoAssetInfo>>;
export const PAYMOS_DEPOSIT_NETWORKS: readonly PaymosDepositNetwork[];
export const PAYMOS_WITHDRAWAL_NETWORKS: readonly PaymosWithdrawalNetwork[];
export const PAYMOS_DEPOSIT_ONLY_NETWORKS: readonly PaymosDepositOnlyNetwork[];
export const NETWORK_METADATA: Readonly<Record<PaymosDepositNetwork, PaymosNetworkMetadata>>;
export const FIAT_MINOR_UNITS: Readonly<Record<PaymosFiatCurrency, 0 | 2 | 3>>;
export const PAYMOS_FIAT_CURRENCIES: readonly PaymosFiatCurrency[];
export const PAYMOS_CURRENCIES: readonly PaymosCurrency[];
export const PAYMOS_INVOICE_STATUSES: readonly PaymosInvoiceStatus[];
export const PAYMOS_TERMINAL_INVOICE_STATUSES: readonly PaymosInvoiceStatus[];
export const INVOICE_STATUS_META: Readonly<Record<PaymosInvoiceStatus, PaymosInvoiceStatusMeta>>;
export const PAYMOS_INVOICE_WEBHOOK_EVENTS: readonly PaymosWebhookEventType[];
export const PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS: readonly PaymosWebhookEventType[];
export const PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS: readonly PaymosWebhookEventType[];
export const PAYMOS_WEBHOOK_EVENTS: readonly PaymosWebhookEventType[];
export const PAYMOS_HTTP_ERROR_CATEGORIES: Readonly<Record<number, string>>;
export const PAYMOS_FEES: Readonly<{
  incomingStandardPercent: string;
  incomingHighVolumeMinPercent: string;
  withdrawalPaymosCommission: string;
  payerPassThroughMinPercent: number;
  payerPassThroughMaxPercent: number;
}>;
export const PAYMOS_ID_PREFIXES: Readonly<Record<string, string>>;
export const PROBLEM_JSON_HEADERS: Readonly<Record<string, string>>;
export const PROBLEM_CODE_RE: RegExp;
export const PAYMOS_THEMES: Readonly<{ dark: PaymosThemePalette; cream: PaymosThemePalette }>;
export const DEFAULT_MAX_JSON_DEPTH: number;
export const MAX_PROBLEM_BODY_BYTES: number;
export const MAX_PROBLEM_ERRORS: number;
export const MIN_EXPLICIT_SECRET_LENGTH: number;
export const DEFAULT_WEBHOOK_TOLERANCE_SECONDS: number;
export const MIN_WEBHOOK_TOLERANCE_SECONDS: number;
export const MAX_WEBHOOK_TOLERANCE_SECONDS: number;
export const DEFAULT_WEBHOOK_MAX_BODY_BYTES: number;
export const MAX_WEBHOOK_HEADER_LENGTH: number;
export const MAX_WEBHOOK_SIGNATURES: number;
export const MAX_ROTATION_SECRETS: number;
export const MAX_UNIX_TIMESTAMP: number;

export function isPaymosStablecoin(value: unknown): value is PaymosStablecoin;
export function isPaymosGoldBackedAsset(value: unknown): value is PaymosGoldBackedAsset;
export function isPaymosCryptoAsset(value: unknown): value is PaymosCryptoAsset;
export function isPaymosFiatCurrency(value: unknown): value is PaymosFiatCurrency;
export function isPaymosSupportedCurrency(value: unknown): value is PaymosCurrency;
export function isPaymosDepositNetwork(value: unknown): value is PaymosDepositNetwork;
export function isPaymosWithdrawalNetwork(value: unknown): value is PaymosWithdrawalNetwork;
export function isPaymosDepositOnlyNetwork(value: unknown): value is PaymosDepositOnlyNetwork;
export function isPaymosInvoiceStatus(value: unknown): value is PaymosInvoiceStatus;
export function isPaymosWebhookEvent(value: unknown): value is PaymosWebhookEventType;
export function getHttpErrorCategory(status: number): string | undefined;
export function getInvoiceStatusMeta(status: string): PaymosInvoiceStatusMeta | null;
export function getNetworkMetadata(network: string): PaymosNetworkMetadata | null;
export function getFiatMinorUnits(code: string): 0 | 2 | 3 | null;
export function getCryptoInvoiceDecimals(code: string): 2 | 6 | null;
export function getCurrencyMaxDecimals(code: string): 0 | 2 | 3 | 6 | null;
export function getSupportedNetworksForAsset(asset: string): PaymosDepositNetwork[];
export function isAssetSupportedOnNetwork(asset: string, network: string): boolean;
export function normalizeDepositNetwork(network: string): PaymosDepositNetwork;
export function validateAmountForCurrency(amount: string, currency: string): AmountValidationResult;
export function formatCanonicalAmount(amount: string, currency: string): FormattedPaymosAmount;
export function buildHostedCheckoutUrl(invoiceId: string, options?: { short?: boolean }): string;

export function isBrowserRuntime(env?: unknown): boolean;
export function isLiveApiKey(apiKey: unknown): boolean;
export function isLiveApiSecret(apiSecret: unknown): boolean;
export function assertBrowserSecretHygiene(
  apiKey: string,
  options?: { apiSecret?: string; browserRuntime?: boolean; env?: unknown },
): void;
export function assertNoCanvasCredentials(config: unknown): void;

export function parseHttpsUrlStrictPureJs(
  rawUrl: string,
  options?: { maxLen?: number; allowCaseInsensitiveSchemeAndHost?: boolean } | null,
): ParsedHttpsUrl | null;
export function parsePaymosCheckoutUrl(rawUrl: string): ParsedPaymosCheckoutUrl | null;
export function isSafePaymosCheckoutUrl(rawUrl: string): boolean;
export function validateCheckoutUrlSpec(rawUrl: string): CheckoutUrlDiagnostic;
export function openPaymosCheckout(
  rawUrl: string,
  targetWindow?: { open?: Function } | null,
): { opened: boolean; url: string; invoiceId: string };

export function encodePaymosQrMatrix(text: string): PaymosQrMatrix;
export function createPaymosQrPayload(checkoutUrl: string): PaymosQrPayload;
export function renderPaymosQr(
  p: PaymosP5CanvasLike,
  checkoutUrlOrPayload: string | PaymosQrPayload,
  x: number,
  y: number,
  size?: number,
  options?: PaymosQrRenderOptions,
): PaymosQrRenderResult;
export function renderPaymosCheckoutBadge(
  p: PaymosP5CanvasLike,
  x: number,
  y: number,
  options?: PaymosCheckoutBadgeOptions,
): PaymosCheckoutBadgeResult;

export function paymosP5Addon(p5Ctor: unknown, fn: Record<string, unknown>, lifecycles?: unknown): void;
export function registerPaymosAddon(p5Ctor: unknown): boolean;

export function isWellFormedUtf8String(value: unknown): boolean;
export function utf8ByteLength(value: string): number;
export function toAsciiLowerCase(input: string): string;
export function isStringOrBytes(input: unknown): input is string | Uint8Array;
export function encodeUtf8PureJs(str: string): Uint8Array;
export function decodeUtf8StrictPureJs(bytes: Uint8Array): string;
export function decodeUtf8Strict(bytes: Uint8Array): string;
export function toBytes(input: string | Uint8Array): Uint8Array;
export function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array;
export function bytesToHex(bytes: Uint8Array): string;
export function hexToBytes(hex: string): Uint8Array | null;
export function bytesToBase64(bytes: Uint8Array): string;
export function sha256BytesPureJs(input: string | Uint8Array): Uint8Array;
export function hmacSha256BytesPureJs(key: string | Uint8Array, data: string | Uint8Array): Uint8Array;
export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean;
export function timingSafeEqual(a: string | Uint8Array, b: string | Uint8Array): boolean;
export function sha256Hex(
  input: string | Uint8Array,
  options?: { cryptoBackend?: PaymosCryptoBackend } | null,
): Promise<string>;
export function hmacSha256Bytes(
  secret: string | Uint8Array,
  data: string | Uint8Array,
  options?: { cryptoBackend?: PaymosCryptoBackend } | null,
): Promise<Uint8Array>;

export function scrubControlChars(input: string): string;
export function redactSecrets(input: string, extraSecrets?: string[]): string;
export function maskKeyId(apiKey: string): string;
export function assertSafeJsonNestingDepth(jsonText: string, maxDepth?: number): void;
export function safeJsonParse(jsonText: string, maxDepth?: number): unknown;
export function hasUnsafeOwnKeys(value: unknown, maxDepth?: number): boolean;
export function isAllowedApiOrigin(rawUrl: string): boolean;
export function normalizeApiBaseUrl(rawUrl?: string | null): "https://api.paymos.io";
export function rfc3986Encode(value: string): string;
export function validateRequestPath(path: string): string;
export function encodePathSegment(value: string, label?: string): string;
export function buildCanonicalQuery(params: unknown): string;
export function normalizeRawQueryString(query?: string | null): string;
export function computeBodyHash(
  body: string | Uint8Array | null | undefined,
  options?: { cryptoBackend?: PaymosCryptoBackend } | null,
): Promise<string>;
export function signPaymosRequest(input: SignPaymosRequestInput): Promise<SignedPaymosRequest>;
export function buildCancelInvoiceRequest(
  invoiceId: string,
  reason: string,
  options?: { baseUrl?: string },
): CancelInvoiceRequestDescriptor;
export function buildSignedCancelInvoiceRequest(input: {
  apiKey: string;
  apiSecret: string;
  timestamp: string | number;
  invoiceId: string;
  reason: string;
  baseUrl?: string;
  cryptoBackend?: PaymosCryptoBackend;
  browserRuntime?: boolean;
}): Promise<SignedCancelInvoiceRequest>;
export function buildCreateInvoiceRequest(
  payload: CreateInvoicePayload,
  options?: { baseUrl?: string },
): CreateInvoiceRequestDescriptor;
export function parseWebhookSignatureHeader(header: string): { timestamp: number; signatures: string[] } | null;
export function signWebhookPayload(
  secret: string,
  timestamp: number,
  rawBody: string | Uint8Array,
  options?: { cryptoBackend?: PaymosCryptoBackend } | null,
): Promise<string>;
export function signWebhook(input: {
  secret: string;
  previousSecret?: string;
  secondarySecret?: string;
  timestamp: number;
  rawBody: string | Uint8Array;
  cryptoBackend?: PaymosCryptoBackend;
}): Promise<{ timestamp: number; signature: string; secondarySignature?: string; header: string }>;
export function verifyWebhookSignature(input: VerifyWebhookInput): Promise<WebhookVerificationResult>;
export function verifyAndInspectWebhook(input: VerifyWebhookInput): Promise<WebhookInspectionResult>;
export function isAllowedProblemTypeUri(rawType: string, secrets?: string[]): boolean;
export function parseProblemDetails(
  rawBody: string,
  options?: { maxBodyBytes?: number; fallbackStatus?: number; secrets?: string[] },
): ProblemDetails | null;
export function createProblemDetails(input: {
  status: number;
  code?: string;
  title?: string;
  detail?: string;
  field?: string | null;
  errors?: ProblemDetailsErrorItem[];
  instance?: string;
  traceId?: string;
  secrets?: string[];
}): ProblemDetails;

export interface PaymosCryptoModule {
  readonly PAYMOS_API_ORIGIN: typeof PAYMOS_API_ORIGIN;
  readonly ALLOWED_API_ORIGINS: typeof ALLOWED_API_ORIGINS;
  readonly PAYMOS_AUTH_SCHEME: typeof PAYMOS_AUTH_SCHEME;
  readonly PAYMOS_TIMESTAMP_HEADER: typeof PAYMOS_TIMESTAMP_HEADER;
  readonly PAYMOS_WEBHOOK_SIGNATURE_HEADER: typeof PAYMOS_WEBHOOK_SIGNATURE_HEADER;
  readonly PROBLEM_JSON_HEADERS: typeof PROBLEM_JSON_HEADERS;
  readonly isBrowserRuntime: typeof isBrowserRuntime;
  readonly isLiveApiKey: typeof isLiveApiKey;
  readonly isLiveApiSecret: typeof isLiveApiSecret;
  readonly assertBrowserSecretHygiene: typeof assertBrowserSecretHygiene;
  readonly encodeUtf8PureJs: typeof encodeUtf8PureJs;
  readonly decodeUtf8StrictPureJs: typeof decodeUtf8StrictPureJs;
  readonly decodeUtf8Strict: typeof decodeUtf8Strict;
  readonly sha256BytesPureJs: typeof sha256BytesPureJs;
  readonly hmacSha256BytesPureJs: typeof hmacSha256BytesPureJs;
  readonly sha256Hex: typeof sha256Hex;
  readonly hmacSha256Bytes: typeof hmacSha256Bytes;
  readonly timingSafeEqualBytes: typeof timingSafeEqualBytes;
  readonly timingSafeEqual: typeof timingSafeEqual;
  readonly computeBodyHash: typeof computeBodyHash;
  readonly buildCanonicalQuery: typeof buildCanonicalQuery;
  readonly normalizeRawQueryString: typeof normalizeRawQueryString;
  readonly validateRequestPath: typeof validateRequestPath;
  readonly encodePathSegment: typeof encodePathSegment;
  readonly rfc3986Encode: typeof rfc3986Encode;
  readonly isAllowedApiOrigin: typeof isAllowedApiOrigin;
  readonly normalizeApiBaseUrl: typeof normalizeApiBaseUrl;
  readonly signPaymosRequest: typeof signPaymosRequest;
  readonly buildCancelInvoiceRequest: typeof buildCancelInvoiceRequest;
  readonly buildSignedCancelInvoiceRequest: typeof buildSignedCancelInvoiceRequest;
  readonly buildCreateInvoiceRequest: typeof buildCreateInvoiceRequest;
  readonly parseWebhookSignatureHeader: typeof parseWebhookSignatureHeader;
  readonly signWebhookPayload: typeof signWebhookPayload;
  readonly signWebhook: typeof signWebhook;
  readonly verifyWebhookSignature: typeof verifyWebhookSignature;
  readonly verifyAndInspectWebhook: typeof verifyAndInspectWebhook;
  readonly isAllowedProblemTypeUri: typeof isAllowedProblemTypeUri;
  readonly parseProblemDetails: typeof parseProblemDetails;
  readonly createProblemDetails: typeof createProblemDetails;
  readonly redactSecrets: typeof redactSecrets;
  readonly maskKeyId: typeof maskKeyId;
  readonly safeJsonParse: typeof safeJsonParse;
  readonly PaymosError: typeof PaymosError;
  readonly PaymosConfigurationError: typeof PaymosConfigurationError;
  readonly PaymosApiError: typeof PaymosApiError;
}

export const PaymosCrypto: Readonly<PaymosCryptoModule>;

export interface PaymosP5Module {
  readonly LIBRARY_VERSION: typeof LIBRARY_VERSION;
  readonly LIBRARY_NAME: typeof LIBRARY_NAME;
  readonly PAYMOS_USER_AGENT: typeof PAYMOS_USER_AGENT;
  readonly PAYMOS_API_ORIGIN: typeof PAYMOS_API_ORIGIN;
  readonly ALLOWED_API_ORIGINS: typeof ALLOWED_API_ORIGINS;
  readonly PAYMOS_CHECKOUT_ORIGIN: typeof PAYMOS_CHECKOUT_ORIGIN;
  readonly PAYMOS_SHORT_CHECKOUT_ORIGIN: typeof PAYMOS_SHORT_CHECKOUT_ORIGIN;
  readonly PAYMOS_PROBLEM_TYPE_BASE: typeof PAYMOS_PROBLEM_TYPE_BASE;
  readonly PAYMOS_AUTH_SCHEME: typeof PAYMOS_AUTH_SCHEME;
  readonly PAYMOS_TIMESTAMP_HEADER: typeof PAYMOS_TIMESTAMP_HEADER;
  readonly PAYMOS_WEBHOOK_SIGNATURE_HEADER: typeof PAYMOS_WEBHOOK_SIGNATURE_HEADER;
  readonly PAYMOS_STABLECOINS: typeof PAYMOS_STABLECOINS;
  readonly PAYMOS_GOLD_BACKED_ASSETS: typeof PAYMOS_GOLD_BACKED_ASSETS;
  readonly PAYMOS_CRYPTO_ASSETS: typeof PAYMOS_CRYPTO_ASSETS;
  readonly CRYPTO_INVOICE_DECIMALS: typeof CRYPTO_INVOICE_DECIMALS;
  readonly CRYPTO_ASSET_INFO: typeof CRYPTO_ASSET_INFO;
  readonly PAYMOS_DEPOSIT_NETWORKS: typeof PAYMOS_DEPOSIT_NETWORKS;
  readonly PAYMOS_WITHDRAWAL_NETWORKS: typeof PAYMOS_WITHDRAWAL_NETWORKS;
  readonly PAYMOS_DEPOSIT_ONLY_NETWORKS: typeof PAYMOS_DEPOSIT_ONLY_NETWORKS;
  readonly NETWORK_METADATA: typeof NETWORK_METADATA;
  readonly FIAT_MINOR_UNITS: typeof FIAT_MINOR_UNITS;
  readonly PAYMOS_FIAT_CURRENCIES: typeof PAYMOS_FIAT_CURRENCIES;
  readonly PAYMOS_CURRENCIES: typeof PAYMOS_CURRENCIES;
  readonly PAYMOS_INVOICE_STATUSES: typeof PAYMOS_INVOICE_STATUSES;
  readonly PAYMOS_TERMINAL_INVOICE_STATUSES: typeof PAYMOS_TERMINAL_INVOICE_STATUSES;
  readonly INVOICE_STATUS_META: typeof INVOICE_STATUS_META;
  readonly PAYMOS_INVOICE_WEBHOOK_EVENTS: typeof PAYMOS_INVOICE_WEBHOOK_EVENTS;
  readonly PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS: typeof PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS;
  readonly PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS: typeof PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS;
  readonly PAYMOS_WEBHOOK_EVENTS: typeof PAYMOS_WEBHOOK_EVENTS;
  readonly PAYMOS_HTTP_ERROR_CATEGORIES: typeof PAYMOS_HTTP_ERROR_CATEGORIES;
  readonly PAYMOS_FEES: typeof PAYMOS_FEES;
  readonly PAYMOS_ID_PREFIXES: typeof PAYMOS_ID_PREFIXES;
  readonly PROBLEM_JSON_HEADERS: typeof PROBLEM_JSON_HEADERS;
  readonly PROBLEM_CODE_RE: typeof PROBLEM_CODE_RE;
  readonly PAYMOS_THEMES: typeof PAYMOS_THEMES;
  readonly DEFAULT_MAX_JSON_DEPTH: typeof DEFAULT_MAX_JSON_DEPTH;
  readonly MAX_PROBLEM_BODY_BYTES: typeof MAX_PROBLEM_BODY_BYTES;
  readonly MAX_PROBLEM_ERRORS: typeof MAX_PROBLEM_ERRORS;
  readonly MIN_EXPLICIT_SECRET_LENGTH: typeof MIN_EXPLICIT_SECRET_LENGTH;
  readonly DEFAULT_WEBHOOK_TOLERANCE_SECONDS: typeof DEFAULT_WEBHOOK_TOLERANCE_SECONDS;
  readonly MIN_WEBHOOK_TOLERANCE_SECONDS: typeof MIN_WEBHOOK_TOLERANCE_SECONDS;
  readonly MAX_WEBHOOK_TOLERANCE_SECONDS: typeof MAX_WEBHOOK_TOLERANCE_SECONDS;
  readonly DEFAULT_WEBHOOK_MAX_BODY_BYTES: typeof DEFAULT_WEBHOOK_MAX_BODY_BYTES;
  readonly MAX_WEBHOOK_HEADER_LENGTH: typeof MAX_WEBHOOK_HEADER_LENGTH;
  readonly MAX_WEBHOOK_SIGNATURES: typeof MAX_WEBHOOK_SIGNATURES;
  readonly MAX_ROTATION_SECRETS: typeof MAX_ROTATION_SECRETS;
  readonly MAX_UNIX_TIMESTAMP: typeof MAX_UNIX_TIMESTAMP;
  readonly isPaymosStablecoin: typeof isPaymosStablecoin;
  readonly isPaymosGoldBackedAsset: typeof isPaymosGoldBackedAsset;
  readonly isPaymosCryptoAsset: typeof isPaymosCryptoAsset;
  readonly isPaymosFiatCurrency: typeof isPaymosFiatCurrency;
  readonly isPaymosSupportedCurrency: typeof isPaymosSupportedCurrency;
  readonly isPaymosDepositNetwork: typeof isPaymosDepositNetwork;
  readonly isPaymosWithdrawalNetwork: typeof isPaymosWithdrawalNetwork;
  readonly isPaymosDepositOnlyNetwork: typeof isPaymosDepositOnlyNetwork;
  readonly isPaymosInvoiceStatus: typeof isPaymosInvoiceStatus;
  readonly isPaymosWebhookEvent: typeof isPaymosWebhookEvent;
  readonly getHttpErrorCategory: typeof getHttpErrorCategory;
  readonly getInvoiceStatusMeta: typeof getInvoiceStatusMeta;
  readonly getNetworkMetadata: typeof getNetworkMetadata;
  readonly getFiatMinorUnits: typeof getFiatMinorUnits;
  readonly getCryptoInvoiceDecimals: typeof getCryptoInvoiceDecimals;
  readonly getCurrencyMaxDecimals: typeof getCurrencyMaxDecimals;
  readonly getSupportedNetworksForAsset: typeof getSupportedNetworksForAsset;
  readonly isAssetSupportedOnNetwork: typeof isAssetSupportedOnNetwork;
  readonly normalizeDepositNetwork: typeof normalizeDepositNetwork;
  readonly validateAmountForCurrency: typeof validateAmountForCurrency;
  readonly formatCanonicalAmount: typeof formatCanonicalAmount;
  readonly buildHostedCheckoutUrl: typeof buildHostedCheckoutUrl;
  readonly isBrowserRuntime: typeof isBrowserRuntime;
  readonly isLiveApiKey: typeof isLiveApiKey;
  readonly isLiveApiSecret: typeof isLiveApiSecret;
  readonly assertBrowserSecretHygiene: typeof assertBrowserSecretHygiene;
  readonly assertNoCanvasCredentials: typeof assertNoCanvasCredentials;
  readonly parseHttpsUrlStrictPureJs: typeof parseHttpsUrlStrictPureJs;
  readonly parsePaymosCheckoutUrl: typeof parsePaymosCheckoutUrl;
  readonly isSafePaymosCheckoutUrl: typeof isSafePaymosCheckoutUrl;
  readonly validateCheckoutUrlSpec: typeof validateCheckoutUrlSpec;
  readonly openPaymosCheckout: typeof openPaymosCheckout;
  readonly encodePaymosQrMatrix: typeof encodePaymosQrMatrix;
  readonly createPaymosQrPayload: typeof createPaymosQrPayload;
  readonly renderPaymosQr: typeof renderPaymosQr;
  readonly renderPaymosCheckoutBadge: typeof renderPaymosCheckoutBadge;
  readonly PaymosCheckoutCard: typeof PaymosCheckoutCard;
  readonly paymosP5Addon: typeof paymosP5Addon;
  readonly registerPaymosAddon: typeof registerPaymosAddon;
  readonly PaymosCrypto: typeof PaymosCrypto;
  readonly isWellFormedUtf8String: typeof isWellFormedUtf8String;
  readonly utf8ByteLength: typeof utf8ByteLength;
  readonly toAsciiLowerCase: typeof toAsciiLowerCase;
  readonly isStringOrBytes: typeof isStringOrBytes;
  readonly encodeUtf8PureJs: typeof encodeUtf8PureJs;
  readonly decodeUtf8StrictPureJs: typeof decodeUtf8StrictPureJs;
  readonly decodeUtf8Strict: typeof decodeUtf8Strict;
  readonly toBytes: typeof toBytes;
  readonly concatBytes: typeof concatBytes;
  readonly bytesToHex: typeof bytesToHex;
  readonly hexToBytes: typeof hexToBytes;
  readonly bytesToBase64: typeof bytesToBase64;
  readonly sha256BytesPureJs: typeof sha256BytesPureJs;
  readonly hmacSha256BytesPureJs: typeof hmacSha256BytesPureJs;
  readonly timingSafeEqualBytes: typeof timingSafeEqualBytes;
  readonly timingSafeEqual: typeof timingSafeEqual;
  readonly sha256Hex: typeof sha256Hex;
  readonly hmacSha256Bytes: typeof hmacSha256Bytes;
  readonly scrubControlChars: typeof scrubControlChars;
  readonly redactSecrets: typeof redactSecrets;
  readonly maskKeyId: typeof maskKeyId;
  readonly UnsafeJsonKeyError: typeof UnsafeJsonKeyError;
  readonly JsonNestingDepthError: typeof JsonNestingDepthError;
  readonly assertSafeJsonNestingDepth: typeof assertSafeJsonNestingDepth;
  readonly safeJsonParse: typeof safeJsonParse;
  readonly hasUnsafeOwnKeys: typeof hasUnsafeOwnKeys;
  readonly rfc3986Encode: typeof rfc3986Encode;
  readonly validateRequestPath: typeof validateRequestPath;
  readonly encodePathSegment: typeof encodePathSegment;
  readonly buildCanonicalQuery: typeof buildCanonicalQuery;
  readonly normalizeRawQueryString: typeof normalizeRawQueryString;
  readonly isAllowedApiOrigin: typeof isAllowedApiOrigin;
  readonly normalizeApiBaseUrl: typeof normalizeApiBaseUrl;
  readonly computeBodyHash: typeof computeBodyHash;
  readonly signPaymosRequest: typeof signPaymosRequest;
  readonly buildCancelInvoiceRequest: typeof buildCancelInvoiceRequest;
  readonly buildSignedCancelInvoiceRequest: typeof buildSignedCancelInvoiceRequest;
  readonly buildCreateInvoiceRequest: typeof buildCreateInvoiceRequest;
  readonly parseWebhookSignatureHeader: typeof parseWebhookSignatureHeader;
  readonly signWebhookPayload: typeof signWebhookPayload;
  readonly signWebhook: typeof signWebhook;
  readonly verifyWebhookSignature: typeof verifyWebhookSignature;
  readonly verifyAndInspectWebhook: typeof verifyAndInspectWebhook;
  readonly isAllowedProblemTypeUri: typeof isAllowedProblemTypeUri;
  readonly parseProblemDetails: typeof parseProblemDetails;
  readonly createProblemDetails: typeof createProblemDetails;
  readonly PaymosError: typeof PaymosError;
  readonly PaymosConfigurationError: typeof PaymosConfigurationError;
  readonly PaymosApiError: typeof PaymosApiError;
}

export interface PaymosP5InstanceMethods {
  paymosCheckoutBadge(x: number, y: number, options?: PaymosCheckoutBadgeOptions): PaymosCheckoutBadgeResult;
  createPaymosCheckoutCard(options: PaymosCheckoutCardOptions): PaymosCheckoutCard;
  paymosDrawQr(
    checkoutUrl: string | PaymosQrPayload,
    x: number,
    y: number,
    size?: number,
    options?: PaymosQrRenderOptions,
  ): PaymosQrRenderResult;
  paymosFormatAmount(amount: string, currency: PaymosCurrency | string): FormattedPaymosAmount;
  paymosNetworkLabel(networkCode: PaymosDepositNetwork | string): string;
  paymosNetworkMeta(networkCode: PaymosDepositNetwork | string): PaymosNetworkMetadata;
  paymosOpenCheckout(
    checkoutUrl: string,
    targetWindow?: { open?: Function } | null,
  ): { opened: boolean; url: string; invoiceId: string };
}

export interface PaymosP5ConstructorStatics {
  PaymosCheckoutCard: typeof PaymosCheckoutCard;
  PaymosCrypto: typeof PaymosCrypto;
  Paymos: Readonly<PaymosP5Module>;
}

export const PaymosP5: Readonly<PaymosP5Module>;
export default PaymosP5;

declare global {
  interface Window {
    PaymosP5?: Readonly<PaymosP5Module>;
  }

  function paymosCheckoutBadge(
    x: number,
    y: number,
    options?: PaymosCheckoutBadgeOptions,
  ): PaymosCheckoutBadgeResult;
  function createPaymosCheckoutCard(options: PaymosCheckoutCardOptions): PaymosCheckoutCard;
  function paymosDrawQr(
    checkoutUrl: string | PaymosQrPayload,
    x: number,
    y: number,
    size?: number,
    options?: PaymosQrRenderOptions,
  ): PaymosQrRenderResult;
  function paymosFormatAmount(amount: string, currency: PaymosCurrency | string): FormattedPaymosAmount;
  function paymosNetworkLabel(networkCode: PaymosDepositNetwork | string): string;
  function paymosNetworkMeta(networkCode: PaymosDepositNetwork | string): PaymosNetworkMetadata;
  function paymosOpenCheckout(
    checkoutUrl: string,
    targetWindow?: { open?: Function } | null,
  ): { opened: boolean; url: string; invoiceId: string };
}
