const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

const buildings = [
  { id: 'BLD-01', name: 'Engineering Block', electricity: 4280, water: 18600, paper: 42, budget: 3600, occupancy: 420 },
  { id: 'BLD-02', name: 'Library', electricity: 3120, water: 9200, paper: 18, budget: 3000, occupancy: 260 },
  { id: 'BLD-03', name: 'Administration', electricity: 2840, water: 7400, paper: 68, budget: 2500, occupancy: 140 },
  { id: 'BLD-04', name: 'Science Labs', electricity: 4960, water: 22100, paper: 26, budget: 4200, occupancy: 310 },
  { id: 'BLD-05', name: 'Student Centre', electricity: 2380, water: 15800, paper: 12, budget: 2300, occupancy: 380 },
  { id: 'BLD-06', name: 'Sports Complex', electricity: 1760, water: 19400, paper: 8, budget: 1800, occupancy: 190 }
];
const trend = [
  { month: 'May', electricity: 17200, water: 78500, paper: 181 },
  { month: 'Jun', electricity: 16500, water: 74200, paper: 164 },
  { month: 'Jul', electricity: 15800, water: 70100, paper: 153 },
  { month: 'Aug', electricity: 18100, water: 82400, paper: 176 },
  { month: 'Sep', electricity: 19400, water: 86700, paper: 192 },
  { month: 'Oct', electricity: 19340, water: 92500, paper: 174 }
];
const alerts = [
  { id: 'ALT-104', title: 'Science Labs electricity spike', building: 'Science Labs', metric: 'Electricity', severity: 'High', detail: 'Consumption is 18% above its monthly baseline. Check lab equipment shutdown schedules.', status: 'Open' },
  { id: 'ALT-103', title: 'Administration paper overuse', building: 'Administration', metric: 'Paper', severity: 'Medium', detail: 'Paper use per occupant is the highest on campus. Consider default duplex printing.', status: 'Open' },
  { id: 'ALT-102', title: 'Sports Complex water usage', building: 'Sports Complex', metric: 'Water', severity: 'Medium', detail: 'Water use is elevated relative to occupancy. Inspect irrigation and shower fixtures.', status: 'Review' },
  { id: 'ALT-101', title: 'Engineering Block after-hours load', building: 'Engineering Block', metric: 'Electricity', severity: 'Low', detail: 'A small overnight load pattern was reported in the sample readings.', status: 'Resolved' }
];
const recommendations = [
  { id: 1, category: 'ENERGY', title: 'Schedule lab equipment shutdowns', description: 'Introduce a closing checklist and smart power strips in Science Labs.', saving: 84000, co2: 680, effort: 'Medium', icon: '⚡' },
  { id: 2, category: 'WATER', title: 'Audit high-flow fixtures', description: 'Inspect Sports Complex showers and irrigation timers for leaks or overwatering.', saving: 42000, co2: 0, effort: 'Low', icon: '💧' },
  { id: 3, category: 'PAPER', title: 'Enable duplex printing by default', description: 'Set double-sided printing as the default and promote digital submissions.', saving: 26500, co2: 95, effort: 'Low', icon: '📄' }
];

function getStats() {
  const totals = buildings.reduce((a, b) => ({ electricity: a.electricity + b.electricity, water: a.water + b.water, paper: a.paper + b.paper, occupants: a.occupants + b.occupancy }), { electricity: 0, water: 0, paper: 0, occupants: 0 });
  const last = trend[trend.length - 1];
  const prev = trend[trend.length - 2];
  return {
    electricity: totals.electricity,
    water: totals.water,
    paper: totals.paper,
    occupants: totals.occupants,
    electricityChange: Number(((last.electricity - prev.electricity) / prev.electricity * 100).toFixed(1)),
    waterChange: Number(((last.water - prev.water) / prev.water * 100).toFixed(1)),
    openAlerts: alerts.filter(a => a.status !== 'Resolved').length,
    estimatedAnnualSavings: recommendations.reduce((sum, r) => sum + r.saving, 0),
    estimatedCO2: 1270
  };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'GreenPulse AI', mode: 'demo' }));
app.get('/api/dashboard', (_req, res) => res.json({ stats: getStats(), buildings, trend, alerts, recommendations, generatedAt: new Date().toISOString(), dataMode: 'Simulated demo data' }));
app.get('/api/buildings', (_req, res) => res.json(buildings));
app.get('/api/alerts', (_req, res) => res.json(alerts));
app.patch('/api/alerts/:id', (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  const allowed = ['Open', 'Review', 'Resolved'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
  alert.status = req.body.status;
  res.json(alert);
});
app.get('/api/report.csv', (_req, res) => {
  const header = 'Building,Electricity_kWh,Water_L,Paper_Reams,Occupancy\n';
  const rows = buildings.map(b => `${JSON.stringify(b.name)},${b.electricity},${b.water},${b.paper},${b.occupancy}`).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="greenpulse-resource-audit.csv"');
  res.send(header + rows);
});
app.listen(PORT, () => console.log(`GreenPulse API running at http://localhost:${PORT}`));
