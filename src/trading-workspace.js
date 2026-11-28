// © 2026 aiaiaiai · aiaiaiai.org
// SPDX-License-Identifier: MIT

const COPY = Object.freeze({
  en: Object.freeze({
    title: "Trading", description: "Paper · no live orders",
    startingCash: "Initial USDT", tradeNotional: "Trade USDT", fee: "Fee (bps)",
    slippage: "Slippage (bps)",
    leaders: "OKX lead traders", leadersHint: "Public OKX ranking for research. Past 90-day results are survivorship-biased and are not a recommendation to copy anyone.",
    sort: "Sort by", minLeadDays: "Minimum track record", anyDays: "Any", dayForms: { one: "day", other: "days" }, load: "Refresh", loading: "Loading ranking…",
    sorts: { pnl_ratio: "90-day return", pnl: "90-day PnL", win_ratio: "Win ratio", aum: "Assets under management", overview: "OKX overview" },
    ret90: "90-day return", pnl90: "90-day PnL", winRatio: "Win ratio", leadDays: "Leading for", copiers: "Copiers",
    capacity: "has free slots (copying availability unknown)", full: "no free slots", capacityUnknown: "free slots unknown", snapshot: "OKX snapshot", empty: "No traders match these filters.",
    methodology: "How to read the ranking", settings: "Paper simulation settings",
    sampleSize: "Up to 5 recent closed positions per trader.",
    historyRetrieved: "Retrieved public closed positions", historySelected: "Selected for replay", historyExcluded: "Excluded by sample limit",
    historyExhausted: "Public API pages exhausted; total trading history unknown.", historyCapped: "Public history retrieval hit the page limit; more positions may exist.",
    historyUnknown: "History coverage unavailable; this is not a full trading-history result.", historyPeriod: "Retrieved period",
    historyMissingQuotes: "Positions without fill quotes", historyNoCloseTime: "Excluded: no confirmed closing time",
    historyStalled: "OKX repeated a history page; more positions may exist.",
    quoteError: "Historical quote pricing could not be confirmed.",
    noCopies: "No positions executed in this simulation.", delay: "Follower delay",
    leaderBaseline: "at leader prices before costs", quoteDrag: "Gap vs. leader prices",
    reasons: { no_quote: "no market quote", insufficient_cash: "insufficient cash", exposure_cap: "exposure limit" },
    copy: "Simulate copying", copying: "Copying real trades on paper…", elapsed: "Elapsed",
    copyPeriod: "Period", copied: "copied", of: "of",
    copyEquity: "Equity", copyFees: "Fees", costDrag: "Lost to costs", withoutCosts: "without costs",
    copyWins: "Winning copies", drawdown: "Max drawdown", rejected: "rejected",
    copyModel: "Optimistic baseline using the leader's prices without signal delay; not achievable copy execution. No leverage; includes fees and slippage. Paper only.",
    copyModelQuotes: "Historical market quotes after the leader signal and follower delay; no leverage, with fees and slippage. Paper only.",
    trades: "Copied trades", long: "Long", short: "Short", tradeEntry: "Entry", tradeExit: "Exit",
    leaderPrice: "leader", liquidated: "liquidated"
  }),
  uk: Object.freeze({
    title: "Трейдинг", description: "Симуляція · без реальних ордерів",
    startingCash: "Стартові USDT", tradeNotional: "Обсяг угоди, USDT", fee: "Комісія (bps)",
    slippage: "Прослизання (bps)",
    leaders: "Лідери OKX", leadersHint: "Публічний рейтинг OKX для дослідження. Результати за 90 днів мають ефект виживання й не є порадою когось копіювати.",
    sort: "Сортувати за", minLeadDays: "Мінімальний стаж", anyDays: "Будь-який", dayForms: { one: "день", few: "дні", many: "днів", other: "дня" }, load: "Оновити", loading: "Завантаження рейтингу…",
    sorts: { pnl_ratio: "Дохідність за 90 днів", pnl: "PnL за 90 днів", win_ratio: "Частка прибуткових", aum: "Активи в управлінні", overview: "Огляд OKX" },
    ret90: "Дохідність за 90 днів", pnl90: "PnL за 90 днів", winRatio: "Частка прибуткових", leadDays: "Веде угоди", copiers: "Копіювальники",
    capacity: "є вільні місця (чи відкрите копіювання — невідомо)", full: "вільних місць немає", capacityUnknown: "наявність місць невідома", snapshot: "Знімок OKX", empty: "Немає трейдерів за цими фільтрами.",
    methodology: "Як читати рейтинг", settings: "Параметри симуляції",
    sampleSize: "До 5 останніх закритих позицій на трейдера.",
    historyRetrieved: "Отримано публічних закритих позицій", historySelected: "Відібрано для симуляції", historyExcluded: "Поза вибіркою",
    historyExhausted: "Сторінки публічного API вичерпано; повна історія трейдера невідома.", historyCapped: "Досягнуто ліміту сторінок; можуть існувати інші позиції.",
    historyUnknown: "Покриття історії невідоме; це не результат за всю історію торгів.", historyPeriod: "Період отриманої історії",
    historyMissingQuotes: "Позицій без котирувань виконання", historyNoCloseTime: "Виключено: немає підтвердженого часу закриття",
    historyStalled: "OKX повторив сторінку історії; можуть існувати інші позиції.",
    quoteError: "Не вдалося підтвердити оцінку за історичними котируваннями.",
    noCopies: "У цій симуляції жодна позиція не виконана.", delay: "Затримка виконання",
    leaderBaseline: "за цінами лідера до витрат", quoteDrag: "Різниця з цінами лідера",
    reasons: { no_quote: "немає ринкової котировки", insufficient_cash: "бракує коштів", exposure_cap: "ліміт експозиції" },
    copy: "Симулювати копіювання", copying: "Копіюю реальні угоди на папері…", elapsed: "Минуло",
    copyPeriod: "Період", copied: "скопійовано", of: "з",
    copyEquity: "Капітал", copyFees: "Комісії", costDrag: "Втрачено на витратах", withoutCosts: "без витрат",
    copyWins: "Прибуткових копій", drawdown: "Макс. просідання", rejected: "відхилено",
    copyModel: "Оптимістична оцінка за цінами лідера без затримки сигналу: не є реально досяжною ціною копіювання. Без плеча, з комісією та прослизанням; лише симуляція.",
    copyModelQuotes: "Історичні ринкові котирування після сигналу лідера та затримки копіювання. Без плеча, з комісією та прослизанням; лише симуляція.",
    trades: "Скопійовані угоди", long: "Лонг", short: "Шорт", tradeEntry: "Вхід", tradeExit: "Вихід",
    leaderPrice: "лідер", liquidated: "ліквідовано"
  })
});
export function parseReplayEvents(jsonl) {
  if (typeof jsonl !== "string") throw new TypeError("JSONL must be a string");
  if (new TextEncoder().encode(jsonl).length > 60_000) throw new RangeError("JSONL is too large");
  const lines = jsonl.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > 500) throw new RangeError("Maximum 500 events");
  return lines.map((line, index) => {
    let event;
    try { event = JSON.parse(line); }
    catch { throw new SyntaxError(`Invalid JSON at line ${index + 1}`); }
    if (!event || Array.isArray(event) || typeof event !== "object") throw new TypeError(`Line ${index + 1} must be an object`);
    return event;
  });
}

const SORTS = Object.freeze(["pnl_ratio", "pnl", "win_ratio", "aum", "overview"]);
const LEAD_DAYS = Object.freeze(["", "7", "30", "90", "180"]);
const DECIMAL = /^-?\d+(\.\d+)?$/;

// Read-only leaderboard query; the bot and Trading Lab validate it again.
export function leaderQuery({ sort = "pnl_ratio", minLeadDays = "", limit = 20 } = {}) {
  if (!SORTS.includes(sort)) throw new RangeError("Unsupported sort");
  if (!LEAD_DAYS.includes(String(minLeadDays))) throw new RangeError("Unsupported minimum track record");
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new RangeError("Limit must be between 1 and 20");
  const query = { sort, limit: String(limit) };
  if (minLeadDays !== "") query.min_lead_days = String(minLeadDays);
  return query;
}

// Rounds a decimal string half away from zero to `places` decimals using BigInt, never floats.
// `shift` multiplies by 10^shift first (2 turns a ratio into percent). Returns null for non-decimal input.
function roundDecimal(value, places, shift = 0) {
  const text = String(value ?? "");
  if (!DECIMAL.test(text)) return null;
  const negative = text.startsWith("-");
  const [whole, fraction = ""] = text.replace("-", "").split(".");
  const scale = fraction.length - shift;
  let units = BigInt(`${whole}${fraction}`);
  if (scale > places) {
    const divisor = 10n ** BigInt(scale - places);
    units = (units + divisor / 2n) / divisor;
  } else {
    units *= 10n ** BigInt(places - scale);
  }
  let digits = units.toString().padStart(places + 1, "0");
  let result = places ? `${digits.slice(0, -places)}.${digits.slice(-places)}`.replace(/\.?0+$/, "") : digits;
  if (units === 0n) return "0";
  return negative ? `-${result}` : result;
}

// "1.6898" -> "+168.98%", rounded half away from zero to 2 decimals.
export function formatPercent(ratio) {
  const value = roundDecimal(ratio, 2, 2);
  if (value === null) return "—";
  if (value === "0") return "0%";
  return value.startsWith("-") ? `−${value.slice(1)}%` : `+${value}%`;
}

// Amount rounded half away from zero to 2 decimals; negative zero becomes "0".
export function formatAmount(amount) {
  const value = roundDecimal(amount, 2);
  return value === null ? "—" : value;
}

// Price rounded half away from zero to at most 8 decimals (the precision Trading Lab reports), trailing zeros trimmed.
export function formatPrice(price) {
  const value = roundDecimal(price, 8);
  return value === null ? "—" : value;
}

// "-1.2" -> "−1.2", "3" -> "+3"; zero stays unsigned.
function formatSigned(amount) {
  const value = formatAmount(amount);
  if (value === "—" || value === "0") return value;
  return value.startsWith("-") ? `−${value.slice(1)}` : `+${value}`;
}

// "2026-11-27T10:15:03.123Z" -> "2026-11-27 10:15 UTC"; anything else is shown as unknown, never guessed.
function formatMoment(iso) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(iso ?? ""));
  return match ? `${match[1]} ${match[2]} UTC` : "—";
}

export function formatDays(count, locale = "en_US") {
  const t = COPY[String(locale).toLowerCase().startsWith("uk") ? "uk" : "en"];
  const form = new Intl.PluralRules(t === COPY.uk ? "uk" : "en").select(count);
  return `${count} ${t.dayForms[form] || t.dayForms.other}`;
}

function capacityText(trader, t) {
  if (trader.has_capacity === true) return t.capacity;
  if (trader.has_capacity === false) return t.full;
  return t.capacityUnknown;
}

// One row per copied trade, in the order Trading Lab settled them. Follower prices are the
// simulated fills (after delay and slippage); the leader's own prices are shown next to them.
export function copyTrades(report, t) {
  const trades = Array.isArray(report?.trades) ? report.trades : [];
  return trades.map((trade) => ({
    title: `${String(trade?.instrument || "—")} · ${trade?.side === "short" ? t.short : t.long}`,
    entry: `${t.tradeEntry}: ${formatMoment(trade?.entry_at)} · ${formatPrice(trade?.entry)} (${t.leaderPrice}: ${formatPrice(trade?.leader_entry)})`,
    exit: `${t.tradeExit}: ${formatMoment(trade?.exit_at)} · ${formatPrice(trade?.exit)} (${t.leaderPrice}: ${formatPrice(trade?.leader_exit)})`,
    pnl: `PnL: ${formatSigned(trade?.pnl)} USDT${trade?.liquidated === true ? ` · ${t.liquidated}` : ""}`,
    result: trade?.liquidated === true || String(trade?.pnl ?? "").startsWith("-") ? "loss" : "gain"
  }));
}

function tradeDetails(document, report, t) {
  const rows = copyTrades(report, t);
  if (!rows.length) return null;
  const details = element(document, "details", null, "trading-trades");
  const list = element(document, "ol", null, "trading-trade-list");
  for (const row of rows) {
    const item = element(document, "li", null, "trading-trade");
    item.append(
      element(document, "strong", row.title),
      element(document, "p", row.entry),
      element(document, "p", row.exit),
      element(document, "p", row.pnl, `trading-trade-pnl is-${row.result}`)
    );
    list.append(item);
  }
  details.append(element(document, "summary", `${t.trades} (${rows.length})`), list);
  return details;
}

// Renders a paper copy of one lead trader's real closed positions (trading-lab CopyReplay).
export function copySummary(report, t) {
  const day = (value) => String(value || "—").slice(0, 10);
  const quotes = report?.pricing === "quotes";
  const lines = [
    `${t.copyPeriod}: ${day(report?.period?.from)} — ${day(report?.period?.to)} · ${t.copied} ${report?.copied ?? "—"} ${t.of} ${report?.positions ?? "—"}`,
    `${t.copyEquity}: ${formatAmount(report?.equity)} USDT (${formatPercent(report?.return)}) · PnL ${formatAmount(report?.net_pnl)}`,
    `${t.copyFees}: ${formatAmount(report?.fees)} · ${t.costDrag}: ${formatAmount(report?.cost_drag)} (${t.withoutCosts}: ${formatAmount(report?.baseline_pnl)})`,
    `${t.copyWins}: ${formatPercent(report?.win_rate).replace("+", "")} · ${t.drawdown}: ${formatPercent(report?.max_drawdown).replace("+", "")}`
  ];
  if (t.historyUnknown) {
    const history = report?.history_coverage;
    if (history && Number.isInteger(history.retrieved) && Number.isInteger(history.selected)) {
      lines.push(`${t.historyRetrieved}: ${history.retrieved} · ${t.historySelected}: ${history.selected} · ${t.historyExcluded}: ${history.excluded_by_selection ?? "—"}`);
      lines.push(`${t.historyPeriod}: ${day(history.retrieved_period?.from)} — ${day(history.retrieved_period?.to)}`);
      lines.push(history.pagination === "exhausted" ? t.historyExhausted : history.pagination === "page_limit_reached" ? t.historyCapped : history.pagination === "pagination_stalled" ? (t.historyStalled || t.historyUnknown) : t.historyUnknown);
      if (t.historyNoCloseTime && Number.isInteger(history.excluded_without_close_time) && history.excluded_without_close_time > 0) lines.push(`${t.historyNoCloseTime}: ${history.excluded_without_close_time}`);
      if (Number.isInteger(history.missing_fill_quotes)) lines.push(`${t.historyMissingQuotes}: ${history.missing_fill_quotes}`);
    } else {
      lines.push(t.historyUnknown);
    }
  }
  if (quotes && t.quoteDrag) {
    lines[2] = `${t.copyFees}: ${formatAmount(report.fees)} USDT · ${t.quoteDrag}: ${formatAmount(report.cost_drag)} USDT (${t.leaderBaseline}: ${formatAmount(report.baseline_pnl)} USDT)`;
  }
  if (Number(report?.rejected) > 0) {
    const reasons = Object.entries(t.reasons || {})
      .filter(([key]) => report.rejections?.[key] > 0)
      .map(([key, label]) => `${label}: ${report.rejections[key]}`);
    lines.push([`${report.rejected} ${t.rejected}`, ...reasons].join(" · "));
  }
  if (quotes && t.delay && Number.isInteger(report.follower_delay_seconds)) {
    const locale = t === COPY.uk ? "uk" : "en";
    const seconds = new Intl.NumberFormat(locale, { style: "unit", unit: "second" }).format(report.follower_delay_seconds);
    lines.push(`${t.delay}: ${seconds}`);
  }
  if (quotes && report.copied === 0 && t.noCopies) lines.unshift(t.noCopies);
  lines.push(quotes ? (t.copyModelQuotes || t.copyModel) : t.copyModel);
  return lines;
}

const SYSTEM_TIMERS = Object.freeze({
  setInterval: (...args) => globalThis.setInterval(...args),
  clearInterval: (...args) => globalThis.clearInterval(...args),
  now: () => Date.now()
});

// Indeterminate progress for a request that reports no completion percentage: the browser's own
// <progress> without a value plus the one fact the UI really knows, the time elapsed. It never
// claims a stage or a percentage. Returns the nodes to show and a function that stops the clock.
function copyProgress(document, t, locale, timers) {
  const bar = element(document, "progress", null, "trading-progress-bar");
  bar.setAttribute("aria-label", t.copying);
  const label = element(document, "p", t.copying, "trading-progress-label");
  const elapsed = element(document, "p", null, "trading-progress-elapsed");
  // A ticking counter must not be re-announced every second by the surrounding live region.
  elapsed.setAttribute("aria-live", "off");
  const language = String(locale).toLowerCase().startsWith("uk") ? "uk" : "en";
  const seconds = new Intl.NumberFormat(language, { style: "unit", unit: "second" });
  const minutes = new Intl.NumberFormat(language, { style: "unit", unit: "minute" });
  // The simulation may run for minutes as a background job, so long waits read as "2 min 5 sec".
  const format = (total) => (total >= 60 ? `${minutes.format(Math.floor(total / 60))} ${seconds.format(total % 60)}` : seconds.format(total));
  const started = timers.now();
  const tick = () => { elapsed.textContent = `${t.elapsed}: ${format(Math.max(0, Math.floor((timers.now() - started) / 1000)))}`; };
  tick();
  const handle = timers.setInterval(tick, 1000);
  return { nodes: [bar, label, elapsed], stop: () => timers.clearInterval(handle) };
}

function copyControl(document, transport, t, trader, copyOptions, locale, timers) {
  const box = element(document, "div", null, "trading-copy");
  const button = element(document, "button", t.copy, "trading-copy-action");
  button.type = "button";
  const output = element(document, "div", null, "trading-copy-result");
  output.setAttribute("aria-live", "polite");
  box.append(button, output);
  let busy = false;
  button.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    button.disabled = true;
    const progress = copyProgress(document, t, locale, timers);
    output.setAttribute("aria-busy", "true");
    output.replaceChildren(...progress.nodes);
    try {
      const report = await transport.copyTrading({ uniqueCode: trader.unique_code, options: copyOptions() });
      if (report?.pricing !== "quotes") throw new Error(t.quoteError);
      const nodes = copySummary(report, t).map((line) => element(document, "p", line));
      const trades = tradeDetails(document, report, t);
      // The model note stays the last paragraph; the trade list sits right before it.
      if (trades) nodes.splice(nodes.length - 1, 0, trades);
      output.replaceChildren(...nodes);
    } catch (error) {
      output.replaceChildren(element(document, "p", String(error?.message || error)));
    } finally {
      progress.stop();
      output.setAttribute("aria-busy", "false");
      button.disabled = false;
      busy = false;
    }
  });
  return box;
}

function mountLeaderboard(document, transport, t, locale, timers) {
  const section = element(document, "section", null, "trading-leaders");
  const heading = element(document, "h3", t.leaders);
  const methodology = element(document, "details");
  methodology.append(element(document, "summary", t.methodology), element(document, "p", t.leadersHint, "trading-hint"));
  section.append(heading, methodology);
  const form = element(document, "form", null, "trading-form");
  const select = (label, values, text) => {
    const field = element(document, "label", label);
    const input = element(document, "select");
    for (const value of values) {
      const option = element(document, "option", text(value));
      option.value = value;
      input.append(option);
    }
    input.value = values[0];
    field.append(input);
    form.append(field);
    return input;
  };
  const sort = select(t.sort, SORTS, (value) => t.sorts[value]);
  const minLeadDays = select(t.minLeadDays, LEAD_DAYS, (value) => (value ? formatDays(Number(value), locale) : t.anyDays));
  const submit = element(document, "button", t.load, "primary-action");
  submit.type = "submit";
  form.append(submit);
  const status = element(document, "p", null, "trading-status");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  const list = element(document, "ol", null, "trading-leader-list");
  section.append(form);
  const supportsCopy = typeof transport.copyTrading === "function";
  const inputs = [];
  if (supportsCopy) {
    const settings = element(document, "div", null, "trading-form");
    settings.setAttribute("role", "group");
    settings.setAttribute("aria-label", t.settings);
    for (const [name, label, initial] of [
      ["starting_cash", t.startingCash, "100"], ["trade_notional", t.tradeNotional, "10"],
      ["fee_bps", t.fee, "10"], ["slippage_bps", t.slippage, "5"]
    ]) {
      const field = element(document, "label", label);
      const input = element(document, "input");
      input.name = name;
      input.type = "text";
      input.inputMode = "decimal";
      input.value = initial;
      field.append(input);
      settings.append(field);
      inputs.push(input);
    }
    section.append(element(document, "h4", t.settings), settings, element(document, "p", t.sampleSize, "trading-hint"));
  }
  const copyOptions = () => ({
    ...Object.fromEntries(inputs.map((input) => [input.name, input.value.trim().replace(",", ".")])),
    pricing: "quotes", max_positions: "5"
  });
  section.append(status, list);

  let inFlight = false;
  const refresh = async (event) => {
    event?.preventDefault();
    if (inFlight) return;
    inFlight = true;
    sort.disabled = minLeadDays.disabled = submit.disabled = true;
    status.textContent = t.loading;
    list.replaceChildren();
    try {
      // The UI always asks for the first page of 20 (leaderQuery's default limit); hosts may pass a smaller limit.
      const page = await transport.tradingLeaders(leaderQuery({ sort: sort.value, minLeadDays: minLeadDays.value }));
      const traders = Array.isArray(page?.traders) ? page.traders : [];
      for (const trader of traders) {
        const item = element(document, "li", null, "trading-leader");
        item.append(
          element(document, "strong", String(trader.nickname || trader.unique_code || "—")),
          element(document, "p", `${t.ret90}: ${formatPercent(trader.pnl_ratio_90d)} · ${t.pnl90}: ${formatAmount(trader.pnl_90d)} ${trader.margin_currency || "USDT"}`),
          element(document, "p", `${t.winRatio}: ${formatPercent(trader.win_ratio).replace("+", "")} · ${t.leadDays}: ${Number.isInteger(trader.lead_days) ? formatDays(trader.lead_days, locale) : "—"}`),
          element(document, "p", `${t.copiers}: ${trader.copy_traders ?? "—"}/${trader.max_copy_traders ?? "—"} · ${capacityText(trader, t)}`)
        );
        if (supportsCopy && typeof trader.unique_code === "string" && trader.unique_code.trim()) {
          item.append(copyControl(document, transport, t, trader, copyOptions, locale, timers));
        }
        list.append(item);
      }
      status.textContent = traders.length ? `${t.snapshot}: ${String(page.data_version || "—")}` : t.empty;
    } catch (error) {
      // Host transports return user-safe messages (the bot passes only short validation text); shown as text only.
      status.textContent = String(error?.message || error);
    } finally {
      sort.disabled = minLeadDays.disabled = submit.disabled = false;
      inFlight = false;
    }
  };
  form.addEventListener("submit", refresh);
  void refresh();
  return section;
}

function element(document, tag, label, className) {
  const node = document.createElement(tag);
  if (label != null) node.textContent = label;
  if (className) node.className = className;
  return node;
}

// `timers` ({ setInterval, clearInterval, now }) lets a host or a test supply its own clock.
export function mountTradingWorkspace({ document, transport, locale = "en_US", timers = SYSTEM_TIMERS }) {
  if (!document?.createElement) throw new TypeError("document is required");
  if (typeof transport?.tradingLeaders !== "function") return null;
  const t = COPY[String(locale).toLowerCase().startsWith("uk") ? "uk" : "en"];
  const root = element(document, "section", null, "trading-workspace");
  root.hidden = true;
  const header = element(document, "header", null, "trading-header");
  header.append(element(document, "h2", t.title), element(document, "p", t.description));
  root.append(header, mountLeaderboard(document, transport, t, locale, timers));
  return { root };
}
