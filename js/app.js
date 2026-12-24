const DEFAULT_YEAR = DB.byYear[2026] ? 2026 : DB.years[DB.years.length - 1];

const state = {
  degree: "master",
  sortBy: "score", // "score" | "applications"
  year: DEFAULT_YEAR,
  dateIndex: DB.byYear[DEFAULT_YEAR].dates.length - 1,
  expanded: false,
  priorityOnly: false,
  budgetOnly: false
};

/* Обидва перемикачі вимкнені за замовчуванням, тому базовий рейтинг
   показує всі заяви. За потреби користувач може окремо ввімкнути зріз
   1–2 пріоритету та/або бюджетних конкурсних пропозицій. */
function metricSuffix() {
  return (state.budgetOnly ? "Open" : "") + (state.priorityOnly ? "P12" : "");
}

const SUFFIX_TO_LABEL = { "": "", Open: "Budget", P12: "Priority", OpenP12: "BudgetPriority" };

/* підміняє score/applications/applicationsTotal на відповідники обраної
   комбінації фільтрів — решта пайплайну (сортування, рендер, фарбування
   тренду) далі працює з тими самими назвами полів, нічого не знаючи про
   самі перемикачі */
function withFilteredView(rawRows) {
  const suffix = metricSuffix();
  if (!suffix) return rawRows;
  return rawRows.map((r) => ({
    ...r,
    score: r[`score${suffix}`] ?? null,
    applications: r[`applications${suffix}`] ?? 0,
    applicationsTotal: r[`applications${suffix}Total`] ?? 0
  }));
}

/* registry — опційний реєстр (DB.allUniversitiesMeta()) для рядків реальних
   даних, які самі по собі не несуть nameEn (лише плейсхолдер-рядки й
   кураторський демо-2026 мають його прямо на об'єкті) */
function uniName(row, registry) {
  if (getLang() === "crh") return typographicQuotes(transliterateUk(row.name));
  if (getLang() !== "en") return typographicQuotes(row.name);
  if (row.nameEn) return typographicQuotes(row.nameEn);
  const meta = registry && registry.get(row.id);
  return typographicQuotes((meta && meta.nameEn) || row.name);
}

/* значення показника закладу за попередній (щодо year) рік — потрібне,
   щоб пофарбувати цифру в таблиці відносно динаміки рік-до-року; null,
   якщо попереднього року немає в даних або закладу тоді не було в
   рейтингу цього рівня (тоді цифра лишається нейтральною/чорною) */
function prevYearValue(id, degree, metric, year) {
  const yd = DB.byYear[year - 1];
  if (!yd) return null;
  const snap = yd.snapshots[yd.dates[yd.dates.length - 1]];
  const row = (snap[degree] || []).find((r) => r.id === id);
  if (!row) return null;
  const suffix = metricSuffix();
  if (suffix && metric === "applications") return row[`applications${suffix}`] ?? 0;
  return row[metric];
}

/* клас кольору для цифри в рейтингу: зелений — краще, ніж торік,
   червоний — гірше, без класу (нейтрально) — не змінилося або вперше */
function trendClassFor(current, previous) {
  if (current == null || previous == null) return "";
  if (current > previous) return "trend-up";
  if (current < previous) return "trend-down";
  return "";
}

/* заклади освіти, що є в реєстрі (хоч раз траплялись у будь-якому році),
   але відсутні цього року в rows — додаються в кінець списку з
   порожніми даними, відсортовані за назвою */
function placeholderRows(rows, degree) {
  const present = new Set(rows.map((r) => r.id));
  const missing = [...DB.allUniversities(degree).values()].filter((u) => !present.has(u.id));
  return missing
    .map((u) => ({ ...u, score: null, applications: null, rank: null }))
    .sort((a, b) => uniName(a).localeCompare(uniName(b), getLang() === "en" ? "en" : "uk"));
}

/* повертає новий масив, відсортований і проранжований за обраним
   критерієм — сирі дані завжди зберігають ранг за балом, тож для
   сортування за кількістю заяв ранги рахуємо наново */
function sortedRows(rawRows, sortBy) {
  return [...rawRows]
    .sort((a, b) =>
      ((b[sortBy] ?? -Infinity) - (a[sortBy] ?? -Infinity)) ||
      ((b.applications ?? 0) - (a.applications ?? 0)))
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

function fmtDateUA(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString(localeTag(), { day: "2-digit", month: "2-digit", timeZone: "UTC" });
}

function fmtDateShort(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString(localeTag(), { day: "2-digit", month: "2-digit", timeZone: "UTC" });
}

function activeYearData() {
  return DB.byYear[state.year];
}

function snapshotAt(index) {
  const yearData = activeYearData();
  return yearData.snapshots[yearData.dates[index]];
}

function currentSnapshot() {
  return snapshotAt(state.dateIndex);
}

function renderStats(snap, rows) {
  const suffix = metricSuffix();
  const totals = (suffix ? snap[`totalApplications${suffix}`] : snap.totalApplications) || {};
  document.getElementById("stat-submitted").textContent =
    numFmt().format(totals[state.degree] || 0);
  document.getElementById("stat-count").textContent = rows.length;
}

function renderYearSelect() {
  const select = document.getElementById("year-select");
  select.innerHTML = "";
  [...DB.years].reverse().forEach((year) => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    select.appendChild(option);
  });
  select.value = String(state.year);
}

function initYearSelect() {
  document.getElementById("year-select").addEventListener("change", (event) => {
    const year = Number(event.target.value);
    if (!DB.byYear[year] || state.year === year) return;
    state.year = year;
    state.dateIndex = DB.byYear[year].dates.length - 1;
    state.expanded = false;
    render();
  });
}

function renderDateChips() {
  const wrap = document.getElementById("date-chips");
  const yearData = activeYearData();
  wrap.innerHTML = "";

  if (yearData.dates.length <= 1) {
    wrap.style.display = "none";
    return;
  }
  wrap.style.display = "flex";

  yearData.dates.forEach((date, i) => {
    const btn = document.createElement("button");
    btn.className = "date-chip" + (i === state.dateIndex ? " active" : "");
    btn.textContent = i === yearData.dates.length - 1 ? t("year.today") : fmtDateShort(date);
    btn.addEventListener("click", () => {
      state.dateIndex = i;
      render();
    });
    wrap.appendChild(btn);
  });
  const active = wrap.querySelector(".date-chip.active");
  if (active) {
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < wrap.scrollLeft) {
      wrap.scrollLeft = left - 8;
    } else if (right > wrap.scrollLeft + wrap.clientWidth) {
      wrap.scrollLeft = right - wrap.clientWidth + 8;
    }
  }
}

/* ---------- діаграми динаміки по системі в цілому (усі роки) ---------- */

/* останній (нині єдиний підсумковий) знімок конкретного року */
function yearSnapshot(year) {
  const yd = DB.byYear[year];
  return yd.snapshots[yd.dates[yd.dates.length - 1]];
}

/* середня кількість заяв на одну програму з журналістики по всій системі
   за рік і рівень (сума заяв по всіх закладах / сума кількості програм
   по всіх закладах), за всі роки, що є в DB. Середній бал тут навмисно
   не рахуємо — формула конкурсного бала змінювалась рік від року, тож
   безперервна крива по роках була б оманливою (див. методологію) */
function systemWideTrend(degree) {
  const suffix = metricSuffix();
  return DB.years.map((year) => {
    const snap = yearSnapshot(year);
    const rows = snap[degree] || [];
    const totalApps = rows.reduce((s, r) => {
      const v = suffix ? (r[`applications${suffix}Total`] ?? 0) : (r.applicationsTotal ?? r.applications ?? 0);
      return s + v;
    }, 0);
    const totalPrograms = rows.reduce((s, r) => s + (r.programCount ?? (r.applications != null ? 1 : 0)), 0);
    const avgApplicationsPerProgram = totalPrograms > 0 ? totalApps / totalPrograms : null;
    return { year, avgApplicationsPerProgram };
  });
}

/* дволінійний SVG-графік (бакалавр/магістр) по роках для однієї метрики */
function buildSystemChartSVG(bachelorSeries, masterSeries, valueKey) {
  const values = [...bachelorSeries, ...masterSeries].map((d) => d[valueKey]).filter((v) => v != null);
  if (!values.length) return `<div class="chart-empty">${t("empty.noDataDay")}</div>`;

  const w = 640, h = 220, padL = 46, padR = 12, padT = 16, padB = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const range = Math.max(1, max - min);
  const yMin = min - range * 0.1, yMax = max + range * 0.1;
  const years = DB.years;
  const n = years.length;
  const xFor = (i) => padL + (n === 1 ? 0.5 : i / (n - 1)) * (w - padL - padR);
  const yFor = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * (h - padT - padB);
  const baselineY = h - padB;
  const formatValue = (v) => numFmt().format(Math.round(v * 10) / 10);

  function pathFor(series) {
    let d = "";
    let started = false;
    series.forEach((point, i) => {
      const v = point[valueKey];
      if (v == null) { started = false; return; }
      d += `${started ? "L" : "M"}${xFor(i).toFixed(1)},${yFor(v).toFixed(1)} `;
      started = true;
    });
    return d.trim();
  }

  function dotsFor(series, cls, label) {
    return series.map((point, i) => {
      const v = point[valueKey];
      if (v == null) return "";
      const cx = xFor(i).toFixed(1), cy = yFor(v).toFixed(1);
      const tooltipText = `${label} · ${point.year}: ${formatValue(v)}`;
      return `
        <circle class="${cls}" cx="${cx}" cy="${cy}" r="4"></circle>
        <circle class="chart-dot-hit" cx="${cx}" cy="${cy}" r="11" tabindex="0" role="img" aria-label="${escapeAttr(tooltipText)}" data-tooltip="${escapeAttr(tooltipText)}"></circle>
      `;
    }).join("");
  }

  const labels = years.map((y, i) =>
    `<text class="chart-axis-label" x="${xFor(i).toFixed(1)}" y="${h - 8}" text-anchor="middle">${y}</text>`
  ).join("");

  const yAxis = buildYAxisSVG(yMin, yMax, { w, h, padL, padR, padT, padB, formatValue });

  const baseline = `<line class="chart-baseline" x1="${padL}" y1="${baselineY}" x2="${w - padR}" y2="${baselineY}" />`;
  const bachelorLabel = t("degree.bachelor");
  const masterLabel = t("degree.master");

  return `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img">
      ${yAxis}
      ${baseline}
      <path class="chart-line chart-line-all" d="${pathFor(bachelorSeries)}" fill="none" />
      <path class="chart-line chart-line-compare" d="${pathFor(masterSeries)}" fill="none" />
      ${dotsFor(bachelorSeries, "chart-dot-all", bachelorLabel)}
      ${dotsFor(masterSeries, "chart-dot-compare", masterLabel)}
      ${labels}
    </svg>
  `;
}

function renderSystemChartLegend(containerId) {
  document.getElementById(containerId).innerHTML = `
    <span class="chart-legend-item" style="color:var(--accent-dark)"><span class="chart-legend-swatch" style="background:var(--accent-dark)"></span>${t("degree.bachelor")}</span>
    <span class="chart-legend-item" style="color:var(--ink-soft)"><span class="chart-legend-swatch" style="background:var(--ink-soft)"></span>${t("degree.master")}</span>
  `;
}

function renderSystemCharts() {
  const bachelorTrend = systemWideTrend("bachelor");
  const masterTrend = systemWideTrend("master");
  const yearVars = { from: DB.years[0], to: DB.years[DB.years.length - 1] };

  const labelSuffix = SUFFIX_TO_LABEL[metricSuffix()];
  document.getElementById("system-chart-apps-title").textContent =
    t(`systemChart.appsTitle${labelSuffix}`, yearVars);
  document.getElementById("system-chart-apps").innerHTML = buildSystemChartSVG(bachelorTrend, masterTrend, "avgApplicationsPerProgram");
  renderSystemChartLegend("system-chart-apps-legend");
}

function render() {
  updateFiltersSummaryLater();
  const yearData = activeYearData();
  const snap = currentSnapshot();
  /* Попередній знімок без додаткових розбивок: ховаємо перемикачі й
     скидаємо їх, щоб рейтинг показував усі заяви коректно. */
  const isPreliminary = !!snap.preliminary;
  const filtersRow = document.querySelector(".priority-row");
  if (filtersRow) filtersRow.style.display = isPreliminary ? "none" : "";
  if (isPreliminary && (state.budgetOnly || state.priorityOnly)) {
    state.budgetOnly = false;
    state.priorityOnly = false;
    const pt = document.getElementById("priority-toggle-input"); if (pt) pt.checked = false;
    const bt = document.getElementById("budget-toggle-input"); if (bt) bt.checked = false;
  }
  const rawRows = withFilteredView(snap[state.degree]);
  const rows = sortedRows(rawRows, state.sortBy);
  const displayRows = [...rows, ...placeholderRows(rows, state.degree)];
  const uniRegistry = DB.allUniversitiesMeta();
  const isFinal = !!snap.final || state.year !== DB.currentYear;
  const minApps = DB.minApplications[state.degree];

  const labelSuffix = SUFFIX_TO_LABEL[metricSuffix()];
  // Підпис без фільтрів для підсумкових даних не показуємо (рішення власника, 20.11.2026);
  // підписи з увімкненими фільтрами й «Станом на…» лишаються — вони пояснюють, що саме видно.
  const captionEl = document.getElementById("caption");
  const hideCaption = isFinal && labelSuffix === "";
  captionEl.hidden = hideCaption;
  captionEl.textContent = hideCaption ? "" : isFinal
    ? t(`caption.final${labelSuffix}`, { year: state.year, minApps })
    : t(`caption.live${labelSuffix}`, { date: fmtDateUA(snap.date), minApps });

  document.getElementById("card-subtitle").textContent =
    `${t(state.degree === "bachelor" ? "degree.bachelorLabel" : "degree.masterLabel")} · ${state.year}`;

  document.getElementById("th-score").classList.toggle("sort-active", state.sortBy === "score");
  document.getElementById("th-apps").classList.toggle("sort-active", state.sortBy === "applications");

  renderStats(snap, rows);

  const VISIBLE_ROWS = 5;
  const tbody = document.getElementById("rank-body");
  tbody.innerHTML = "";

  if (!displayRows.length) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">${t("empty.noDataDay")}</div></td></tr>`;
  } else {
    const visible = state.expanded ? displayRows : displayRows.slice(0, VISIBLE_ROWS);
    for (const r of visible) {
      const prevApps = r.applications != null ? prevYearValue(r.id, state.degree, "applications", state.year) : null;
      const appsCls = trendClassFor(r.applications, prevApps);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><div class="rank">${r.rank || "—"}</div></td>
        <td>
          <a class="univ-cell" href="${uniHref(r.id)}">
            <div class="univ-name">${uniName(r, uniRegistry)}</div>
          </a>
        </td>
        <td class="num"><div class="score">${r.score != null ? r.score.toFixed(1) : "—"}</div></td>
        <td class="num"><div class="applications ${appsCls}">${r.applications != null ? numFmt().format(r.applications) : "—"}</div></td>
      `;
      tbody.appendChild(tr);
    }
  }

  const showAllBtn = document.getElementById("show-all");
  if (displayRows.length > VISIBLE_ROWS) {
    showAllBtn.style.display = "block";
    showAllBtn.textContent = state.expanded
      ? t("showAll.collapse")
      : t("showAll.expand", { n: displayRows.length });
  } else {
    showAllBtn.style.display = "none";
  }

  renderYearSelect();
  renderDateChips();
}

/* позиціонує повзунок-індикатор по фактичних пікселях активної кнопки —
   ширини вкладок нерівні між мовами (напр. "Bachelor's" довше за
   "Бакалавр"), тож фіксовані 50%/translateX тут не підходять */
function syncIndicator(indicator, activeBtn) {
  if (!indicator || !activeBtn) return;
  indicator.style.left = `${activeBtn.offsetLeft}px`;
  indicator.style.width = `${activeBtn.offsetWidth}px`;
}

function initTabs() {
  const indicator = document.getElementById("tabs-indicator");
  const buttons = [...document.querySelectorAll("[data-degree]")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.degree = btn.dataset.degree;
      state.expanded = false;
      buttons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      syncIndicator(indicator, btn);
      render();
    });
  });
  syncIndicator(indicator, buttons.find((b) => b.classList.contains("active")));
}

function initSortTabs() {
  const indicator = document.getElementById("sort-tabs-indicator");
  const buttons = [...document.querySelectorAll("[data-sort]")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sortBy = btn.dataset.sort;
      buttons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      syncIndicator(indicator, btn);
      render();
    });
  });
  syncIndicator(indicator, buttons.find((b) => b.classList.contains("active")));
}

function resyncIndicators() {
  syncIndicator(document.getElementById("tabs-indicator"), document.querySelector("#tabs .pill.active"));
  syncIndicator(document.getElementById("sort-tabs-indicator"), document.querySelector("#sort-tabs .pill.active"));
}

function initPriorityToggle() {
  const input = document.getElementById("priority-toggle-input");
  if (!input) return;
  input.addEventListener("change", () => {
    state.priorityOnly = input.checked;
    state.expanded = false;
    render();
    renderSystemCharts();
  });
}

function initBudgetToggle() {
  const input = document.getElementById("budget-toggle-input");
  if (!input) return;
  input.addEventListener("change", () => {
    state.budgetOnly = input.checked;
    state.expanded = false;
    render();
    renderSystemCharts();
  });
}

function initShowAll() {
  document.getElementById("show-all").addEventListener("click", () => {
    state.expanded = !state.expanded;
    render();
  });
}

/* пошук закладу освіти на головній: datalist з усіма відомими назвами
   (обидва рівні, усі роки) — вибір зі списку чи Enter на точному
   збігу назви переходить на сторінку закладу */
function renderUniSearchOptions() {
  const datalist = document.getElementById("uni-search-list");
  if (!datalist) return;
  const lang = getLang();
  const items = [...DB.allUniversitiesMeta().values()]
    .map((u) => ({ id: u.id, name: typographicQuotes(localizedUniName(u.name, u.nameEn)) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang === "en" ? "en" : "uk"));
  datalist.innerHTML = items.map((it) => `<option value="${it.name.replace(/"/g, "&quot;")}"></option>`).join("");
}

function updateFiltersSummaryLater() { Promise.resolve().then(updateFiltersSummary); }

/* Усі фільтри згорнуто під одну кнопку «Фільтри», щоб рейтинг починався з першого екрана.
   На кнопці — короткий підсумок поточного вибору. */
function updateFiltersSummary() {
  const el = document.getElementById("filters-summary");
  if (!el) return;
  const extra = (state.priorityOnly ? 1 : 0) + (state.budgetOnly ? 1 : 0);
  el.textContent = `${state.year} · ${t("degree." + state.degree)}${extra ? ` · +${extra}` : ""}`;
}

function initFiltersPanel() {
  const btn = document.getElementById("filters-btn");
  const panel = document.getElementById("filters-panel");
  if (!btn || !panel) return;
  btn.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.classList.toggle("is-open", open);
    if (open) resyncIndicators();
  });
}

function initUniSearch() {
  const input = document.getElementById("uni-search");
  if (!input) return;

  function go() {
    const value = input.value.trim().toLowerCase();
    if (!value) return;
    const match = [...DB.allUniversitiesMeta().values()].find((u) => {
      const rawName = localizedUniName(u.name, u.nameEn);
      return typographicQuotes(rawName).toLowerCase() === value || rawName.toLowerCase() === value;
    });
    if (match) location.href = uniHref(match.id);
  }

  input.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  input.addEventListener("change", go);
}

function boot() {
  initYearSelect();
  initTabs();
  initSortTabs();
  initPriorityToggle();
  initBudgetToggle();
  initShowAll();
  initUniSearch();
  initFiltersPanel();
  window.onLangChange = () => { render(); resyncIndicators(); renderSystemCharts(); renderUniSearchOptions(); };
  window.addEventListener("edbo-data-updated", () => { render(); resyncIndicators(); renderSystemCharts(); renderUniSearchOptions(); });
  render();
  renderUniSearchOptions();
  renderSystemCharts();
  initChartTooltips();
}

Promise.all([realDataReady, window.siteContentReady]).then(([dataOk]) => {
  // Без повних справжніх даних нічого не малюємо: на сторінці лишаються цифри, записані під час збірки.
  if (dataOk) boot();
  document.documentElement.dataset.ready = dataOk ? "real" : "failed";
});
