const state = { degree: location.hash === "#master" || new URLSearchParams(location.search).get("degree") === "master" ? "master" : "bachelor", compareIds: [null, null], secondCompareVisible: false };

/* ЛОГОТИПИ ЗАКЛАДІВ — щоб повернути кольорові кола з ініціалами як було,
   просто зміни SHOW_INSTITUTION_LOGOS на false (нижче) і нічого більше
   чіпати не треба: мапа INSTITUTION_LOGOS і код рендеру лишаються на
   місці, просто перестають використовуватись.
   Джерело зображень — Вікіпедія (uk.wikipedia.org), пряме посилання на
   файл на upload.wikimedia.org. Охоплює заклади з рейтингу 2025 року;
   заклад без запису тут показує звичайне кольорове коло з ініціалами. */
const SHOW_INSTITUTION_LOGOS = true;
const INSTITUTION_LOGOS = {
  "edbo6540": "https://commons.wikimedia.org/wiki/Special:FilePath/Udfsu.png?width=200",
  "donnu": "https://commons.wikimedia.org/wiki/Special:FilePath/Donetsk_National_University.png?width=200",
  "edbo109": "https://commons.wikimedia.org/wiki/Special:FilePath/Gerb_zu_edu_ua.gif?width=200",
  "edbo171": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9B%D0%BE%D0%B3%D0%BE_%D0%97%D0%A3%D0%9D%D0%A3_-_%D1%84%D0%BE%D0%BD.png?width=200",
  "edbo178": "https://commons.wikimedia.org/wiki/Special:FilePath/Kamianets-Podilskyi_Ukrainian_State_University_logo.png?width=200",
  "edbo308": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9A%D0%9D%D0%A3%D0%9A%D0%86%D0%9C.svg?width=200",
  "knu": "https://commons.wikimedia.org/wiki/Special:FilePath/KNU_logo.svg?width=200",
  "edbo36": "https://commons.wikimedia.org/wiki/Special:FilePath/National_Mining_University%2C_Dnipropetrovsk_logo.png?width=200",
  "naukma": "https://commons.wikimedia.org/wiki/Special:FilePath/NaUKMA_sym.png?width=200",
  "edbo97": "https://commons.wikimedia.org/wiki/Special:FilePath/Nulp_logo_ukr.svg?width=200",
  "edbo192": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%93%D0%B5%D1%80%D0%B1_%D0%9D%D0%A3%D0%9E%D0%AE%D0%90.jpg?width=200",
  "edbo7208": "https://commons.wikimedia.org/wiki/Special:FilePath/KAI_logo.svg?width=200",
  "edbo7": "https://commons.wikimedia.org/wiki/Special:FilePath/GERB_NUBIP_color.svg?width=200",
  "edbo9": "https://commons.wikimedia.org/wiki/Special:FilePath/LogoNUWM.png?width=200",
  "edbo155": "https://commons.wikimedia.org/wiki/Special:FilePath/Coat_of_arms_of_Nizhyn_Gogol_State_University_(in_Ukrainian).png?width=200",
  "onu": "https://commons.wikimedia.org/wiki/Special:FilePath/Odesa_University.png?width=200",
  "edbo249": "https://commons.wikimedia.org/wiki/Special:FilePath/MAUP_horizontal.svg?width=200",
  "sumdu": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%A1%D1%83%D0%BC%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D0%B4%D0%B5%D1%80%D0%B6%D0%B0%D0%B2%D0%BD%D0%B8%D0%B9_%D1%83%D0%BD%D1%96%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82.png?width=200",
  "npu": "https://commons.wikimedia.org/wiki/Special:FilePath/National_Pedagogical_Dragomanov_University.jpg?width=200",
  "edbo340": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%95%D0%BC%D0%B1%D0%BB%D0%B5%D0%BC%D0%B0_%D0%A3%D0%BD%D1%96%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D1%83_%D0%93%D1%80%D0%B8%D0%B3%D0%BE%D1%80%D1%96%D1%8F_%D0%A1%D0%BA%D0%BE%D0%B2%D0%BE%D1%80%D0%BE%D0%B4%D0%B8_%D0%B2_%D0%9F%D0%B5%D1%80%D0%B5%D1%8F%D1%81%D0%BB%D0%B0%D0%B2%D1%96.png?width=200",
  "karazin": "https://commons.wikimedia.org/wiki/Special:FilePath/Etalon-big.jpg?width=200",
  "cnu": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%93%D0%B5%D1%80%D0%B1_%D0%A7%D0%B5%D1%80%D0%BA%D0%B0%D1%81%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BD%D0%B0%D1%86%D1%96%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE%D0%B3%D0%BE_%D1%83%D0%BD%D1%96%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D1%83_%D1%96%D0%BC._%D0%91._%D0%A5%D0%BC%D0%B5%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE.jpg?width=200",
  "chnu": "https://commons.wikimedia.org/wiki/Special:FilePath/Chernivtsi_National_University_arms.png?width=200",
  "ucu": "https://commons.wikimedia.org/wiki/Special:FilePath/UkrainianCatholicUniversitylogo.png?width=200"
};

// Чи є заклад у даних цього рівня хоч за один рік. Реєстр js/data.js містить і демо-список,
// тож без перевірки УКУ чи НаУКМА відкривалися б на порожній вкладці «Бакалавр».
function hasRows(id, degree) {
  return DB.years.some((year) => (yearSnapshot(year)[degree] || []).some((r) => r.id === id));
}

function findUniMeta(id) {
  const src = DB.allUniversitiesMeta().get(id);
  if (!src) return null;
  const name = typographicQuotes(localizedUniName(src.name, src.nameEn));
  const short = getLang() === "en" ? (src.shortEn || src.short) : getLang() === "crh" ? transliterateUk(src.short) : src.short;
  return { id, name, short, hue: src.hue, hasBachelor: hasRows(id, "bachelor"), hasMaster: hasRows(id, "master") };
}

/* показує лого закладу (якщо є в INSTITUTION_LOGOS і прапорець увімкнено),
   інакше — кольорове коло з ініціалами, як і раніше. Якщо картинка не
   завантажилась (зламане посилання, недоступність Вікіпедії тощо) —
   для цього конкретного закладу автоматично повертаємось до кола з
   ініціалами, не ламаючи сторінку. */
function renderUniLogo(meta) {
  const logoEl = document.getElementById("uni-logo");
  logoEl.innerHTML = "";

  function showInitials() {
    logoEl.style.background = `hsl(${meta.hue} 62% 46%)`;
    logoEl.textContent = meta.short.slice(0, 2).toUpperCase();
  }

  const logoUrl = SHOW_INSTITUTION_LOGOS ? INSTITUTION_LOGOS[meta.id] : null;
  if (!logoUrl) {
    showInitials();
    return;
  }

  logoEl.style.background = "";
  const img = document.createElement("img");
  img.className = "uni-hero-logo-img";
  img.alt = "";
  img.src = logoUrl;
  img.addEventListener("error", showInitials);
  logoEl.appendChild(img);
}

function allUniMetas() {
  const registry = DB.allUniversitiesMeta();
  return [...registry.keys()].map(findUniMeta).sort((a, b) => a.name.localeCompare(b.name, getLang() === "en" ? "en" : "uk"));
}

/* останній (актуальний) знімок конкретного року — для 2026 це найновіший
   день кампанії, для минулих років — єдиний підсумковий знімок */
function yearSnapshot(year) {
  const yd = DB.byYear[year];
  return yd.snapshots[yd.dates[yd.dates.length - 1]];
}

function buildTrend(id, degree) {
  return DB.years.map((year) => {
    const snap = yearSnapshot(year);
    const row = (snap[degree] || []).find((r) => r.id === id) || null;
    return { year, row };
  });
}

/* series: [{ getVal(t)->number|null, lineClass, dotClass, label }] — до 2 ліній на графіку.
   formatValue — форматування чисел і на осі Y, і в підказках (бал: 178.4, заяви: 1 234) */
function buildChartSVG(trend, series, formatValue = (v) => v.toFixed(1)) {
  const values = [];
  trend.forEach((t) => series.forEach((s) => {
    const v = s.getVal(t);
    if (v != null) values.push(v);
  }));
  if (!values.length) return `<div class="chart-empty">${t("uni.noChartData")}</div>`;

  const w = 640, h = 220, padL = 46, padR = 12, padT = 16, padB = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const range = Math.max(1, max - min);
  const yMin = min - range * 0.15, yMax = max + range * 0.15;
  const n = trend.length;
  const xFor = (i) => padL + (n === 1 ? 0.5 : i / (n - 1)) * (w - padL - padR);
  const yFor = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * (h - padT - padB);

  function pathFor(getVal) {
    let d = "";
    let started = false;
    trend.forEach((t, i) => {
      const v = getVal(t);
      if (v == null) { started = false; return; }
      d += `${started ? "L" : "M"}${xFor(i).toFixed(1)},${yFor(v).toFixed(1)} `;
      started = true;
    });
    return d.trim();
  }

  function dotsFor(getVal, cls, label) {
    return trend.map((t, i) => {
      const v = getVal(t);
      if (v == null) return "";
      const cx = xFor(i).toFixed(1);
      const cy = yFor(v).toFixed(1);
      const tooltipText = label ? `${label} · ${t.year}: ${formatValue(v)}` : `${t.year}: ${formatValue(v)}`;
      return `
        <circle class="${cls}" cx="${cx}" cy="${cy}" r="4"></circle>
        <circle class="chart-dot-hit" cx="${cx}" cy="${cy}" r="11" tabindex="0" role="img" aria-label="${escapeAttr(tooltipText)}" data-tooltip="${escapeAttr(tooltipText)}"></circle>
      `;
    }).join("");
  }

  const labels = trend.map((t, i) =>
    `<text class="chart-axis-label" x="${xFor(i).toFixed(1)}" y="${h - 8}" text-anchor="middle">${t.year}</text>`
  ).join("");

  const yAxis = buildYAxisSVG(yMin, yMax, { w, h, padL, padR, padT, padB, formatValue });

  const baseline = `<line class="chart-baseline" x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" />`;

  const paths = series.map((s) => {
    const d = pathFor(s.getVal);
    return d ? `<path class="chart-line ${s.lineClass}" d="${d}" fill="none" />` : "";
  }).join("");

  const dots = series.map((s) => dotsFor(s.getVal, s.dotClass, s.label)).join("");

  return `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="${t("uni.chartAriaLabel")}">
      ${yAxis}
      ${baseline}
      ${paths}
      ${dots}
      ${labels}
    </svg>
  `;
}

/* заповнює один <select> порівняння, виключаючи основний заклад і той,
   що вже обраний у ІНШОМУ слоті порівняння (щоб не можна було обрати
   той самий заклад двічі) */
function renderCompareSelect(slot, meta) {
  const select = document.getElementById(`compare-select-${slot}`);
  if (!select) return;
  const otherSlotId = state.compareIds[1 - slot];
  const current = state.compareIds[slot];
  select.innerHTML = `<option value="">${t("uni.compareNone")}</option>`;
  allUniMetas()
    .filter((u) => u.id !== meta.id && u.id !== otherSlotId && (state.degree === "bachelor" ? u.hasBachelor : u.hasMaster))
    .forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = u.name;
      select.appendChild(opt);
    });
  select.value = current && [...select.options].some((o) => o.value === current) ? current : "";
  if (select.value !== current) state.compareIds[slot] = select.value || null;
}

function renderCompareOptions(meta) {
  renderCompareSelect(0, meta);
  renderCompareSelect(1, meta);

  const row1 = document.getElementById("compare-row-1");
  const addBtn = document.getElementById("add-compare-btn");
  const showRow1 = state.secondCompareVisible || state.compareIds[1] != null;
  row1.style.display = showRow1 ? "flex" : "none";
  addBtn.textContent = showRow1 ? t("uni.removeCompare") : t("uni.addCompare");
}

function renderComparePanel(meta, trend, compareMetas, compareTrends) {
  const panel = document.getElementById("compare-panel");
  if (!compareMetas.length) {
    panel.style.display = "none";
    panel.innerHTML = "";
    return;
  }
  panel.style.display = "grid";

  function colHTML(m, trendData, isPrimary) {
    const withData = trendData.filter((x) => x.row);
    const latest = [...withData].reverse()[0] || null;
    return `
      <div class="compare-col ${isPrimary ? "is-primary" : ""}">
        <div class="compare-col-name">${m.name}</div>
        <div class="compare-metric"><span>${t("uni.metricRank", { year: latest ? latest.year : "—" })}</span><span>${latest ? "#" + latest.row.rank : "—"}</span></div>
        <div class="compare-metric"><span>${t("table.score")}</span><span>${latest && latest.row.score != null ? latest.row.score.toFixed(1) : "—"}</span></div>
        <div class="compare-metric"><span>${t("table.applications")}</span><span>${latest && latest.row.applications != null ? numFmt().format(latest.row.applications) : "—"}</span></div>
      </div>
    `;
  }

  panel.innerHTML = colHTML(meta, trend, true) +
    compareMetas.map((m, i) => colHTML(m, compareTrends[i], false)).join("");
}

/* короткий аналітичний висновок про динаміку закладу: рахується виключно
   з реальних даних, які вже є в системі (заяви по роках, ранг) — без
   жодних вигаданих фактів про сам заклад.
   Середній бал свідомо НЕ порівнюємо між роками (навіть словами без
   конкретної різниці): формула його розрахунку змінювалась рік від
   року, тож заява на кшталт "бал зріс/впав" була б методологічно
   некоректною — той самий принцип, що й у дисклеймері під графіком
   балу (uni.scoreChartDisclaimer) і в методології. */
function buildAnalysisText(first, latest) {
  if (!first || !latest || first.year === latest.year) {
    return t("uni.analysis.insufficientData");
  }

  const appsPct = first.row.applications > 0
    ? Math.round(((latest.row.applications - first.row.applications) / first.row.applications) * 100)
    : 0;
  let appsSentence;
  if (Math.abs(appsPct) < 3) {
    appsSentence = t("uni.analysis.appsFlat", { value: numFmt().format(latest.row.applications) });
  } else if (appsPct > 0) {
    appsSentence = t("uni.analysis.appsUp", { pct: appsPct, fromVal: numFmt().format(first.row.applications), toVal: numFmt().format(latest.row.applications) });
  } else {
    appsSentence = t("uni.analysis.appsDown", { pct: Math.abs(appsPct), fromVal: numFmt().format(first.row.applications), toVal: numFmt().format(latest.row.applications) });
  }

  const rankDiff = first.row.rank - latest.row.rank; // позитивне значення = покращення (менший ранг = вище місце)
  let rankSentence;
  if (rankDiff === 0) {
    rankSentence = t("uni.analysis.rankSame", { value: latest.row.rank });
  } else if (rankDiff > 0) {
    rankSentence = t("uni.analysis.rankBetter", { from: first.row.rank, to: latest.row.rank });
  } else {
    rankSentence = t("uni.analysis.rankWorse", { from: first.row.rank, to: latest.row.rank });
  }

  return `${appsSentence} ${rankSentence}`;
}

function render() {
  const params = new URLSearchParams(location.search);
  // Готові сторінки /university/<id>/ мають data-uni-id; university.html?id=… — запасний варіант.
  const id = document.body.dataset.uniId || params.get("id");
  const meta = id ? findUniMeta(id) : null;

  if (!meta) {
    document.getElementById("uni-content").style.display = "none";
    document.getElementById("uni-not-found").style.display = "block";
    return;
  }

  // якщо перший синхронний render() пройшов до завантаження реальних
  // історичних даних (не знайшов заклад) — скидаємо стан "не знайдено"
  // після успішного повторного render() з уже підвантаженими даними
  document.getElementById("uni-content").style.display = "";
  document.getElementById("uni-not-found").style.display = "none";

  document.title = getLang() === "uk" ? `${meta.name} — вступ на журналістику, бали та заяви | ПроМедіа` : `${meta.name} — ${t("meta.uniTitleSuffix")}`;
  const description = getLang() === "uk"
    ? `${meta.name}. Середній конкурсний бал та кількість заяв на журналістику за роками за даними ЄДЕБО.`
    : `${meta.name}. ${t("meta.uniDesc")}`;
  document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(el => el.content = description);
  document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(el => el.content = document.title);

  // якщо для обраного рівня немає даних узагалі — переключитись на доступний
  if (state.degree === "master" && !meta.hasMaster) state.degree = "bachelor";
  if (state.degree === "bachelor" && !meta.hasBachelor) state.degree = "master";

  const degreeTabs = document.getElementById("uni-degree-tabs");
  degreeTabs.querySelectorAll("[data-degree]").forEach(button => {
    const selected = button.dataset.degree === state.degree;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  requestAnimationFrame(() => syncIndicator(document.getElementById("uni-degree-indicator"), degreeTabs.querySelector(".pill.active")));
  degreeTabs.style.display = meta.hasBachelor && meta.hasMaster ? "inline-flex" : "none";

  renderUniLogo(meta);
  document.getElementById("uni-name").textContent = meta.name;

  const noteEl = document.getElementById("institution-note");
  const noteText = tRaw(`institutionNotes.${meta.id}`);
  noteEl.style.display = noteText ? "" : "none";
  if (noteText) noteEl.textContent = noteText;

  const trend = buildTrend(meta.id, state.degree);
  const withData = trend.filter((t) => t.row);

  const bestRank = withData.length ? Math.min(...withData.map((t) => t.row.rank)) : null;
  const latest = [...withData].reverse()[0] || null;
  const first = withData[0] || null;

  document.getElementById("uni-best-rank").textContent = bestRank != null ? `#${bestRank}` : "—";
  document.getElementById("uni-current-rank").textContent = latest ? `#${latest.row.rank}` : "—";
  document.getElementById("uni-current-score").textContent = latest && latest.row.score != null ? latest.row.score.toFixed(1) : "—";

  document.getElementById("uni-analysis").textContent = buildAnalysisText(first, latest);

  renderCompareOptions(meta);
  const compareMetas = state.compareIds.map((id) => id && findUniMeta(id)).filter(Boolean);
  const compareTrends = compareMetas.map((m) => buildTrend(m.id, state.degree));
  const COMPARE_STYLES = [
    { lineClass: "chart-line-compare", dotClass: "chart-dot-compare", barClass: "chart-bar-compare", color: "var(--ink-soft)" },
    { lineClass: "chart-line-compare2", dotClass: "chart-dot-compare2", barClass: "chart-bar-compare2", color: "var(--green)" }
  ];

  // об'єднуємо роки основного й усіх порівнюваних закладів в один спільний
  // ряд — спільний для обох графіків (бал і кількість заяв)
  const combined = compareMetas.length
    ? DB.years.map((year, i) => ({
        year,
        row: trend[i].row,
        compareRows: compareTrends.map((ct) => ct[i].row)
      }))
    : null;

  function renderMetricChart(chartId, legendId, metricKey, plainLabel, chartType) {
    const formatValue = metricKey === "applications" ? (v) => numFmt().format(Math.round(v * 10) / 10) : (v) => v.toFixed(1);
    const build = chartType === "bar" ? buildBarChartSVG : buildChartSVG;
    let legendItems, chartHtml;
    if (compareMetas.length) {
      legendItems = [
        { color: "var(--accent-dark)", label: meta.name },
        ...compareMetas.map((m, i) => ({ color: COMPARE_STYLES[i].color, label: m.name }))
      ];
      const series = [
        { getVal: (x) => x.row ? x.row[metricKey] : null, lineClass: "chart-line-all", dotClass: "chart-dot-all", barClass: "chart-bar-all", label: meta.short },
        ...compareMetas.map((m, i) => ({
          getVal: (x) => x.compareRows[i] ? x.compareRows[i][metricKey] : null,
          lineClass: COMPARE_STYLES[i].lineClass,
          dotClass: COMPARE_STYLES[i].dotClass,
          barClass: COMPARE_STYLES[i].barClass,
          label: m.short
        }))
      ];
      chartHtml = build(combined, series, formatValue);
    } else {
      legendItems = [{ color: "var(--accent-dark)", label: plainLabel }];
      chartHtml = build(trend, [
        { getVal: (x) => x.row ? x.row[metricKey] : null, lineClass: "chart-line-all", dotClass: "chart-dot-all", barClass: "chart-bar-all", label: plainLabel }
      ], formatValue);
    }
    document.getElementById(chartId).innerHTML = chartHtml;
    document.getElementById(legendId).innerHTML = legendItems.map((li) => `
      <span class="chart-legend-item" style="color:${li.color}">
        <span class="chart-legend-swatch" style="background:${li.color}"></span>${li.label}
      </span>
    `).join("");
  }

  const compareSubtitle = () => {
    if (!compareMetas.length) return null;
    if (compareMetas.length === 1) return t("uni.compareVs", { a: meta.short, b: compareMetas[0].short });
    return t("uni.compareVsMulti", { a: meta.short, b: compareMetas[0].short, c: compareMetas[1].short });
  };

  document.getElementById("chart-subtitle").textContent = compareSubtitle() || t("uni.subtitlePlain");
  renderMetricChart("chart-wrap", "chart-legend", "score", t("uni.admittedAverage"), "bar");

  document.getElementById("chart-apps-subtitle").textContent = compareSubtitle() || t("uni.appsSubtitlePlain");
  renderMetricChart("chart-wrap-apps", "chart-legend-apps", "applications", t("table.applications"), "line");

  renderComparePanel(meta, trend, compareMetas, compareTrends);

  document.getElementById("uni-table-subtitle").textContent =
    t(state.degree === "bachelor" ? "degree.bachelorLabel" : "degree.masterLabel");

  const tbody = document.getElementById("uni-year-body");
  tbody.innerHTML = "";
  [...trend].reverse().forEach((entry) => {
    const tr = document.createElement("tr");
    if (!entry.row) {
      tr.innerHTML = `
        <td><strong>${entry.year}</strong></td>
        <td class="num" colspan="3"><span class="applications">${t("empty.outOfRanking")}</span></td>
      `;
    } else {
      tr.innerHTML = `
        <td><strong>${entry.year}</strong></td>
        <td class="num"><div class="score">#${entry.row.rank}</div></td>
        <td class="num"><div class="score">${entry.row.score != null ? entry.row.score.toFixed(1) : "—"}</div></td>
        <td class="num"><div class="applications">${entry.row.applications != null ? numFmt().format(entry.row.applications) : "—"}</div></td>
      `;
    }
    tbody.appendChild(tr);
  });
}

/* стовпчикова версія графіка — навмисно без лінії між роками: формула
   конкурсного бала змінювалась рік від року, тож безперервна крива
   натякала б на порівнянність, якої насправді нема (див. методологію).
   Групує до 3 стовпчиків (заклад + до 2 порівнянь) на рік. */
function buildBarChartSVG(trend, series, formatValue = (v) => v.toFixed(1)) {
  const values = [];
  trend.forEach((t) => series.forEach((s) => {
    const v = s.getVal(t);
    if (v != null) values.push(v);
  }));
  if (!values.length) return `<div class="chart-empty">${t("uni.noChartData")}</div>`;

  const w = 640, h = 220, padL = 46, padR = 12, padT = 16, padB = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const range = Math.max(1, max - min);
  const yMin = min - range * 0.15, yMax = max + range * 0.15;
  const n = trend.length;
  const baselineY = h - padB;
  const yFor = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * (h - padT - padB);

  const groupWidth = (w - padL - padR) / n;
  const seriesCount = series.length;
  const barGap = 4;
  const groupPadding = groupWidth * 0.12;
  const barsAreaWidth = Math.max(4, groupWidth - groupPadding * 2 - barGap * (seriesCount - 1));
  const barWidth = Math.max(2, barsAreaWidth / seriesCount);
  const groupStartFor = (i) => padL + i * groupWidth + groupPadding;

  const bars = trend.map((pt, i) => series.map((s, j) => {
    const v = s.getVal(pt);
    if (v == null) return "";
    const barX = groupStartFor(i) + j * (barWidth + barGap);
    const barY = yFor(v);
    const barH = Math.max(0, baselineY - barY);
    const tooltipText = s.label ? `${s.label} · ${pt.year}: ${formatValue(v)}` : `${pt.year}: ${formatValue(v)}`;
    return `
      <rect class="chart-bar ${s.barClass}" x="${barX.toFixed(1)}" y="${barY.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${barH.toFixed(1)}" rx="2"></rect>
      <rect class="chart-dot-hit" x="${barX.toFixed(1)}" y="${padT}" width="${barWidth.toFixed(1)}" height="${(baselineY - padT).toFixed(1)}" tabindex="0" role="img" aria-label="${escapeAttr(tooltipText)}" data-tooltip="${escapeAttr(tooltipText)}"></rect>
    `;
  }).join("")).join("");

  const groupSpan = barWidth * seriesCount + barGap * (seriesCount - 1);
  const labels = trend.map((pt, i) =>
    `<text class="chart-axis-label" x="${(groupStartFor(i) + groupSpan / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle">${pt.year}</text>`
  ).join("");

  const yAxis = buildYAxisSVG(yMin, yMax, { w, h, padL, padR, padT, padB, formatValue });
  const baseline = `<line class="chart-baseline" x1="${padL}" y1="${baselineY}" x2="${w - padR}" y2="${baselineY}" />`;

  return `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="${t("uni.chartAriaLabel")}">
      ${yAxis}
      ${baseline}
      ${bars}
      ${labels}
    </svg>
  `;
}

/* позиціонує повзунок-індикатор по фактичних пікселях активної кнопки —
   ширини вкладок нерівні між мовами, тож фіксовані 50%/translateX не підходять */
function syncIndicator(indicator, activeBtn) {
  if (!indicator || !activeBtn) return;
  indicator.style.left = `${activeBtn.offsetLeft}px`;
  indicator.style.width = `${activeBtn.offsetWidth}px`;
}

function initDegreeTabs() {
  const indicator = document.getElementById("uni-degree-indicator");
  const buttons = [...document.querySelectorAll("#uni-degree-tabs [data-degree]")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.degree = btn.dataset.degree;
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
  syncIndicator(document.getElementById("uni-degree-indicator"), document.querySelector("#uni-degree-tabs .pill.active"));
}

function initCompareSelect() {
  document.getElementById("compare-select-0").addEventListener("change", (e) => {
    state.compareIds[0] = e.target.value || null;
    render();
  });
  document.getElementById("compare-select-1").addEventListener("change", (e) => {
    state.compareIds[1] = e.target.value || null;
    render();
  });
  document.getElementById("add-compare-btn").addEventListener("click", () => {
    if (state.secondCompareVisible) {
      state.secondCompareVisible = false;
      state.compareIds[1] = null;
    } else {
      state.secondCompareVisible = true;
    }
    render();
  });
}

function boot() {
  initDegreeTabs();
  initCompareSelect();
  initChartTooltips();
  window.onLangChange = () => { render(); resyncIndicators(); };
  window.addEventListener("edbo-data-updated", () => { render(); resyncIndicators(); });
  render();
}

Promise.all([realDataReady, window.siteContentReady]).then(([dataOk]) => {
  // Без повних справжніх даних нічого не малюємо: на сторінці лишаються цифри, записані під час збірки.
  if (dataOk) boot();
  document.documentElement.dataset.ready = dataOk ? "real" : "failed";
});
