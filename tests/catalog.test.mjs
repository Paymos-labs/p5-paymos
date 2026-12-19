import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as core from "../src/p5.paymos.mjs";

describe("Paymos frozen canonical catalogs", () => {
  it("freezes all exported catalogs against mutation", () => {
    assert.equal(Object.isFrozen(core.PAYMOS_STABLECOINS), true);
    assert.equal(Object.isFrozen(core.PAYMOS_GOLD_BACKED_ASSETS), true);
    assert.equal(Object.isFrozen(core.PAYMOS_CRYPTO_ASSETS), true);
    assert.equal(Object.isFrozen(core.CRYPTO_INVOICE_DECIMALS), true);
    assert.equal(Object.isFrozen(core.CRYPTO_ASSET_INFO), true);
    assert.equal(Object.isFrozen(core.CRYPTO_ASSET_INFO.XAUT), true);
    assert.equal(Object.isFrozen(core.PAYMOS_DEPOSIT_NETWORKS), true);
    assert.equal(Object.isFrozen(core.PAYMOS_WITHDRAWAL_NETWORKS), true);
    assert.equal(Object.isFrozen(core.PAYMOS_DEPOSIT_ONLY_NETWORKS), true);
    assert.equal(Object.isFrozen(core.NETWORK_METADATA), true);
    assert.equal(Object.isFrozen(core.NETWORK_METADATA.ERC20), true);
    assert.equal(Object.isFrozen(core.NETWORK_METADATA.ERC20.assets), true);
    assert.equal(Object.isFrozen(core.FIAT_MINOR_UNITS), true);
    assert.equal(Object.isFrozen(core.PAYMOS_FIAT_CURRENCIES), true);
    assert.equal(Object.isFrozen(core.PAYMOS_CURRENCIES), true);
    assert.equal(Object.isFrozen(core.PAYMOS_INVOICE_STATUSES), true);
    assert.equal(Object.isFrozen(core.INVOICE_STATUS_META), true);
    assert.equal(Object.isFrozen(core.PAYMOS_WEBHOOK_EVENTS), true);
    assert.equal(Object.isFrozen(core.PaymosCrypto), true);
    assert.equal(Object.isFrozen(core.PaymosP5), true);
  });

  it("strictly separates 4 stablecoins (2dp) from gold-backed XAUT (6dp)", () => {
    assert.deepEqual([...core.PAYMOS_STABLECOINS], ["USDT", "USDC", "USD1", "DAI"]);
    assert.deepEqual([...core.PAYMOS_GOLD_BACKED_ASSETS], ["XAUT"]);
    assert.deepEqual([...core.PAYMOS_CRYPTO_ASSETS], ["USDT", "USDC", "USD1", "DAI", "XAUT"]);

    for (const coin of core.PAYMOS_STABLECOINS) {
      assert.equal(core.isPaymosStablecoin(coin), true);
      assert.equal(core.isPaymosGoldBackedAsset(coin), false);
      assert.equal(core.isPaymosCryptoAsset(coin), true);
      assert.equal(core.CRYPTO_INVOICE_DECIMALS[coin], 2);
      assert.equal(core.getCryptoInvoiceDecimals(coin), 2);
      assert.equal(core.CRYPTO_ASSET_INFO[coin].category, "stablecoin");
    }

    const goldAsset = "XAUT";
    assert.equal(core.isPaymosStablecoin(goldAsset), false);
    assert.equal(core.isPaymosGoldBackedAsset(goldAsset), true);
    assert.equal(core.isPaymosCryptoAsset(goldAsset), true);
    assert.equal(core.CRYPTO_INVOICE_DECIMALS.XAUT, 6);
    assert.equal(core.getCryptoInvoiceDecimals(goldAsset), 6);
    assert.equal(core.CRYPTO_ASSET_INFO.XAUT.category, "gold_backed");
  });

  it("defines exact 13 deposit networks and 11 withdrawal networks (NEAR and SUI deposit-only)", () => {
    assert.deepEqual([...core.PAYMOS_DEPOSIT_NETWORKS], [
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
    assert.equal(core.PAYMOS_DEPOSIT_NETWORKS.length, 13);
    assert.equal(core.PAYMOS_WITHDRAWAL_NETWORKS.length, 11);
    assert.deepEqual([...core.PAYMOS_DEPOSIT_ONLY_NETWORKS], ["NEAR", "SUI"]);

    for (const net of core.PAYMOS_WITHDRAWAL_NETWORKS) {
      assert.equal(core.isPaymosDepositNetwork(net), true);
      assert.equal(core.isPaymosWithdrawalNetwork(net), true);
      assert.equal(core.isPaymosDepositOnlyNetwork(net), false);
      assert.equal(core.NETWORK_METADATA[net].withdrawalsSupported, true);
    }

    for (const net of core.PAYMOS_DEPOSIT_ONLY_NETWORKS) {
      assert.equal(core.isPaymosDepositNetwork(net), true);
      assert.equal(core.isPaymosWithdrawalNetwork(net), false);
      assert.equal(core.isPaymosDepositOnlyNetwork(net), true);
      assert.equal(core.NETWORK_METADATA[net].withdrawalsSupported, false);
    }

    assert.equal(core.isPaymosDepositNetwork("TRON"), false);
    assert.throws(() => core.normalizeDepositNetwork("TRON"), /TRC20/);
    assert.deepEqual(core.getSupportedNetworksForAsset("XAUT"), ["ERC20"]);
    assert.equal(core.isAssetSupportedOnNetwork("USDT", "TRC20"), true);
    assert.equal(core.isAssetSupportedOnNetwork("XAUT", "TRC20"), false);
  });

  it("defines exact 45 ISO 4217 fiat currencies (4 zero-dec, 2 three-dec, 39 two-dec)", () => {
    assert.equal(core.PAYMOS_FIAT_CURRENCIES.length, 45);
    assert.equal(core.PAYMOS_CURRENCIES.length, 50);

    const zeroDec = core.PAYMOS_FIAT_CURRENCIES.filter((c) => core.FIAT_MINOR_UNITS[c] === 0).sort();
    const threeDec = core.PAYMOS_FIAT_CURRENCIES.filter((c) => core.FIAT_MINOR_UNITS[c] === 3).sort();
    const twoDec = core.PAYMOS_FIAT_CURRENCIES.filter((c) => core.FIAT_MINOR_UNITS[c] === 2);

    assert.deepEqual(zeroDec, ["CLP", "JPY", "KRW", "VND"]);
    assert.deepEqual(threeDec, ["BHD", "KWD"]);
    assert.equal(twoDec.length, 39);

    for (const fiat of core.PAYMOS_FIAT_CURRENCIES) {
      assert.equal(core.isPaymosFiatCurrency(fiat), true);
      assert.equal(core.isPaymosSupportedCurrency(fiat), true);
      assert.equal(core.getFiatMinorUnits(fiat), core.FIAT_MINOR_UNITS[fiat]);
      assert.equal(core.getCurrencyMaxDecimals(fiat), core.FIAT_MINOR_UNITS[fiat]);
    }
  });

  it("defines exact 9 InvoiceStatus values and 18 canonical webhook event types", () => {
    assert.deepEqual([...core.PAYMOS_INVOICE_STATUSES], [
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
    assert.equal(core.PAYMOS_INVOICE_STATUSES.length, 9);
    assert.equal(core.PAYMOS_TERMINAL_INVOICE_STATUSES.length, 5);
    for (const status of core.PAYMOS_INVOICE_STATUSES) {
      const meta = core.getInvoiceStatusMeta(status);
      assert.ok(meta && meta.label.length > 0);
      assert.equal(meta.terminal, core.PAYMOS_TERMINAL_INVOICE_STATUSES.includes(status));
    }
    assert.equal(core.isPaymosInvoiceStatus("paid_over"), true);
    assert.equal(core.isPaymosInvoiceStatus("settled"), false);

    assert.equal(core.PAYMOS_INVOICE_WEBHOOK_EVENTS.length, 9);
    assert.equal(core.PAYMOS_WITHDRAWAL_WEBHOOK_EVENTS.length, 6);
    assert.equal(core.PAYMOS_PAYMENT_CHANNEL_WEBHOOK_EVENTS.length, 3);
    assert.equal(core.PAYMOS_WEBHOOK_EVENTS.length, 18);
    assert.equal(new Set(core.PAYMOS_WEBHOOK_EVENTS).size, 18);
    assert.equal(core.isPaymosWebhookEvent("invoice.paid_late"), true);
    assert.equal(core.isPaymosWebhookEvent("withdrawal.completion_rewound"), true);
    assert.equal(core.isPaymosWebhookEvent("payment_channel.deposit.reorged"), true);
    assert.equal(core.isPaymosWebhookEvent("invoice.unknown"), false);
  });

  it("validates and formats canonical amounts across 0dp, 2dp, 3dp, and 6dp currencies", () => {
    assert.deepEqual(core.formatCanonicalAmount("1500", "JPY"), {
      amount: "1500",
      currency: "JPY",
      decimals: 0,
      display: "1500 JPY",
      isFiat: true,
      isStablecoin: false,
      isGoldBacked: false,
    });
    assert.equal(core.validateAmountForCurrency("1500.5", "JPY").valid, false);

    assert.deepEqual(core.formatCanonicalAmount("12.5", "KWD"), {
      amount: "12.500",
      currency: "KWD",
      decimals: 3,
      display: "12.500 KWD",
      isFiat: true,
      isStablecoin: false,
      isGoldBacked: false,
    });
    assert.equal(core.validateAmountForCurrency("12.3456", "KWD").valid, false);

    assert.deepEqual(core.formatCanonicalAmount("47", "USD"), {
      amount: "47.00",
      currency: "USD",
      decimals: 2,
      display: "47.00 USD",
      isFiat: true,
      isStablecoin: false,
      isGoldBacked: false,
    });

    assert.deepEqual(core.formatCanonicalAmount("10.5", "USDT"), {
      amount: "10.50",
      currency: "USDT",
      decimals: 2,
      display: "10.50 USDT",
      isFiat: false,
      isStablecoin: true,
      isGoldBacked: false,
    });

    assert.deepEqual(core.formatCanonicalAmount("0.0125", "XAUT"), {
      amount: "0.012500",
      currency: "XAUT",
      decimals: 6,
      display: "0.012500 XAUT",
      isFiat: false,
      isStablecoin: false,
      isGoldBacked: true,
    });
    assert.equal(core.validateAmountForCurrency("0.0123456", "XAUT").valid, false);
    assert.equal(core.validateAmountForCurrency("0.00", "USD").valid, false);
    assert.equal(core.validateAmountForCurrency("-10.00", "USD").valid, false);
    assert.equal(core.validateAmountForCurrency("10.00", "BTC").valid, false);
  });
});
