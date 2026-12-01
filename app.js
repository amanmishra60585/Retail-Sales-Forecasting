const sales = [
  { product: "Wireless Headphones", category: "Electronics", store: "North Store", date: "Dec 28, 2026", units: 128, revenue: "$6,144", status: "Completed" },
  { product: "Classic Cotton Shirt", category: "Fashion", store: "South Store", date: "Dec 28, 2026", units: 96, revenue: "$3,840", status: "Completed" },
  { product: "Organic Coffee Beans", category: "Grocery", store: "Online", date: "Dec 27, 2026", units: 214, revenue: "$4,280", status: "Completed" },
  { product: "Smart Fitness Watch", category: "Electronics", store: "North Store", date: "Dec 27, 2026", units: 72, revenue: "$9,360", status: "Completed" }
];

function renderTable(rows = sales) {
  document.querySelector("#sales-table").innerHTML = rows.map(row => `
    <tr>
      <td>${row.product}</td>
      <td>${row.category}</td>
      <td>${row.store}</td>
      <td>${row.date}</td>
      <td>${row.units}</td>
      <td>${row.revenue}</td>
      <td><span class="status">${row.status}</span></td>
    </tr>
  `).join("");
}

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, width: rect.width, height: rect.height };
}

function drawSparklines() {
  document.querySelectorAll(".sparkline").forEach(el => {
    const values = el.dataset.values.split(",").map(Number);
    const width = el.clientWidth;
    const height = el.clientHeight;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const points = values.map((value, index) => {
      const x = index * (width / (values.length - 1));
      const y = height - 5 - ((value - min) / (max - min || 1)) * (height - 12);
      return `${x},${y}`;
    }).join(" ");

    el.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <polyline points="${points}" fill="none" stroke="#7469ed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  });
}

function drawForecast() {
  const canvas = document.querySelector("#forecast-chart");
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  const left = 38, right = 10, top = 12, bottom = 28;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const actual = [19, 24, 22, 28, 26, 33, 31, 37, 35, 41, 39, 46];
  const forecast = [39, 42, 40, 45, 43, 48, 46, 51, 49, 54, 52, 58];
  const all = actual.concat(forecast);
  const max = 60;

  ctx.font = "9px DM Sans";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i++) {
    const y = top + chartHeight - (i / 4) * chartHeight;
    ctx.strokeStyle = "#edf0f4";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
    ctx.fillStyle = "#a1a6b2";
    ctx.fillText(`${i * 15}K`, left - 8, y);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  labels.forEach((label, i) => {
    const x = left + (i / (labels.length - 1)) * chartWidth;
    ctx.fillStyle = "#a1a6b2";
    ctx.fillText(label, x, height - 18);
  });

  function line(values, color, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    ctx.beginPath();
    values.forEach((value, i) => {
      const x = left + (i / (values.length - 1)) * chartWidth;
      const y = top + chartHeight - (value / max) * chartHeight;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }

  line(actual, "#7166e8");
  line(forecast, "#aaa3f7", [5, 4]);
}

function drawCategory() {
  const canvas = document.querySelector("#category-chart");
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2, cy = height / 2, outer = Math.min(width, height) * 0.44, inner = outer * 0.68;
  const values = [42, 31, 27];
  const colors = ["#7267ef", "#9b94f5", "#c9c5f8"];
  let start = -Math.PI / 2;

  values.forEach((value, i) => {
    const angle = value / 100 * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, start, start + angle);
    ctx.arc(cx, cy, inner, start + angle, start, true);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    start += angle;
  });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".nav-item[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    showToast(`${button.textContent.trim()} view selected`);
  });
});

document.querySelector("#apply-filters").addEventListener("click", () => {
  const category = document.querySelector("#category-filter").value;
  const store = document.querySelector("#store-filter").value;
  const filtered = sales.filter(row =>
    (category === "all" || row.category.toLowerCase() === category) &&
    (store === "all" ||
      (store === "north" && row.store === "North Store") ||
      (store === "south" && row.store === "South Store") ||
      (store === "online" && row.store === "Online"))
  );
  renderTable(filtered.length ? filtered : sales);
  showToast("Filters applied");
});

document.querySelector("#csv-upload").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".csv")) {
    showToast("Please select a CSV file");
    return;
  }
  showToast(`${file.name} uploaded successfully`);
  event.target.value = "";
});

document.querySelector("#notification-button").addEventListener("click", () => showToast("No new notifications"));
document.querySelector("#view-all").addEventListener("click", () => showToast("Showing all recent sales"));
document.querySelector("#date-range").addEventListener("click", () => showToast("Date range selector opened"));

renderTable();
drawSparklines();
drawForecast();
drawCategory();

window.addEventListener("resize", () => {
  drawSparklines();
  drawForecast();
  drawCategory();
});
