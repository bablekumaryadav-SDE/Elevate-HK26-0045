
import React, { useEffect, useMemo, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight,
  BarChart3, Bell, Check, ChevronDown, ChevronRight,
  CircleHelp, Download, Droplets, FileCheck2, FileText,
  Gauge, Leaf, Lightbulb, LogOut, MoreHorizontal, Search,
  Settings2, ShieldCheck, Sparkles, Trees, TrendingDown, Zap
} from 'lucide-react';

const API = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`;

const fmt = n => new Intl.NumberFormat('en-IN').format(n ?? 0);
const money = n => '₹' + new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0
}).format(n ?? 0);

const demoAccounts = [
  { email: 'admin@greenpulse.local', password: 'Elevate@123', name: 'Elevate Admin', role: 'Admin' },
  { email: 'staff@greenpulse.local', password: 'Elevate@123', name: 'Campus Staff', role: 'Staff' }
];

const fallback = {
  stats: { electricity: 19340, water: 92500, paper: 174, openAlerts: 3 },
  trend: [
    { month: 'May', electricity: 14800, water: 71000 },
    { month: 'Jun', electricity: 15600, water: 73500 },
    { month: 'Jul', electricity: 16200, water: 78000 },
    { month: 'Aug', electricity: 17100, water: 81200 },
    { month: 'Sep', electricity: 18750, water: 86600 },
    { month: 'Oct', electricity: 19340, water: 92500 }
  ],
  buildings: [
    { id: 'BLD-01', name: 'Engineering Block', electricity: 5200, water: 22000, paper: 62, occupancy: '86%', budget: 4500 },
    { id: 'BLD-02', name: 'Administration', electricity: 3100, water: 15400, paper: 38, occupancy: '72%', budget: 3500 },
    { id: 'BLD-03', name: 'Science Laboratories', electricity: 4800, water: 24000, paper: 41, occupancy: '91%', budget: 4500 },
    { id: 'BLD-04', name: 'Library', electricity: 2900, water: 11800, paper: 18, occupancy: '78%', budget: 3200 },
    { id: 'BLD-05', name: 'Student Centre', electricity: 2100, water: 10500, paper: 15, occupancy: '81%', budget: 2600 },
    { id: 'BLD-06', name: 'Hostel Block', electricity: 1240, water: 8800, paper: 0, occupancy: '89%', budget: 1800 }
  ],
  alerts: [
    { id: 'ALT-101', title: 'Electricity spike detected', detail: 'Electricity use is above the configured baseline.', severity: 'High', building: 'Engineering Block', status: 'Open' },
    { id: 'ALT-102', title: 'Unusual water consumption', detail: 'Water usage is higher than the recent sample trend.', severity: 'Medium', building: 'Science Laboratories', status: 'Open' },
    { id: 'ALT-103', title: 'Paper usage review', detail: 'Paper usage may benefit from digital workflows.', severity: 'Low', building: 'Administration', status: 'Open' }
  ],
  recommendations: [
    { id: 'REC-01', icon: '⚡', category: 'ENERGY', effort: 'Low', title: 'Optimize equipment schedules', description: 'Review lab and classroom equipment schedules after working hours.', saving: 48000 },
    { id: 'REC-02', icon: '💧', category: 'WATER', effort: 'Medium', title: 'Inspect high-use fixtures', description: 'Inspect taps, flush systems and water meters in high-use buildings.', saving: 32000 },
    { id: 'REC-03', icon: '📄', category: 'PAPER', effort: 'Low', title: 'Move routine forms online', description: 'Use digital forms for notices, requests and internal approvals.', saving: 72000 }
  ]
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [data, setData] = useState(fallback);
  const [apiOnline, setApiOnline] = useState(false);
  const [period, setPeriod] = useState('This month');
  const [activeNav, setActiveNav] = useState('Overview');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  }

  async function load() {
    try {
      const response = await fetch(`${API}/dashboard`);
      if (!response.ok) throw new Error('API unavailable');
      const result = await response.json();
      setData({
        ...fallback,
        ...result,
        stats: { ...fallback.stats, ...(result.stats || {}) },
        trend: result.trend?.length ? result.trend : fallback.trend,
        buildings: result.buildings || fallback.buildings,
        alerts: result.alerts || fallback.alerts,
        recommendations: result.recommendations || fallback.recommendations
      });
      setApiOnline(true);
    } catch {
      setData(fallback);
      setApiOnline(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function handleLogin(event) {
    event.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    const account = demoAccounts.find(
      item => item.email === email && item.password === loginPassword
    );

    if (!account) {
      setLoginError('Invalid email or password. Please try again.');
      return;
    }

    setCurrentUser({ name: account.name, email: account.email, role: account.role });
    setLoginError('');
  }

  function logout() {
    setCurrentUser(null);
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setActiveNav('Overview');
  }

  async function updateAlert(id, status) {
    setBusy(id);
    try {
      const response = await fetch(`${API}/alerts/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (!response.ok) throw new Error('Update failed');

      await load();
      notify(`Alert ${id} marked ${status.toLowerCase()}.`);
    } catch {
      // Keep a local demo state if the API update is unavailable.
      setData(previous => ({
        ...previous,
        alerts: previous.alerts.map(alert =>
          alert.id === id ? { ...alert, status } : alert
        )
      }));
      notify('Alert updated in this demo view. Check backend for persistence.');
    } finally {
      setBusy('');
    }
  }

  function exportCSV() {
    window.location.href = `${API}/report.csv`;
    notify('CSV export requested.');
  }

  function printReport() {
    window.print();
  }

  const stats = data.stats || fallback.stats;
  const alerts = data.alerts || [];
  const buildings = data.buildings || [];
  const trend = data.trend || [];

  const filteredBuildings = useMemo(
    () => buildings.filter(building =>
      building.name.toLowerCase().includes(search.toLowerCase())
    ),
    [buildings, search]
  );

  const filteredAlerts = alerts.filter(
    alert => filter === 'All' || alert.severity === filter
  );

  const resourceMix = [
    { name: 'Electricity', value: stats.electricity || 1, color: '#6fbe8d' },
    { name: 'Water', value: Math.round((stats.water || 1) / 5), color: '#83b8d4' },
    { name: 'Paper', value: (stats.paper || 1) * 40, color: '#e7bd70' }
  ];

  if (!currentUser) {
    return (
      <div style={styles.loginPage}>
        <form onSubmit={handleLogin} style={styles.loginCard}>
          <div style={styles.loginBrand}><Leaf size={24} /> GREENPULSE <span>AI</span></div>
          <div style={styles.loginTag}>TEAM ELEVATE · CAMPUS INTELLIGENCE</div>
          <h1>Welcome back.</h1>
          <p style={styles.loginDescription}>
            Sign in to explore campus resource usage and sustainability insights.
          </p>

          <label style={styles.label} htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            style={styles.input}
            type="email"
            autoComplete="username"
            placeholder="Enter your email"
            value={loginEmail}
            onChange={event => setLoginEmail(event.target.value)}
            required
          />

          <label style={styles.label} htmlFor="login-password">Password</label>
          <input
            id="login-password"
            style={styles.input}
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={loginPassword}
            onChange={event => setLoginPassword(event.target.value)}
            required
          />

          {loginError && <div role="alert" style={styles.loginError}>{loginError}</div>}

          <button type="submit" style={styles.loginButton}>Sign in <ChevronRight size={17} /></button>

          <div style={styles.demoCredentials}>
            <strong>Hackathon demo accounts</strong>
            <p>Admin: admin@greenpulse.local</p>
            <p>Staff: staff@greenpulse.local</p>
            <p>Password for both: <code>Elevate@123</code></p>
            <button
              type="button"
              style={styles.fillDemo}
              onClick={() => {
                setLoginEmail('admin@greenpulse.local');
                setLoginPassword('Elevate@123');
                setLoginError('');
              }}
            >
              Fill admin demo login
            </button>
          </div>
          <p style={styles.loginFooter}>Better data. Lighter footprint.</p>
        </form>
      </div>
    );
  }

  const navItems = [
    ['Overview', Gauge],
    ['Resource audit', BarChart3],
    ['Buildings', Trees],
    ['Alerts & anomalies', Bell],
    ['Recommendations', Lightbulb],
    ['Reports', FileText],
    ...(currentUser.role === 'Admin' ? [['Admin Console', Settings2]] : [])
  ];

  function navigate(label) {
    setActiveNav(label);
    const ids = {
      'Overview': 'overview',
      'Resource audit': 'consumption',
      'Buildings': 'buildings',
      'Alerts & anomalies': 'alerts',
      'Recommendations': 'recommendations',
      'Reports': 'reports',
      'Admin Console': 'admin-console'
    };
    window.setTimeout(() => {
      document.getElementById(ids[label])?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 30);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Leaf size={22} /></div>
          <div>
            <div className="brand-name">greenpulse<span>AI</span></div>
            <div className="brand-caption">CAMPUS INTELLIGENCE</div>
          </div>
        </div>

        <div className="workspace">
          <div className="campus-avatar">EP</div>
          <div className="workspace-text">
            <strong>Elevate Campus</strong>
            <span>{currentUser.role} workspace</span>
          </div>
          <ChevronDown size={15} />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map(([label, Icon]) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? 'active' : ''}`}
              onClick={() => navigate(label)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Alerts & anomalies' && (
                <b className="nav-count">
                  {alerts.filter(alert => alert.status !== 'Resolved').length}
                </b>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="impact-card">
            <div className="impact-icon"><Sparkles size={16} /></div>
            <div className="impact-kicker">CAMPUS IMPACT</div>
            <div className="impact-number">1.27 t <span>CO₂e</span></div>
            <div className="impact-desc">estimated emissions savings opportunity</div>
            <div className="impact-track"><span /></div>
            <div className="impact-foot"><span>Monthly target</span><strong>68%</strong></div>
          </div>

          <div className="profile">
            <div className="profile-avatar">{currentUser.name.slice(0, 1)}</div>
            <div className="profile-text">
              <strong>{currentUser.name}</strong>
              <span>{currentUser.role}</span>
            </div>
          </div>

          <button className="nav-item" onClick={logout}>
            <LogOut size={17} /><span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="crumbs">
            <span>Elevate Campus</span><ChevronRight size={14} /><strong>{activeNav}</strong>
          </div>
          <div className="top-actions">
            <span className="live-status">
              <i /> {apiOnline ? 'API connected' : 'Demo data'}
            </span>
            <button className="icon-button" aria-label="Help" onClick={() => notify('GreenPulse demo currently uses sample data.')}>
              <CircleHelp size={18} />
            </button>
            <button className="icon-button notification" aria-label="Notifications" onClick={() => navigate('Alerts & anomalies')}>
              <Bell size={18} /><i />
            </button>
            <div className="top-avatar">{currentUser.name.slice(0, 1)}</div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row" id="overview">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> SUSTAINABILITY OVERVIEW <span className="date-pill">OCT 2026</span></div>
              <h1>Make every resource <em>count.</em></h1>
              <p className="page-subtitle">Your campus at a glance. Spot waste, unlock savings, build a greener tomorrow.</p>
            </div>
            <div className="welcome-actions">
              <button className="button button-secondary" onClick={printReport}><FileCheck2 size={16} /> Print report</button>
              <button className="button button-primary" onClick={exportCSV}><Download size={16} /> Download CSV</button>
            </div>
          </section>

          {!apiOnline && (
            <div className="error-banner">
              <AlertTriangle size={17} />
              <div>
                <strong>Demo mode active</strong>
                <span>Backend API is unavailable. Dashboard is using clearly labelled sample figures.</span>
              </div>
              <button onClick={load}>Retry</button>
            </div>
          )}

          <section className="hero-banner">
            <div className="hero-content">
              <div className="hero-tag"><Sparkles size={13} /> YOUR CAMPUS, OPTIMIZED</div>
              <h2>Small changes.<br /><span>Lasting impact.</span></h2>
              <p>Review campus resource patterns, identify unusual usage and prioritize practical savings actions.</p>
              <button className="hero-cta" onClick={() => navigate('Recommendations')}>
                Explore recommendations <ChevronRight size={16} />
              </button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="sun-orb" /><div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="leaf-illustration"><Leaf size={88} strokeWidth={1.1} /></div>
              <div className="art-chip chip-top"><Zap size={14} /> Energy efficiency <strong>+18%</strong></div>
              <div className="art-chip chip-bottom"><Droplets size={14} /> Water saved <strong>12.4k L</strong></div>
              <div className="art-dot dot-one" /><div className="art-dot dot-two" />
            </div>
            <div className="hero-spark">✳</div>
          </section>

          <section className="metric-grid">
            <Metric icon={<Zap size={18} />} label="Electricity consumed" value={fmt(stats.electricity)} unit="kWh" delta="3.1%" positive={false} caption="vs. previous month" tone="mint" />
            <Metric icon={<Droplets size={18} />} label="Water consumed" value={fmt(stats.water)} unit="litres" delta="6.7%" positive={false} caption="vs. previous month" tone="blue" />
            <Metric icon={<FileText size={18} />} label="Paper used" value={fmt(stats.paper)} unit="reams" delta="9.4%" positive caption="vs. previous month" tone="gold" />
            <Metric icon={<TrendingDown size={18} />} label="Potential annual savings" value="₹1.52" unit="lakh" delta="3 actions" positive caption="estimated from demo" tone="violet" />
          </section>

          <section className="section-heading" id="consumption">
            <div>
              <div className="section-kicker">RESOURCE INTELLIGENCE</div>
              <h2>Consumption overview</h2>
              <p>Explore resource usage patterns and potential opportunities.</p>
            </div>
            <div className="select-wrap">
              <select value={period} onChange={event => setPeriod(event.target.value)} aria-label="Reporting period">
                <option>This month</option><option>Last 6 months</option><option>This year</option>
              </select>
              <ChevronDown size={15} />
            </div>
          </section>

          <section className="chart-grid">
            <div className="panel consumption-panel">
              <div className="panel-head">
                <div><h3>Resource consumption</h3><p>Sample campus usage trend</p></div>
                <button className="subtle-icon" onClick={() => notify('Trend values are simulated sample readings.')}><MoreHorizontal size={19} /></button>
              </div>
              <div className="chart-legend">
                <span><i className="legend-dot energy" />Electricity <b>kWh</b></span>
                <span><i className="legend-dot water" />Water <b>÷ 5 L</b></span>
              </div>
              <div className="line-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 10, right: 5, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="electricFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#70bc8a" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#70bc8a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9eee9" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#89958d' }} dy={10} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#89958d' }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="electricity" name="Electricity (kWh)" stroke="#459a6b" strokeWidth={2.5} fill="url(#electricFill)" />
                    <Area type="monotone" dataKey={item => Math.round(item.water / 5)} name="Water (÷5 litres)" stroke="#82b7d2" strokeWidth={2.2} fill="#dceef5" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-foot"><span>Illustrative trend</span><span className="foot-muted">May – Oct 2026</span></div>
            </div>

            <div className="panel mix-panel">
              <div className="panel-head"><div><h3>Resource breakdown</h3><p>Relative usage index</p></div></div>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={resourceMix} dataKey="value" nameKey="name" innerRadius={67} outerRadius={91} paddingAngle={4} stroke="none">
                      {resourceMix.map(item => <Cell key={item.name} fill={item.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><span>TOP USAGE</span><strong>Energy</strong><small>Priority area</small></div>
              </div>
              <div className="mix-legend">
                {resourceMix.map((item, index) => (
                  <div className="mix-row" key={item.name}>
                    <span className="mix-name"><i style={{ background: item.color }} />{item.name}</span>
                    <strong>{Math.round(item.value / resourceMix.reduce((sum, entry) => sum + entry.value, 0) * 100)}%</strong>
                  </div>
                ))}
              </div>
              <div className="insight-box"><div className="insight-icon"><Sparkles size={15} /></div><p><strong>Rule-based insight</strong> — Review electricity schedules and meter readings for possible efficiency improvements.</p></div>
            </div>
          </section>

          <section className="section-heading building-heading" id="buildings">
            <div><div className="section-kicker">FACILITY AUDIT</div><h2>Building performance</h2><p>Compare consumption across sample campus facilities.</p></div>
            <div className="table-actions">
              <div className="search-box"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search buildings..." /></div>
              <button className="button button-secondary button-small" onClick={exportCSV}><Download size={15} /> Export</button>
            </div>
          </section>

          <section className="panel table-panel">
            <div className="table-scroll">
              <table>
                <thead><tr><th>FACILITY</th><th>ELECTRICITY (kWh)</th><th>WATER (L)</th><th>PAPER (reams)</th><th>OCCUPANCY</th><th>STATUS</th><th /></tr></thead>
                <tbody>
                  {filteredBuildings.map((building, index) => {
                    const high = building.electricity > 4000 || building.water > 20000 || building.paper > 55;
                    return (
                      <tr key={building.id}>
                        <td><div className="facility-cell"><div className={`facility-icon f-${index % 4}`}>{index === 0 ? <Zap size={16} /> : index === 1 ? <FileText size={16} /> : index === 2 ? <ShieldCheck size={16} /> : <Trees size={16} />}</div><div><strong>{building.name}</strong><span>{building.id}</span></div></div></td>
                        <td><strong>{fmt(building.electricity)}</strong></td><td>{fmt(building.water)}</td><td>{building.paper}</td><td>{building.occupancy}</td>
                        <td><span className={`status-pill ${high ? 'status-watch' : 'status-good'}`}><i />{high ? 'Needs review' : 'On track'}</span></td>
                        <td><button className="row-more" onClick={() => notify(`${building.name}: illustrative sample audit data.`)} aria-label={`Details for ${building.name}`}><MoreHorizontal size={17} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!filteredBuildings.length && <div className="empty-state">No buildings match “{search}”.</div>}
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredBuildings.length}</strong> of <strong>{buildings.length}</strong> facilities</span><span>Demo dataset <i className="sync-dot" /></span></div>
          </section>

          <section className="lower-grid" id="alerts">
            <div className="panel alerts-panel">
              <div className="panel-head">
                <div><div className="section-kicker">ATTENTION REQUIRED</div><h3>Alerts & anomalies <span className="count-badge">{alerts.filter(alert => alert.status !== 'Resolved').length}</span></h3><p>Sample and rule-based usage alerts.</p></div>
                <button className="text-button" onClick={() => setFilter(filter === 'All' ? 'High' : 'All')}>{filter === 'All' ? 'View high priority' : 'Show all'} <ChevronRight size={15} /></button>
              </div>
              <div className="alert-filters">{['All', 'High', 'Medium', 'Low'].map(level => <button key={level} onClick={() => setFilter(level)} className={filter === level ? 'selected' : ''}>{level}</button>)}</div>
              <div className="alert-list">
                {filteredAlerts.map(alert => (
                  <div className="alert-item" key={alert.id}>
                    <div className={`alert-severity sev-${alert.severity.toLowerCase()}`}>{alert.severity === 'High' ? <AlertTriangle size={17} /> : alert.severity === 'Medium' ? <Activity size={17} /> : <Check size={17} />}</div>
                    <div className="alert-main">
                      <div className="alert-title-row"><strong>{alert.title}</strong><span className={`severity-label ${alert.severity.toLowerCase()}`}>{alert.severity}</span></div>
                      <p>{alert.detail}</p><div className="alert-meta"><span>{alert.id}</span><i /><span>{alert.building}</span></div>
                    </div>
                    <div className="alert-actions">
                      {alert.status === 'Resolved'
                        ? <span className="resolved-label"><Check size={13} /> Resolved</span>
                        : <button disabled={busy === alert.id} onClick={() => updateAlert(alert.id, 'Resolved')}>{busy === alert.id ? 'Saving…' : 'Resolve'}</button>}
                    </div>
                  </div>
                ))}
              </div>
              {!filteredAlerts.length && <p style={{ padding: 18 }}>No alerts in this filter.</p>}
            </div>

            <div className="panel recommendations-panel" id="recommendations">
              <div className="panel-head"><div><div className="section-kicker">SMART ACTION PLAN</div><h3>Recommended for you</h3><p>Practical next steps to review.</p></div><div className="sparkle-badge"><Sparkles size={16} /></div></div>
              <div className="recommendation-list">
                {(data.recommendations || []).map((recommendation, index) => (
                  <div className="recommendation" key={recommendation.id}>
                    <div className={`rec-icon rec-${index}`}>{recommendation.icon}</div>
                    <div className="rec-body">
                      <div className="rec-category">{recommendation.category} · {recommendation.effort.toUpperCase()} EFFORT</div>
                      <strong>{recommendation.title}</strong><p>{recommendation.description}</p>
                      <div className="rec-bottom"><span>Estimated annual savings</span><strong>{money(recommendation.saving)}</strong></div>
                    </div>
                    <button className="rec-arrow" onClick={() => notify(`${recommendation.title}: ${recommendation.description}`)} aria-label={`View ${recommendation.title}`}><ChevronRight size={17} /></button>
                  </div>
                ))}
              </div>
              <button className="button button-primary full-button" onClick={() => notify('Demo action plan prepared for review.')}><Lightbulb size={16} /> Build action plan</button>
            </div>
          </section>

          <section className="report-banner" id="reports">
            <div className="report-icon"><FileCheck2 size={21} /></div>
            <div className="report-copy"><strong>Ready for your next sustainability review?</strong><span>Export a resource usage snapshot for your campus team.</span></div>
            <div className="report-actions"><button className="button button-secondary" onClick={printReport}><FileText size={15} /> Print / Save PDF</button><button className="button button-primary" onClick={exportCSV}><Download size={15} /> Download CSV</button></div>
          </section>

          {activeNav === 'Admin Console' && currentUser.role === 'Admin' && (
            <section className="panel" id="admin-console" style={{ padding: 24, marginTop: 24 }}>
              <div className="panel-head">
                <div><div className="section-kicker">ADMINISTRATION</div><h3>Admin Console</h3><p>Team Elevate demo workspace management.</p></div>
                <ShieldCheck size={28} />
              </div>
              <div className="metric-grid">
                <Metric icon={<Activity size={18} />} label="API status" value={apiOnline ? 'Online' : 'Demo'} unit="" delta={apiOnline ? 'Connected' : 'Fallback'} positive={apiOnline} caption="Backend connectivity" tone="mint" />
                <Metric icon={<Trees size={18} />} label="Facilities" value={buildings.length} unit="" delta="Demo data" positive caption="Loaded facilities" tone="blue" />
                <Metric icon={<Bell size={18} />} label="Open alerts" value={alerts.filter(alert => alert.status !== 'Resolved').length} unit="" delta="Review" positive={false} caption="Needs attention" tone="gold" />
                <Metric icon={<ShieldCheck size={18} />} label="Current role" value="Admin" unit="" delta="Signed in" positive caption={currentUser.email} tone="violet" />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
                <button className="button button-primary" onClick={load}><Activity size={16} /> Refresh API status</button>
                <button className="button button-secondary" onClick={exportCSV}><Download size={16} /> Export audit CSV</button>
                <button className="button button-secondary" onClick={() => notify('Demo mode: users and permissions are not stored on a server.')}><Settings2 size={16} /> Workspace settings</button>
              </div>
              <p style={{ color: '#778279', fontSize: 12, marginTop: 16 }}>Prototype only: account authentication and permissions are not secured by the backend.</p>
            </section>
          )}

          <footer className="footer"><div className="footer-brand"><Leaf size={15} /> GreenPulse <span>AI</span></div><span>Better data. Lighter footprint.</span><span className="demo-note"><i /> {apiOnline ? 'API connected' : 'Demo uses simulated data'}</span></footer>
        </div>
      </main>
      {toast && <div className="toast"><Check size={17} />{toast}</div>}
    </div>
  );
}

function Metric({ icon, label, value, unit, delta, positive, caption, tone }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <div className={`metric-icon ${tone}`}>{icon}</div>
        <span className={`delta-pill ${positive ? 'delta-good' : 'delta-bad'}`}>
          {positive ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />} {delta}
        </span>
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}<span>{unit}</span></div>
      <div className="metric-caption"><span className="caption-dot" />{caption}</div>
    </div>
  );
}

const styles = {
  loginPage: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: 'radial-gradient(circle at top left, #e1f3e5, transparent 40%), #f3f7f2',
    padding: 20,
    fontFamily: 'Inter, Arial, sans-serif'
  },
  loginCard: {
    background: '#fff',
    padding: 'clamp(24px, 5vw, 42px)',
    borderRadius: 22,
    width: '100%',
    maxWidth: 420,
    boxSizing: 'border-box',
    boxShadow: '0 24px 80px rgba(26, 67, 37, .12)',
    border: '1px solid #e6eee5'
  },
  loginBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#287d4a',
    fontSize: 18,
    fontWeight: 800,
    letterSpacing: 1
  },
  loginTag: {
    color: '#7b8a7e',
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 14,
    fontWeight: 700
  },
  loginDescription: {
    color: '#6b786e',
    lineHeight: 1.6,
    marginBottom: 24
  },
  label: {
    display: 'block',
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 7,
    color: '#34463a'
  },
  input: {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    padding: 13,
    marginBottom: 18,
    border: '1px solid #d6e1d7',
    borderRadius: 10,
    outlineColor: '#318754',
    fontSize: 14
  },
  loginButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: 14,
    background: '#287d4a',
    color: '#fff',
    border: 0,
    borderRadius: 10,
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer'
  },
  loginError: {
    background: '#fff0f0',
    color: '#b42318',
    padding: 10,
    borderRadius: 8,
    fontSize: 13,
    marginBottom: 14
  },
  demoCredentials: {
    marginTop: 22,
    padding: 14,
    borderRadius: 12,
    background: '#f5f8f4',
    color: '#56665a',
    fontSize: 12,
    lineHeight: 1.5
  },
  fillDemo: {
    background: 'transparent',
    border: '1px solid #bdd7c1',
    borderRadius: 7,
    color: '#287d4a',
    padding: '7px 10px',
    cursor: 'pointer',
    fontWeight: 700
  },
  loginFooter: {
    textAlign: 'center',
    fontSize: 12,
    color: '#8a978c',
    marginTop: 22,
    marginBottom: 0
  }
};
