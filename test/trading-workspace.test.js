import test from "node:test";
import assert from "node:assert/strict";
import { parseReplayEvents, mountTradingWorkspace, leaderQuery, formatPercent, formatAmount, formatDays, formatPrice, copySummary, copyTrades } from "../src/trading-workspace.js";
import { FakeElement } from "./helpers.js";
import { createBootstrapContext } from "../src/index.js";
import { createI18n } from "../src/i18n.js";

test("paper replay JSONL parser preserves collection order", () => {
  const events = parseReplayEvents('{"kind":"signal","id":"a"}\n\n{"kind":"tick","price":"100"}');
  assert.deepEqual(events.map((event) => event.kind), ["signal", "tick"]);
});
test("paper replay rejects malformed data and unbounded streams", () => {
  assert.throws(() => parseReplayEvents("{nope}"), /line 1/);
  assert.throws(() => parseReplayEvents("[]"), /must be an object/);
  assert.throws(() => parseReplayEvents("{}\n".repeat(501)), /Maximum 500/);
  assert.throws(() => parseReplayEvents("a".repeat(60001)), /too large/);
});

test("paper trading capability survives the signed bootstrap context only when explicitly enabled", () => {
  const engine = { createCatalogSnapshot: () => [] };
  const context = (flag) => createBootstrapContext({ meta: { session: { role: "client", paper_trading_enabled: flag } } }, engine);
  assert.equal(context(true).session.paper_trading_enabled, true);
  assert.equal(context(false).session.paper_trading_enabled, false);
  assert.equal(context(undefined).session.paper_trading_enabled, false);
  assert.equal(context("true").session.paper_trading_enabled, false);
  assert.equal(createI18n("en_US").t("workspace.trading"), "Trading");
  assert.equal(createI18n("uk_UA").t("workspace.trading"), "Трейдинг");
});


const fakeDocument = { createElement: (tag) => new FakeElement(tag) };
const walk = (node, out = []) => { out.push(node); for (const child of node.children || []) walk(child, out); return out; };
const texts = (node) => walk(node).map((n) => n.textContent).filter(Boolean);

test("leaderboard query is limited to known read-only filters", () => {
  assert.deepEqual(leaderQuery(), { sort: "pnl_ratio", limit: "20" });
  assert.deepEqual(leaderQuery({ sort: "win_ratio", minLeadDays: "90", limit: 5 }), { sort: "win_ratio", limit: "5", min_lead_days: "90" });
  assert.throws(() => leaderQuery({ sort: "luck" }), /sort/);
  assert.throws(() => leaderQuery({ minLeadDays: "14" }), /track record/);
  assert.throws(() => leaderQuery({ limit: 21 }), /Limit/);
});

test("decimal strings are formatted without floating point drift", () => {
  assert.equal(formatPercent("1.6898"), "+168.98%");
  assert.equal(formatPercent("-0.0106"), "−1.06%");
  assert.equal(formatPercent("0.1"), "+10%");
  assert.equal(formatPercent("0"), "0%");
  assert.equal(formatPercent("NaN"), "—");
  assert.equal(formatAmount("48805.1105999999972258"), "48805.11");
  assert.equal(formatAmount("12.0"), "12");
  assert.equal(formatAmount("1e3"), "—");
});

test("decimal formatting rounds half away from zero and normalizes negative zero", () => {
  assert.equal(formatPercent("0.99999"), "+100%");
  assert.equal(formatPercent("0.123449"), "+12.34%");
  assert.equal(formatPercent("0.123450"), "+12.35%");
  assert.equal(formatPercent("-0.123450"), "−12.35%");
  assert.equal(formatPercent("-0.00001"), "0%");
  assert.equal(formatAmount("0.999"), "1");
  assert.equal(formatAmount("48805.115"), "48805.12");
  assert.equal(formatAmount("-12.005"), "-12.01");
  assert.equal(formatAmount("-0.001"), "0");
  assert.equal(formatAmount("-0"), "0");
});

test("lead days use locale plural forms", () => {
  assert.deepEqual([1, 2, 5, 21].map((n) => formatDays(n, "uk_UA")), ["1 день", "2 дні", "5 днів", "21 день"]);
  assert.deepEqual([1, 2, 5, 21].map((n) => formatDays(n, "en_US")), ["1 day", "2 days", "5 days", "21 days"]);
});

test("leaderboard is shown only when the transport supports it", () => {
  const replayOnly = mountTradingWorkspace({ document: fakeDocument, transport: { replayTrading() {} }, locale: "uk_UA" });
  assert.equal(replayOnly, null);
});

test("leaderboard renders ranked traders as text with honest capacity wording", async () => {
  const calls = [];
  const transport = {
    async tradingLeaders(query) {
      calls.push(query);
      return {
        data_version: "20261105150001",
        traders: [
          { nickname: "<img src=x onerror=alert(1)>", unique_code: "540D011FDACCB47A", pnl_ratio_90d: "1.6898", pnl_90d: "48805.11",
            margin_currency: "USDT", win_ratio: "0.6957", lead_days: 156, copy_traders: 999, max_copy_traders: 1000, has_capacity: true },
          { unique_code: "381749205163847291", pnl_ratio_90d: "-0.05", pnl_90d: "-12.5", win_ratio: "0.4", lead_days: 30,
            copy_traders: 10, max_copy_traders: 10, has_capacity: false },
          { unique_code: "213E8C92DC61EFAC", pnl_ratio_90d: "0.1", lead_days: 1 }
        ]
      };
    }
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "uk_UA" });
  const section = walk(root).find((node) => node.className === "trading-leaders");
  const form = section.children.find((node) => node.tagName === "FORM");
  const [sortSelect, daysSelect] = walk(form).filter((node) => node.tagName === "SELECT");
  assert.equal(sortSelect.disabled, true);
  await Promise.resolve();
  assert.equal(sortSelect.disabled, false);
  sortSelect.value = "win_ratio";
  daysSelect.value = "90";
  await form.dispatch("submit");
  assert.deepEqual(calls, [leaderQuery(), { sort: "win_ratio", limit: "20", min_lead_days: "90" }]);
  const items = walk(section).filter((node) => node.className === "trading-leader");
  assert.equal(items.length, 3);
  const first = texts(items[0]).join(" | ");
  assert.match(first, /<img src=x onerror=alert\(1\)>/);
  assert.match(first, /\+168\.98%/);
  assert.match(first, /69\.57%/);
  assert.match(first, /999\/1000 · є вільні місця \(чи відкрите копіювання — невідомо\)/);
  assert.match(texts(items[1]).join(" | "), /381749205163847291.*−5%.*30 днів.*вільних місць немає/);
  assert.match(texts(items[2]).join(" | "), /1 день.*наявність місць невідома/);
  assert.match(first, /156 днів/);
  assert.ok(!walk(section).some((node) => "innerHTML" in node));
  assert.match(texts(section).join(" "), /не є порадою когось копіювати/);
  assert.match(texts(section).join(" "), /Знімок OKX: 20261105150001/);
});

test("leaderboard reports transport errors and allows a retry", async () => {
  let fail = true;
  const transport = { replayTrading() {}, async tradingLeaders() { if (fail) throw new Error("Trading Lab leaderboard is unavailable"); return { traders: [] }; } };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "en_US" });
  const section = walk(root).find((node) => node.className === "trading-leaders");
  const form = section.children.find((node) => node.tagName === "FORM");
  const status = section.children.find((node) => node.className === "trading-status");
  await Promise.resolve();
  assert.equal(status.textContent, "Trading Lab leaderboard is unavailable");
  fail = false;
  await form.dispatch("submit");
  assert.equal(status.textContent, "No traders match these filters.");
});

const REPORT = {
  unique_code: "811846999954962957", positions: 256, copied: 213, rejected: 43,
  period: { from: "2026-08-05T16:25:51.541Z", to: "2026-11-04T17:00:05.874Z" },
  equity: "1143.38095348", net_pnl: "143.38095348", return: "0.14338095", fees: "42.78616712",
  baseline_pnl: "207.66726852", cost_drag: "64.28631504", win_rate: "0.45539906", max_drawdown: "0.05697105"
};

test("copy summary reports real-trade results honestly", () => {
  const t = { copyPeriod: "P", copied: "c", of: "of", copyEquity: "E", copyFees: "F", costDrag: "D", withoutCosts: "w",
    copyWins: "W", drawdown: "DD", rejected: "rej", copyModel: "model" };
  assert.deepEqual(copySummary(REPORT, t), [
    "P: 2026-08-05 — 2026-11-04 · c 213 of 256",
    "E: 1143.38 USDT (+14.34%) · PnL 143.38",
    "F: 42.79 · D: 64.29 (w: 207.67)",
    "W: 45.54% · DD: 5.7%",
    "43 rej",
    "model"
  ]);
  assert.equal(copySummary({ ...REPORT, rejected: 0 }, t).length, 5);
});

const TRADES = [
  { sub_position_id: "1", instrument: "BTC-USDT-SWAP", side: "long", entry_at: "2026-11-27T10:15:03.123Z", exit_at: "2026-11-27T12:40:00.000Z",
    leader_entry: "91200", leader_exit: "92000.5", entry: "91245.6", exit: "91954.50025", liquidated: false, pnl: "0.46781234" },
  { sub_position_id: "2", instrument: "PEPE-USDT-SWAP", side: "short", entry_at: "2026-11-27T13:00:00.000Z", exit_at: "2026-11-27T13:05:00.000Z",
    leader_entry: "0.00001234", leader_exit: "0.00001300", entry: "0.00001233", exit: "0.00001305", liquidated: false, pnl: "-5.12" },
  { sub_position_id: "3", instrument: "DOGE-USDT-SWAP", side: "long", entry_at: "bad", exit_at: null,
    leader_entry: "0.2", leader_exit: "0.1", entry: "0.2", exit: "0", liquidated: true, pnl: "-100.1" }
];

test("prices keep up to eight decimals without float drift", () => {
  assert.equal(formatPrice("91245.6"), "91245.6");
  assert.equal(formatPrice("0.000012334"), "0.00001233");
  assert.equal(formatPrice("0.000012335"), "0.00001234");
  assert.equal(formatPrice("12.50000000"), "12.5");
  assert.equal(formatPrice("1e3"), "—");
  assert.equal(formatPrice(null), "—");
});

test("every copied trade is described with its own prices, times and result", () => {
  const t = { long: "L", short: "S", tradeEntry: "In", tradeExit: "Out", leaderPrice: "lead", liquidated: "liq" };
  const rows = copyTrades({ trades: TRADES }, t);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], {
    title: "BTC-USDT-SWAP · L",
    entry: "In: 2026-11-27 10:15 UTC · 91245.6 (lead: 91200)",
    exit: "Out: 2026-11-27 12:40 UTC · 91954.50025 (lead: 92000.5)",
    pnl: "PnL: +0.47 USDT",
    result: "gain"
  });
  assert.equal(rows[1].title, "PEPE-USDT-SWAP · S");
  assert.equal(rows[1].entry, "In: 2026-11-27 13:00 UTC · 0.00001233 (lead: 0.00001234)");
  assert.equal(rows[1].pnl, "PnL: −5.12 USDT");
  assert.equal(rows[1].result, "loss");
  assert.equal(rows[2].entry, "In: — · 0.2 (lead: 0.2)");
  assert.equal(rows[2].exit, "Out: — · 0 (lead: 0.1)");
  assert.equal(rows[2].pnl, "PnL: −100.1 USDT · liq");
  assert.equal(rows[2].result, "loss");
  assert.deepEqual(copyTrades({}, t), []);
  assert.deepEqual(copyTrades({ trades: "nope" }, t), []);
});

test("the copy result lists each copied trade as text before the model note", async () => {
  const transport = {
    async tradingLeaders() { return { traders: [{ unique_code: "811846999954962957" }] }; },
    async copyTrading() { return { ...REPORT, pricing: "quotes", rejections: {}, trades: [{ ...TRADES[0], instrument: "<b>x</b>" }, TRADES[1]] }; }
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "uk_UA" });
  await Promise.resolve();
  await walk(root).find((node) => node.className === "trading-copy-action").dispatch("click");
  const output = walk(root).find((node) => node.className === "trading-copy-result");
  const details = output.children.find((node) => node.tagName === "DETAILS");
  assert.ok(details, "trades are in an expandable section");
  assert.equal(output.children.at(-1).tagName, "P");
  assert.match(output.children.at(-1).textContent, /Історичні ринкові котирування/);
  assert.equal(output.children.indexOf(details), output.children.length - 2);
  assert.equal(details.children[0].tagName, "SUMMARY");
  assert.equal(details.children[0].textContent, "Скопійовані угоди (2)");
  const items = walk(details).filter((node) => node.className === "trading-trade");
  assert.equal(items.length, 2);
  assert.deepEqual(texts(items[0]), ["<b>x</b> · Лонг", "Вхід: 2026-11-27 10:15 UTC · 91245.6 (лідер: 91200)",
    "Вихід: 2026-11-27 12:40 UTC · 91954.50025 (лідер: 92000.5)", "PnL: +0.47 USDT"]);
  assert.match(texts(items[1]).join(" | "), /Шорт.*−5\.12 USDT/);
  assert.equal(walk(items[0]).find((node) => node.className === "trading-trade-pnl is-gain").tagName, "P");
  assert.ok(!walk(output).some((node) => "innerHTML" in node));
});

test("a report without trades shows no empty trade section", async () => {
  const transport = {
    async tradingLeaders() { return { traders: [{ unique_code: "811846999954962957" }] }; },
    async copyTrading() { return { ...REPORT, pricing: "quotes", rejections: {} }; }
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "en_US" });
  await Promise.resolve();
  await walk(root).find((node) => node.className === "trading-copy-action").dispatch("click");
  assert.ok(!walk(root).some((node) => node.tagName === "DETAILS" && node.className === "trading-trades"));
});

test("copy summary distinguishes public retrieval from replay selection", () => {
  const t = { copyPeriod: "P", copied: "c", of: "of", copyEquity: "E", copyFees: "F", costDrag: "D", withoutCosts: "w", copyWins: "W", drawdown: "DD", rejected: "rej", copyModel: "model", historyRetrieved: "retrieved", historySelected: "selected", historyExcluded: "excluded", historyPeriod: "history period", historyCapped: "capped", historyExhausted: "exhausted", historyUnknown: "unknown", historyMissingQuotes: "missing quotes", historyNoCloseTime: "no close time", historyStalled: "stalled" };
  const report = { ...REPORT, history_coverage: { retrieved: 300, selected: 5, excluded_by_selection: 295, pagination: "page_limit_reached", retrieved_period: { from: "2026-09-01", to: "2026-11-27" }, missing_fill_quotes: 2 } };
  const lines = copySummary(report, t);
  assert.ok(lines.includes("retrieved: 300 · selected: 5 · excluded: 295"));
  assert.ok(lines.includes("history period: 2026-09-01 — 2026-11-27"));
  assert.ok(lines.includes("capped"));
  assert.ok(lines.includes("missing quotes: 2"));
  assert.ok(copySummary(REPORT, t).includes("unknown"));
  const partial = copySummary({ ...report, history_coverage: { ...report.history_coverage, pagination: "pagination_stalled", excluded_without_close_time: 1 } }, t);
  assert.ok(partial.includes("stalled"));
  assert.ok(partial.includes("no close time: 1"));
  assert.ok(!lines.some(line => line.startsWith("no close time")));
  assert.ok(copySummary({ ...report, history_coverage: { ...report.history_coverage, pagination: "exhausted" } }, t).includes("exhausted"));
});

test("each ranked trader can be paper-copied with the form's capital and cost settings", async () => {
  const calls = [];
  const transport = {
    async tradingLeaders() { return { data_version: "1", traders: [{ unique_code: "811846999954962957", nickname: "lead" }] }; },
    async copyTrading(request) { calls.push(request); return { ...REPORT, pricing: "quotes", follower_delay_seconds: 5, rejections: { no_quote: 43 } }; }
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "uk_UA" });
  const section = walk(root).find((node) => node.className === "trading-leaders");
  await Promise.resolve();
  const inputs = walk(root).filter((node) => node.tagName === "INPUT");
  inputs[0].value = " 500 ";
  inputs[1].value = "50";
  inputs[2].value = "7,5";
  inputs[3].value = "3";
  const button = walk(section).find((node) => node.className === "trading-copy-action");
  assert.equal(button.textContent, "Симулювати копіювання");
  await button.dispatch("click");
  assert.deepEqual(calls, [{ uniqueCode: "811846999954962957",
    options: { starting_cash: "500", trade_notional: "50", fee_bps: "7.5", slippage_bps: "3", pricing: "quotes", max_positions: "5" } }]);
  const output = texts(walk(section).find((node) => node.className === "trading-copy-result")).join(" | ");
  assert.match(output, /Капітал: 1143\.38 USDT \(\+14\.34%\)/);
  assert.match(output, /Історичні ринкові котирування/);
  assert.match(output, /немає ринкової котировки: 43/);
  assert.match(output, /Затримка виконання: 5/);
  assert.match(output, /за цінами лідера до витрат/);
  assert.equal(button.disabled, false);
});

test("a running simulation shows indeterminate progress with elapsed time and clears it afterwards", async () => {
  let release;
  const transport = {
    async tradingLeaders() { return { traders: [{ unique_code: "811846999954962957" }] }; },
    copyTrading() { return new Promise((resolve) => { release = resolve; }); }
  };
  let clock = 1_000;
  const intervals = [];
  const cleared = [];
  const timers = {
    now: () => clock,
    setInterval: (callback, ms) => { intervals.push({ callback, ms }); return intervals.length; },
    clearInterval: (handle) => cleared.push(handle)
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "uk_UA", timers });
  await Promise.resolve();
  const button = walk(root).find((node) => node.className === "trading-copy-action");
  const output = walk(root).find((node) => node.className === "trading-copy-result");

  const pending = button.dispatch("click");
  const bar = walk(output).find((node) => node.tagName === "PROGRESS");
  assert.ok(bar, "an indeterminate progress element is shown");
  assert.ok(!("value" in bar && bar.value), "progress carries no invented percentage");
  assert.equal(bar.attributes["aria-label"], "Копіюю реальні угоди на папері…");
  assert.equal(output.attributes["aria-busy"], "true");
  assert.equal(button.disabled, true);
  const elapsed = walk(output).find((node) => node.className === "trading-progress-elapsed");
  assert.equal(elapsed.attributes["aria-live"], "off");
  assert.equal(elapsed.textContent, "Минуло: 0 с");
  assert.equal(intervals.length, 1);
  assert.equal(intervals[0].ms, 1000);

  clock += 3_400;
  intervals[0].callback();
  assert.equal(elapsed.textContent, "Минуло: 3 с");
  clock += 122_000;
  intervals[0].callback();
  assert.equal(elapsed.textContent, "Минуло: 2 хв 5 с");

  release({ ...REPORT, pricing: "quotes", rejections: {} });
  await pending;
  assert.deepEqual(cleared, [1]);
  assert.ok(!walk(output).some((node) => node.tagName === "PROGRESS"));
  assert.equal(output.attributes["aria-busy"], "false");
  assert.equal(button.disabled, false);
  assert.match(texts(output).join(" "), /Капітал: 1143\.38 USDT/);
});

test("progress stops and the error is shown when the simulation fails", async () => {
  const transport = {
    async tradingLeaders() { return { traders: [{ unique_code: "811846999954962957" }] }; },
    async copyTrading() { throw new Error("boom"); }
  };
  const cleared = [];
  const timers = { now: () => 0, setInterval: () => 7, clearInterval: (handle) => cleared.push(handle) };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport, locale: "en_US", timers });
  await Promise.resolve();
  await walk(root).find((node) => node.className === "trading-copy-action").dispatch("click");
  const output = walk(root).find((node) => node.className === "trading-copy-result");
  assert.deepEqual(cleared, [7]);
  assert.deepEqual(texts(output), ["boom"]);
  assert.ok(!walk(output).some((node) => node.tagName === "PROGRESS"));
});

test("a response without confirmed quote pricing cannot display a paper return", async () => {
  const transport = {
    async tradingLeaders() { return { traders: [{ unique_code: "lead" }] }; },
    async copyTrading() { return REPORT; }
  };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport });
  await Promise.resolve();
  assert.ok(!walk(root).some((node) => node.tagName === "TEXTAREA"));
  await walk(root).find((node) => node.className === "trading-copy-action").dispatch("click");
  const output = walk(root).find((node) => node.className === "trading-copy-result");
  assert.deepEqual(texts(output), ["Historical quote pricing could not be confirmed."]);
});

test("copy button is absent without host support and shows transport errors", async () => {
  const withoutCopy = { replayTrading() {}, async tradingLeaders() { return { traders: [{ unique_code: "811846999954962957" }] }; } };
  const plain = mountTradingWorkspace({ document: fakeDocument, transport: withoutCopy, locale: "en_US" });
  const plainSection = walk(plain.root).find((node) => node.className === "trading-leaders");
  await Promise.resolve();
  assert.ok(!walk(plainSection).some((node) => node.className === "trading-copy-action"));

  const failing = { ...withoutCopy, async copyTrading() { throw new Error("Trading Lab copy replay is unavailable"); } };
  const { root } = mountTradingWorkspace({ document: fakeDocument, transport: failing, locale: "en_US" });
  const section = walk(root).find((node) => node.className === "trading-leaders");
  await Promise.resolve();
  await walk(section).find((node) => node.className === "trading-copy-action").dispatch("click");
  assert.match(texts(walk(section).find((node) => node.className === "trading-copy-result")).join(" "), /unavailable/);
});
