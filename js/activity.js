/* ===== ACTIVITY / DASHBOARD ===== */

const CONSISTENCY_UP = "#22c55e";
const CONSISTENCY_DOWN = "#ef4444";
let ACTIVITY_RANGE = 14;

const tooltip = document.createElement("div");
tooltip.className = "activity-tooltip";
document.body.appendChild(tooltip);

function getStat(type, range) {
  const stats = getLS("stats", {});
  const s = stats[type] || {};
  const now = new Date();
  const limit = range === "daily" ? 1 : range === "weekly" ? 7 : 30;

  return Object.entries(s).reduce((sum, [d, c]) => {
    if ((now - new Date(d)) / 86400000 < limit) sum += c;
    return sum;
  }, 0);
}

function updateDashboard() {
  const range = document.querySelector("input[name=dashRange]:checked").value;
  document.getElementById("dashLc").textContent = getStat("lc", range);
  document.getElementById("dashGfg").textContent = getStat("gfg", range);
}

function logStat(type) {
  const stats = getLS("stats", {});
  const d = todayKey();
  const hour = new Date().getHours();

  stats[type] ??= {};
  stats[type][d] = (stats[type][d] || 0) + 1;

  stats._hours ??= {};
  stats._hours[hour] = (stats._hours[hour] || 0) + 1;

  localStorage.setItem("stats", JSON.stringify(stats));
  updateDashboard();
}

function setActivityRange(days) {
  ACTIVITY_RANGE = days;

  document.querySelectorAll(".activity-range button")
    .forEach(b => b.classList.remove("active"));

  event.target.classList.add("active");
  renderActivityChart();
}

function getDailyTotals(days) {
  const stats = getLS("stats", {});
  const data = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);

    const problems = stats.lc?.[key] || 0;
    const topics = stats.gfg?.[key] || 0;

    data.push({ date: key, total: problems + topics, problems, topics });
  }
  return data;
}

function calculateStreak() {
  const stats = getLS("stats", {});
  let streak = 0;

  for (let i = 0; ; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);

    const total = (stats.lc?.[key] || 0) + (stats.gfg?.[key] || 0);
    if (total === 0) break;
    streak++;
  }
  return streak;
}

function getBestDay() {
  const stats = getLS("stats", {});
  let best = { count: 0, date: null };

  ["lc", "gfg"].forEach(type => {
    Object.entries(stats[type] || {}).forEach(([d, c]) => {
      if (c > best.count) best = { count: c, date: d };
    });
  });

  return best;
}

function mostActiveHour() {
  const stats = getLS("stats", {});
  const h = stats._hours || {};

  const peak = Object.entries(h).sort((a, b) => b[1] - a[1])[0];
  return peak ? `${peak[0]}:00–${+peak[0] + 1}:00` : "N/A";
}

function renderActivityMeta() {
  const meta = document.getElementById("activityMeta");
  const streak = calculateStreak();
  const best = getBestDay();

  meta.innerHTML = `
    <span>🔥 ${streak}-day streak</span>
    <span>🏆 Best: ${best.count} (${best.date || "—"})</span>
    <span>⏰ Peak: ${mostActiveHour()}</span>
  `;
}

/* ===== CHART DRAWING ===== */

function drawGrid(ctx, steps = 4) {
  const { width: w, height: h } = ctx.canvas;
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;

  for (let i = 1; i <= steps; i++) {
    const y = (h / steps) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawXAxis(ctx, labels) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "10px system-ui";

  labels.forEach((l, i) => {
    if (i % Math.ceil(labels.length / 6) !== 0) return;
    const x = (i / (labels.length - 1)) * w;
    ctx.fillText(l.slice(5), x - 10, h - 2);
  });
}

function drawSmoothLine(ctx, arr, color, dashed = false) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const max = Math.max(...arr, 1);

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.setLineDash(dashed ? [6, 4] : []);

  arr.forEach((v, i) => {
    const x = (i / (arr.length - 1)) * w;
    const y = h - (v / max) * (h - 20) - 10;

    if (i === 0) ctx.moveTo(x, y);
    else {
      const px = (i - 1) / (arr.length - 1) * w;
      const py = h - (arr[i - 1] / max) * (h - 20) - 10;
      ctx.quadraticCurveTo(px, py, x, y);
    }
  });

  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPoints(ctx, arr, color) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const max = Math.max(...arr, 1);

  arr.forEach((v, i) => {
    if (v === 0) return;

    const x = (i / (arr.length - 1)) * w;
    const y = h - (v / max) * (h - 20) - 10;

    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function fillArea(ctx, arr, color) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const max = Math.max(...arr, 1);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + "55");
  grad.addColorStop(1, "transparent");

  ctx.beginPath();
  arr.forEach((v, i) => {
    const x = (i / (arr.length - 1)) * w;
    const y = h - (v / max) * (h - 20) - 10;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function renderActivityChart() {
  const canvas = document.getElementById("activityChart");
  const ctx = canvas.getContext("2d");

  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const data = getDailyTotals(ACTIVITY_RANGE);

  const problems = data.map(d => d.problems);
  const topics = data.map(d => d.topics);
  const labels = data.map(d => d.date);

  const avg = data.map((_, i, a) =>
    Math.round(
      a.slice(Math.max(0, i - 2), i + 1)
        .reduce((s, x) => s + x.total, 0) / Math.min(3, i + 1)
    )
  );

  let avgColor = CONSISTENCY_UP;
  if (avg.length >= 2 && avg[avg.length - 1] < avg[avg.length - 2]) {
    avgColor = CONSISTENCY_DOWN;
  }

  let start = null;

  function animate(ts) {
    if (!start) start = ts;
    const p = Math.min((ts - start) / 600, 1);
    const t = easeOut(p);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx);

    const slice = arr => arr.map(v => Math.round(v * t));

    fillArea(ctx, slice(problems), "#facc15");
    drawSmoothLine(ctx, slice(problems), "#facc15");
    drawSmoothLine(ctx, slice(topics), "#38bdf8");
    drawSmoothLine(ctx, slice(avg), avgColor, true);

    drawPoints(ctx, slice(problems), "#facc15");
    drawPoints(ctx, slice(topics), "#38bdf8");

    drawXAxis(ctx, labels);

    if (p < 1) requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
  renderActivityMeta();
  renderHourHeatmap();
}

function renderHourHeatmap() {
  const canvas = document.getElementById("hourHeatmap");
  const ctx = canvas.getContext("2d");

  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const hours = getLS("stats", {})._hours || {};
  const max = Math.max(...Object.values(hours), 1);
  const cellW = canvas.width / 24;

  for (let h = 0; h < 24; h++) {
    const v = hours[h] || 0;
    const intensity = v / max;

    ctx.fillStyle = `rgba(250,204,21,${0.15 + intensity * 0.7})`;
    ctx.fillRect(h * cellW, 0, cellW - 1, canvas.height);

    if (h % 4 === 0) {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "9px system-ui";
      ctx.fillText(h, h * cellW + 2, canvas.height - 2);
    }
  }
}
