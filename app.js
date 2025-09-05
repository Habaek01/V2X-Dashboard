// --- Login System ---
const users = {
  admin: "1234",
  V1: "1111",
  V2: "2222",
  Toll: "3333"
};

function login() {
  const u = document.getElementById("username").value;
  const p = document.getElementById("password").value;
  if (users[u] && users[u] === p) {
    document.getElementById("login-page").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    document.getElementById("user-info").innerText = "Logged in as: " + u;
  } else {
    document.getElementById("login-msg").innerText = "❌ Invalid login!";
  }
}

// --- Telemetry Simulation ---
const telemetryTable = document.getElementById("telemetry-table");
const logBox = document.getElementById("log-box");

// Chart setup
const rssiCtx = document.getElementById("rssiChart").getContext("2d");
const pdrCtx = document.getElementById("pdrChart").getContext("2d");

const rssiChart = new Chart(rssiCtx, {
  type: 'line',
  data: { labels: [], datasets: [{ label: "RSSI (dBm)", borderColor: "blue", data: [] }] },
  options: { scales: { y: { beginAtZero: false } } }
});

const pdrChart = new Chart(pdrCtx, {
  type: 'line',
  data: { labels: [], datasets: [{ label: "PDR", borderColor: "green", data: [] }] },
  options: { scales: { y: { min: 0, max: 1 } } }
});

// Generate fake telemetry
setInterval(() => {
  const vehs = ["V1","V2","V3"];
  const veh = vehs[Math.floor(Math.random()*vehs.length)];
  const speed = (50 + Math.random()*50).toFixed(1);
  const dist = Math.floor(Math.random()*500);
  const rssi = (-40 - Math.random()*40).toFixed(1);
  const pdr = (Math.random()).toFixed(2);

  // Update table
  let row = document.querySelector(`#row-${veh}`);
  if (!row) {
    row = telemetryTable.insertRow();
    row.id = `row-${veh}`;
    for (let i=0;i<5;i++) row.insertCell();
  }
  row.cells[0].innerText = veh;
  row.cells[1].innerText = speed;
  row.cells[2].innerText = dist;
  row.cells[3].innerText = rssi;
  row.cells[4].innerText = pdr;

  // Update charts
  rssiChart.data.labels.push(veh);
  rssiChart.data.datasets[0].data.push(rssi);
  rssiChart.update();

  pdrChart.data.labels.push(veh);
  pdrChart.data.datasets[0].data.push(pdr);
  pdrChart.update();

  // Log
  logBox.innerHTML = `[${new Date().toLocaleTimeString()}] ${veh} → RSU | Dist:${dist}m | RSSI:${rssi}dBm | PDR:${pdr}<br>` + logBox.innerHTML;

}, 3000);
