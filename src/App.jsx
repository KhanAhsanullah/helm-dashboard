import React, { useState, useEffect } from "react";
import { api } from "./api.js";
import {
  LayoutDashboard, Package, ShoppingCart, RefreshCcw, Sparkles, Plug,
  Settings, Search, Bell, ArrowUpRight, ArrowDownRight, Zap, Copy, Check,
  Loader2, AlertTriangle, ExternalLink, Plus, Boxes, Wand2, BadgeCheck,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";

/* ----------------------------------------------------------------
   HELM — One deck. Every channel.
   A multi-channel seller OS (Amazon · Walmart · TikTok Shop)
   - Full UI: Dashboard, Products, Orders, Inventory Sync, AI Studio, Channels, Settings
   - Backend API + Amazon SP-API (live when .env configured)
   - AI Studio via backend proxy (add ANTHROPIC_API_KEY to .env)
----------------------------------------------------------------- */

const JADE = "#16A37B";
const AMBER = "#FF9900";
const BLUE = "#0071DC";
const TT = "#161616";

const CH = {
  amazon:  { name: "Amazon",      short: "Amazon",  color: AMBER, mark: "a" },
  walmart: { name: "Walmart",     short: "Walmart", color: BLUE,  mark: "W" },
  tiktok:  { name: "TikTok Shop", short: "TikTok",  color: TT,    mark: "t" },
};

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");

/* ---------------------- mock data ---------------------- */
const PRODUCTS = [
  { id: "P-1024", emoji: "🎧", name: "Wireless Noise-Cancelling Headphones", cat: "Audio", cost: 38,
    ch: { amazon: { price: 89.99, stock: 9, live: true }, walmart: { price: 92.00, stock: 9, live: true }, tiktok: { price: 84.99, stock: 9, live: true } } },
  { id: "P-1031", emoji: "⌚", name: "Smart Fitness Tracker Band (HR + SpO2)", cat: "Wearables", cost: 14,
    ch: { amazon: { price: 39.99, stock: 4, live: true }, walmart: { price: 41.50, stock: 4, live: true }, tiktok: { price: 36.99, stock: 4, live: true } } },
  { id: "P-1048", emoji: "🔌", name: "65W GaN Fast Charger — 3 Port USB-C", cat: "Accessories", cost: 9,
    ch: { amazon: { price: 27.99, stock: 52, live: true }, walmart: { price: 28.99, stock: 52, live: true }, tiktok: { price: 24.99, stock: 52, live: false } } },
  { id: "P-1052", emoji: "💡", name: "Smart RGB LED Strip Lights — 16ft", cat: "Home", cost: 6,
    ch: { amazon: { price: 18.99, stock: 120, live: true }, walmart: { price: 19.99, stock: 120, live: true }, tiktok: { price: 15.99, stock: 120, live: true } } },
  { id: "P-1067", emoji: "🧴", name: "Vitamin C Brightening Face Serum 30ml", cat: "Beauty", cost: 4,
    ch: { amazon: { price: 16.50, stock: 3, live: true }, walmart: { price: 17.00, stock: 3, live: false }, tiktok: { price: 14.99, stock: 3, live: true } } },
  { id: "P-1073", emoji: "🍳", name: "Non-Stick Ceramic Frying Pan 10-inch", cat: "Kitchen", cost: 11,
    ch: { amazon: { price: 32.99, stock: 28, live: true }, walmart: { price: 31.99, stock: 28, live: true }, tiktok: { price: 29.99, stock: 28, live: true } } },
  { id: "P-1088", emoji: "🎒", name: "Anti-Theft Travel Backpack (USB Port)", cat: "Bags", cost: 17,
    ch: { amazon: { price: 44.99, stock: 16, live: true }, walmart: { price: 46.00, stock: 16, live: true }, tiktok: { price: 41.99, stock: 16, live: true } } },
  { id: "P-1095", emoji: "🐶", name: "Self-Cleaning Pet Hair Slicker Brush", cat: "Pets", cost: 3,
    ch: { amazon: { price: 13.99, stock: 7, live: true }, walmart: { price: 14.50, stock: 7, live: true }, tiktok: { price: 11.99, stock: 7, live: true } } },
];

const ORDERS = [
  { id: "#A-58213", chan: "amazon",  product: "🎧 Headphones",         buyer: "M. Patel",     amount: 89.99,  status: "Shipped",   when: "12m ago",  track: "TBA303217" },
  { id: "#T-22910", chan: "tiktok",  product: "💡 LED Strip Lights",   buyer: "j_creates",    amount: 31.98,  status: "Pending",   when: "31m ago",  track: "—" },
  { id: "#W-77451", chan: "walmart", product: "🍳 Ceramic Pan",        buyer: "K. Nguyen",    amount: 31.99,  status: "Delivered", when: "1h ago",   track: "WMT99231" },
  { id: "#A-58198", chan: "amazon",  product: "🔌 GaN Charger ×2",     buyer: "R. Silva",     amount: 55.98,  status: "Shipped",   when: "2h ago",   track: "TBA303204" },
  { id: "#T-22884", chan: "tiktok",  product: "🧴 Vitamin C Serum",    buyer: "glow_w_amy",   amount: 14.99,  status: "Pending",   when: "3h ago",   track: "—" },
  { id: "#W-77392", chan: "walmart", product: "🎒 Travel Backpack",    buyer: "D. Brooks",    amount: 46.00,  status: "Shipped",   when: "4h ago",   track: "WMT99188" },
  { id: "#A-58104", chan: "amazon",  product: "⌚ Fitness Band",       buyer: "S. Ahmed",     amount: 39.99,  status: "Delivered", when: "6h ago",   track: "TBA303141" },
  { id: "#T-22790", chan: "tiktok",  product: "🐶 Pet Brush",          buyer: "paws_n_co",    amount: 23.98,  status: "Cancelled", when: "9h ago",   track: "—" },
  { id: "#W-77310", chan: "walmart", product: "💡 LED Strip Lights",   buyer: "T. Olsen",     amount: 19.99,  status: "Delivered", when: "11h ago",  track: "WMT99102" },
  { id: "#A-58041", chan: "amazon",  product: "🎒 Travel Backpack",    buyer: "L. Romano",    amount: 44.99,  status: "Delivered", when: "14h ago",  track: "TBA303077" },
];

const TREND = [
  { d: "Jun 13", amazon: 410, walmart: 220, tiktok: 180 },
  { d: "Jun 14", amazon: 520, walmart: 260, tiktok: 240 },
  { d: "Jun 15", amazon: 480, walmart: 240, tiktok: 300 },
  { d: "Jun 16", amazon: 610, walmart: 300, tiktok: 360 },
  { d: "Jun 17", amazon: 560, walmart: 280, tiktok: 420 },
  { d: "Jun 18", amazon: 700, walmart: 340, tiktok: 460 },
  { d: "Jun 19", amazon: 660, walmart: 360, tiktok: 540 },
  { d: "Jun 20", amazon: 740, walmart: 380, tiktok: 600 },
  { d: "Jun 21", amazon: 690, walmart: 350, tiktok: 580 },
  { d: "Jun 22", amazon: 810, walmart: 420, tiktok: 660 },
  { d: "Jun 23", amazon: 760, walmart: 400, tiktok: 720 },
  { d: "Jun 24", amazon: 880, walmart: 460, tiktok: 690 },
  { d: "Jun 25", amazon: 920, walmart: 480, tiktok: 780 },
  { d: "Jun 26", amazon: 990, walmart: 520, tiktok: 860 },
].map((r) => ({ ...r, total: r.amazon + r.walmart + r.tiktok }));

const ORDERS_BY_DAY = TREND.slice(-7).map((r) => ({ d: r.d.replace("Jun ", ""), o: Math.round((r.total) / 22) }));

/* ---------------------- tiny helpers ---------------------- */
function copyText(t) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return; }
  } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
  } catch (e) { /* no-op */ }
}

function CopyBtn({ text, label = "Copy" }) {
  const [done, setDone] = useState(false);
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => { copyText(text); setDone(true); setTimeout(() => setDone(false), 1400); }}>
      {done ? <Check size={13} /> : <Copy size={13} />} {done ? "Copied" : label}
    </button>
  );
}

function ChannelDot({ k, withName = true, small = false }) {
  const c = CH[k];
  return (
    <span className="row gap6 center-y" style={{ whiteSpace: "nowrap" }}>
      <span className="cdot" style={{ background: c.color, width: small ? 7 : 9, height: small ? 7 : 9 }} />
      {withName && <span style={{ fontSize: small ? 12 : 13, color: "var(--ink-2)" }}>{c.short}</span>}
    </span>
  );
}

function ChannelMark({ k, size = 26 }) {
  const c = CH[k];
  return (
    <span className="cmark" style={{ background: c.color, width: size, height: size, fontSize: size * 0.5 }}>{c.mark}</span>
  );
}

function StatusBadge({ s }) {
  const map = {
    Shipped: { c: "#1F6FEB", b: "#E8F0FE" },
    Pending: { c: "#B26A00", b: "#FBEFD6" },
    Delivered: { c: "#0F7A56", b: "#E2F4ED" },
    Cancelled: { c: "#B43B36", b: "#FBE7E6" },
  };
  const m = map[s] || map.Pending;
  return <span className="badge" style={{ color: m.c, background: m.b }}>{s}</span>;
}

/* ============================== APP ============================== */
export default function App() {
  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useState(PRODUCTS);
  const [orders, setOrders] = useState(ORDERS);
  const [trend, setTrend] = useState(TREND);
  const [channels, setChannels] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    Promise.all([api.status(), api.products(), api.orders(), api.trend(), api.channels()])
      .then(([st, pr, or, tr, ch]) => {
        setStatus(st);
        setProducts(pr.products);
        setOrders(or.orders);
        setTrend(tr.trend);
        setChannels(ch.channels);
      })
      .catch((err) => console.warn("Backend unavailable — using demo data:", err.message));
  }, []);

  async function refreshData() {
    const [pr, or, ch, st] = await Promise.all([api.products(), api.orders(), api.channels(), api.status()]);
    setProducts(pr.products);
    setOrders(or.orders);
    setChannels(ch.channels);
    setStatus(st);
  }

  const nav = [
    { k: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { k: "products", label: "Products", icon: Package },
    { k: "orders", label: "Orders", icon: ShoppingCart },
    { k: "inventory", label: "Inventory Sync", icon: RefreshCcw },
    { k: "ai", label: "AI Studio", icon: Sparkles },
    { k: "channels", label: "Channels", icon: Plug },
  ];

  const titles = {
    dashboard: "Dashboard", products: "Products", orders: "Orders",
    inventory: "Inventory Sync", ai: "AI Studio", channels: "Channels", settings: "Settings",
  };

  return (
    <div className="helm">
      <style>{STYLES}</style>
      <div className="app">
        {/* -------- Sidebar -------- */}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark"><span /><span /><span /></div>
            <div>
              <div className="brand-name">Helm</div>
              <div className="brand-sub">Seller OS</div>
            </div>
          </div>

          <nav className="nav">
            {nav.map((n) => {
              const Icon = n.icon;
              return (
                <button key={n.k} className={"nav-item" + (view === n.k ? " active" : "")} onClick={() => setView(n.k)}>
                  <Icon size={17} /> <span>{n.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="side-panel">
            <div className="side-panel-h">Channels</div>
            {Object.keys(CH).map((k) => {
              const live = channels?.[k]?.status === "connected";
              return (
                <div key={k} className="side-chan">
                  <ChannelMark k={k} size={20} />
                  <span className="grow" style={{ fontSize: 12.5 }}>{CH[k].name}</span>
                  {live ? <span className="livedot" /> : <span className="demodot" />}
                </div>
              );
            })}
          </div>

          <button className={"nav-item nav-foot" + (view === "settings" ? " active" : "")} onClick={() => setView("settings")}>
            <Settings size={17} /> <span>Settings</span>
          </button>
        </aside>

        {/* -------- Main -------- */}
        <main className="main">
          <header className="topbar">
            <div className="page-title">{titles[view]}</div>
            <div className="topbar-search">
              <Search size={15} />
              <input placeholder="Search products, orders, SKUs…" />
            </div>
            <div className="row gap10 center-y">
              {status && (
                <span className={"data-badge " + status.dataMode}>
                  {status.dataMode === "live" ? "● Live" : "Demo"}
                </span>
              )}
              <span className="date-pill">Jun 13 – Jun 27</span>
              <button className="icon-btn"><Bell size={16} /><span className="dot-red" /></button>
              <div className="avatar">SK</div>
            </div>
          </header>

          <section className="content">
            {view === "dashboard" && <Dashboard go={setView} products={products} trend={trend} />}
            {view === "products" && <Products products={products} />}
            {view === "orders" && <Orders orders={orders} />}
            {view === "inventory" && <Inventory products={products} />}
            {view === "ai" && <AIStudio />}
            {view === "channels" && <Channels channels={channels} status={status} onRefresh={refreshData} />}
            {view === "settings" && <SettingsView />}
          </section>
        </main>
      </div>
    </div>
  );
}

/* ============================== DASHBOARD ============================== */
function Dashboard({ go, products, trend }) {
  const totalSales = trend.reduce((a, r) => a + r.total, 0);
  const lowStock = products.filter((p) => Math.min(p.ch.amazon.stock, p.ch.walmart.stock, p.ch.tiktok.stock) <= 5).length;

  const split = [
    { name: "Amazon", value: trend.reduce((a, r) => a + r.amazon, 0), color: AMBER },
    { name: "Walmart", value: trend.reduce((a, r) => a + r.walmart, 0), color: BLUE },
    { name: "TikTok Shop", value: trend.reduce((a, r) => a + r.tiktok, 0), color: TT },
  ];
  const splitTotal = split.reduce((a, s) => a + s.value, 0);

  const metrics = [
    { label: "Total sales (14d)", value: money0(totalSales), d: "18.4%", up: true, icon: Zap },
    { label: "Net profit (14d)", value: money0(totalSales * 0.41), d: "12.1%", up: true, icon: ArrowUpRight },
    { label: "Orders today", value: "37", d: "6.0%", up: true, icon: ShoppingCart },
    { label: "Low-stock items", value: String(lowStock), d: "2 new", up: false, icon: AlertTriangle, warn: true },
  ];

  const bestSellers = [
    { ...products[0], sold: 142, rev: 142 * 88 },
    { ...products[3], sold: 118, rev: 118 * 17.5 },
    { ...products[5], sold: 96, rev: 96 * 31 },
    { ...products[2], sold: 81, rev: 81 * 26 },
  ].filter((p) => p.id);

  return (
    <div className="stack fade-in">
      <div className="metrics">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div className="card metric" key={m.label}>
              <div className="row between center-y">
                <span className="metric-label">{m.label}</span>
                <span className={"metric-ic" + (m.warn ? " warn" : "")}><Icon size={15} /></span>
              </div>
              <div className="metric-value num">{m.value}</div>
              <div className={"delta " + (m.up ? "pos" : "neg")}>
                {m.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                {m.d} <span className="muted">vs last period</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-h">
            <div>
              <div className="card-title">Revenue across channels</div>
              <div className="card-sub">Daily total · last 14 days</div>
            </div>
            <div className="legend">
              <ChannelDot k="amazon" /><ChannelDot k="walmart" /><ChannelDot k="tiktok" />
            </div>
          </div>
          <div style={{ height: 256, marginTop: 4 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gJade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={JADE} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={JADE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="d" tick={{ fontSize: 11, fill: "#9b988d" }} tickLine={false} axisLine={false} interval={1} />
                <YAxis tick={{ fontSize: 11, fill: "#9b988d" }} tickLine={false} axisLine={false} tickFormatter={(v) => "$" + v} width={56} />
                <Tooltip contentStyle={tipStyle} formatter={(v) => money0(v)} labelStyle={{ color: "#6b6960", fontWeight: 600 }} />
                <Area type="monotone" dataKey="total" stroke={JADE} strokeWidth={2.4} fill="url(#gJade)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <div className="card-title">Channel share</div>
              <div className="card-sub">Revenue by marketplace</div>
            </div>
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={split} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="none">
                  {split.map((s) => <Cell key={s.name} fill={s.color} />)}
                </Pie>
                <Tooltip contentStyle={tipStyle} formatter={(v) => money0(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="stack" style={{ gap: 8, marginTop: 6 }}>
            {split.map((s) => (
              <div key={s.name} className="row between center-y">
                <span className="row gap8 center-y"><span className="cdot" style={{ background: s.color }} /><span style={{ fontSize: 13 }}>{s.name}</span></span>
                <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{Math.round((s.value / splitTotal) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-h">
            <div className="card-title">Best sellers</div>
            <button className="link" onClick={() => go("products")}>View all <ExternalLink size={12} /></button>
          </div>
          <div className="stack" style={{ gap: 2 }}>
            {bestSellers.map((p, i) => (
              <div key={p.id} className="rowitem">
                <span className="rank">{i + 1}</span>
                <span className="thumb">{p.emoji}</span>
                <div className="grow">
                  <div className="rowitem-title">{p.name}</div>
                  <div className="rowitem-sub">{p.sold} sold · {p.cat}</div>
                </div>
                <span className="num" style={{ fontWeight: 600 }}>{money0(p.rev)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div className="card-title">Low-stock alerts</div>
            <span className="badge" style={{ color: "#B26A00", background: "#FBEFD6" }}>Action needed</span>
          </div>
          <div className="stack" style={{ gap: 2 }}>
            {products.filter((p) => Math.min(p.ch.amazon.stock, p.ch.walmart.stock, p.ch.tiktok.stock) <= 7)
              .slice(0, 4).map((p) => {
                const s = Math.min(p.ch.amazon.stock, p.ch.walmart.stock, p.ch.tiktok.stock);
                return (
                  <div key={p.id} className="rowitem">
                    <span className="thumb">{p.emoji}</span>
                    <div className="grow">
                      <div className="rowitem-title">{p.name}</div>
                      <div className="rowitem-sub mono">{p.id}</div>
                    </div>
                    <span className="badge" style={{ color: s <= 4 ? "#B43B36" : "#B26A00", background: s <= 4 ? "#FBE7E6" : "#FBEFD6" }}>{s} left</span>
                  </div>
                );
              })}
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12, width: "100%" }} onClick={() => go("inventory")}>
            <RefreshCcw size={15} /> Restock & sync
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================== PRODUCTS ============================== */
function Products({ products }) {
  const [filter, setFilter] = useState("all");
  const list = filter === "all" ? products : products.filter((p) => p.ch[filter].live);

  return (
    <div className="stack fade-in">
      <div className="row between center-y wrap gap12">
        <div className="seg">
          {["all", "amazon", "walmart", "tiktok"].map((f) => (
            <button key={f} className={"seg-btn" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
              {f === "all" ? "All channels" : CH[f].short}
            </button>
          ))}
        </div>
        <button className="btn btn-primary"><Plus size={15} /> Add product</button>
      </div>

      <div className="card pad0">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: "34%" }}>Product</th>
              <th>SKU</th>
              <th>Channels</th>
              <th className="r">Amazon</th>
              <th className="r">Walmart</th>
              <th className="r">TikTok</th>
              <th className="r">Stock</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const stock = Math.min(p.ch.amazon.stock, p.ch.walmart.stock, p.ch.tiktok.stock);
              return (
                <tr key={p.id}>
                  <td>
                    <div className="row gap10 center-y">
                      <span className="thumb">{p.emoji}</span>
                      <div>
                        <div className="rowitem-title">{p.name}</div>
                        <div className="rowitem-sub">{p.cat} · cost {money(p.cost)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="mono muted">{p.id}</td>
                  <td>
                    <div className="row gap6">
                      {Object.keys(CH).map((k) => (
                        <span key={k} className="cdot" title={CH[k].name + (p.ch[k].live ? " · live" : " · off")}
                          style={{ background: p.ch[k].live ? CH[k].color : "#D8D5CC" }} />
                      ))}
                    </div>
                  </td>
                  <td className="r num">{p.ch.amazon.live ? money(p.ch.amazon.price) : "—"}</td>
                  <td className="r num">{p.ch.walmart.live ? money(p.ch.walmart.price) : "—"}</td>
                  <td className="r num">{p.ch.tiktok.live ? money(p.ch.tiktok.price) : "—"}</td>
                  <td className="r">
                    <span className={"stock-pill" + (stock <= 5 ? " low" : "")}>{stock}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================== ORDERS ============================== */
function Orders({ orders }) {
  const [tab, setTab] = useState("all");
  const tabs = ["all", "Pending", "Shipped", "Delivered", "Cancelled"];
  const list = tab === "all" ? orders : orders.filter((o) => o.status === tab);
  const revenue = orders.reduce((a, o) => a + (o.status !== "Cancelled" ? o.amount : 0), 0);

  return (
    <div className="stack fade-in">
      <div className="metrics m3">
        <div className="card metric"><span className="metric-label">Orders (14d)</span><div className="metric-value num">{orders.length}</div><div className="delta pos"><ArrowUpRight size={13} />9.2% <span className="muted">vs last period</span></div></div>
        <div className="card metric"><span className="metric-label">Revenue captured</span><div className="metric-value num">{money0(revenue)}</div><div className="delta pos"><ArrowUpRight size={13} />14% <span className="muted">vs last period</span></div></div>
        <div className="card metric"><span className="metric-label">Awaiting fulfilment</span><div className="metric-value num">{orders.filter((o) => o.status === "Pending").length}</div><div className="delta neg"><ArrowDownRight size={13} />3 <span className="muted">need labels</span></div></div>
      </div>

      <div className="seg">
        {tabs.map((t) => (
          <button key={t} className={"seg-btn" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>
            {t === "all" ? "All orders" : t}
          </button>
        ))}
      </div>

      <div className="card pad0">
        <table className="table">
          <thead>
            <tr>
              <th>Order</th><th>Channel</th><th>Product</th><th>Buyer</th>
              <th className="r">Amount</th><th>Status</th><th>Tracking</th><th>When</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td className="mono" style={{ fontWeight: 600 }}>{o.id}</td>
                <td><ChannelDot k={o.chan} /></td>
                <td>{o.product}</td>
                <td className="muted">{o.buyer}</td>
                <td className="r num" style={{ fontWeight: 600 }}>{money(o.amount)}</td>
                <td><StatusBadge s={o.status} /></td>
                <td className="mono muted">{o.track}</td>
                <td className="muted">{o.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================== INVENTORY SYNC (signature) ============================== */
function Inventory({ products }) {
  const hero = products[0];
  const poolStock = hero ? Math.min(hero.ch.amazon.stock, hero.ch.walmart.stock, hero.ch.tiktok.stock) : 24;
  const [stock, setStock] = useState({ amazon: poolStock, walmart: poolStock, tiktok: poolStock });
  const [syncing, setSyncing] = useState(false);
  useEffect(() => {
    setStock({ amazon: poolStock, walmart: poolStock, tiktok: poolStock });
  }, [poolStock]);

  const [src, setSrc] = useState("amazon");
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState(null);
  const [log, setLog] = useState([
    { t: "08:14", txt: "Sold 2 on TikTok Shop → synced to Amazon, Walmart", n: 24 },
    { t: "07:51", txt: "Sold 1 on Amazon → synced to Walmart, TikTok Shop", n: 26 },
  ]);

  function sell() {
    if (syncing) return;
    setSyncing(true);
    const newVal = Math.max(0, stock[src] - qty);
    setTimeout(() => {
      setStock({ amazon: newVal, walmart: newVal, tiktok: newVal });
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const others = Object.keys(CH).filter((k) => k !== src).map((k) => CH[k].name).join(", ");
      setLog((l) => [{ t: time, txt: `Sold ${qty} on ${CH[src].name} → synced to ${others}`, n: newVal }, ...l].slice(0, 6));
      setToast(`Synced! Stock is now ${newVal} on all 3 channels.`);
      setSyncing(false);
      setTimeout(() => setToast(null), 2600);
    }, 820);
  }

  function reset() { setStock({ amazon: poolStock, walmart: poolStock, tiktok: poolStock }); }

  return (
    <div className="stack fade-in">
      <div className="card sync-hero">
        <div className="row between center-y wrap gap12" style={{ marginBottom: 18 }}>
          <div>
            <div className="card-title">One pool of stock, every channel</div>
            <div className="card-sub">Sell anywhere and Helm instantly rewrites your quantity on the others — no oversells.</div>
          </div>
          <span className="badge live"><span className="livedot" /> Auto-sync on</span>
        </div>

        <div className="sync-stage">
          <div className="sync-product">
            <span className="thumb big">{hero?.emoji || "🎧"}</span>
            <div>
              <div className="rowitem-title">{hero?.name || "Wireless Noise-Cancelling Headphones"}</div>
              <div className="rowitem-sub mono">{hero?.id || "P-1024"} · shared inventory pool</div>
            </div>
          </div>

          <div className={"sync-row" + (syncing ? " pulsing" : "")}>
            {Object.keys(CH).map((k, i) => (
              <React.Fragment key={k}>
                <div className={"sync-tile" + (syncing ? " glow" : "") + (src === k ? " src" : "")}>
                  <ChannelMark k={k} size={30} />
                  <div className="sync-tile-name">{CH[k].name}</div>
                  <div className="sync-stock num">{stock[k]}</div>
                  <div className="sync-stock-l">in stock</div>
                </div>
                {i < 2 && <div className={"sync-conn" + (syncing ? " on" : "")}><span className="sync-bead" /></div>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="sync-controls">
          <div className="field">
            <label>Channel where it sells</label>
            <select className="input" value={src} onChange={(e) => setSrc(e.target.value)}>
              {Object.keys(CH).map((k) => <option key={k} value={k}>{CH[k].name}</option>)}
            </select>
          </div>
          <div className="field" style={{ maxWidth: 130 }}>
            <label>Quantity</label>
            <select className="input" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {[1, 2, 3, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={sell} disabled={syncing} style={{ alignSelf: "end" }}>
            {syncing ? <Loader2 size={15} className="spin" /> : <Zap size={15} />} {syncing ? "Syncing…" : "Process a sale"}
          </button>
          <button className="btn btn-ghost" onClick={reset} style={{ alignSelf: "end" }}><RefreshCcw size={14} /> Reset</button>
        </div>
      </div>

      <div className="card">
        <div className="card-h"><div className="card-title">Sync activity</div><span className="muted" style={{ fontSize: 12.5 }}>Live</span></div>
        <div className="stack" style={{ gap: 0 }}>
          {log.map((e, i) => (
            <div key={i} className="logrow">
              <span className="log-ic"><RefreshCcw size={13} /></span>
              <span className="grow" style={{ fontSize: 13.5 }}>{e.txt}</span>
              <span className="mono muted" style={{ fontSize: 12 }}>now {e.n}</span>
              <span className="mono muted" style={{ fontSize: 12, width: 48, textAlign: "right" }}>{e.t}</span>
            </div>
          ))}
        </div>
      </div>

      {toast && <div className="toast"><BadgeCheck size={16} /> {toast}</div>}
    </div>
  );
}

/* ============================== AI STUDIO (live) ============================== */
function AIStudio() {
  const [name, setName] = useState("Wireless Noise-Cancelling Headphones");
  const [details, setDetails] = useState("40h battery, hybrid ANC, Bluetooth 5.3, memory-foam earcups, USB-C fast charge, foldable, built-in mic for calls");
  const [channel, setChannel] = useState("amazon");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function generate() {
    if (loading || !name.trim()) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const obj = await api.generateListing({ name, details, channel });
      setResult(obj);
    } catch (err) {
      setError(err.message?.includes("ANTHROPIC") ? "AI key missing — add ANTHROPIC_API_KEY to .env" : "Listing generate nahi ho saka — thodi der baad dobara try karein.");
    } finally {
      setLoading(false);
    }
  }

  const fullCopy = result ? `${result.title}\n\n${(result.bullets || []).map((b) => "• " + b).join("\n")}\n\n${result.description}\n\nKeywords: ${(result.keywords || []).join(", ")}` : "";

  return (
    <div className="stack fade-in">
      <div className="ai-banner">
        <span className="ai-ic"><Wand2 size={18} /></span>
        <div>
          <div className="card-title" style={{ color: "#fff" }}>AI listing generator — live</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.78)" }}>Real output from Claude. Title, bullets, description, SEO keywords & a pricing tip in one click.</div>
        </div>
      </div>

      <div className="ai-grid">
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Product input</div>
          <div className="field">
            <label>Product name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Stainless Steel Insulated Water Bottle 1L" />
          </div>
          <div className="field">
            <label>Features / details</label>
            <textarea className="input textarea" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Material, size, key specs, what makes it better…" />
          </div>
          <div className="field">
            <label>Target channel</label>
            <div className="seg" style={{ width: "100%" }}>
              {Object.keys(CH).map((k) => (
                <button key={k} className={"seg-btn grow" + (channel === k ? " on" : "")} onClick={() => setChannel(k)}>{CH[k].short}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={generate} disabled={loading} style={{ width: "100%", marginTop: 6 }}>
            {loading ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />} {loading ? "Generating…" : "Generate listing"}
          </button>
          <div className="ai-hint">Powered by Claude · output is editable before you publish.</div>
        </div>

        <div className="card ai-output">
          {!result && !loading && !error && (
            <div className="empty">
              <span className="empty-ic"><Sparkles size={22} /></span>
              <div className="empty-title">Your optimized listing appears here</div>
              <div className="empty-sub">Add a product on the left and hit Generate. Try the headphones example that's pre-filled.</div>
            </div>
          )}
          {loading && (
            <div className="empty">
              <Loader2 size={26} className="spin" style={{ color: JADE }} />
              <div className="empty-title" style={{ marginTop: 12 }}>Claude is writing your listing…</div>
              <div className="empty-sub">Optimizing for {CH[channel].name}</div>
            </div>
          )}
          {error && (
            <div className="empty">
              <span className="empty-ic warn"><AlertTriangle size={22} /></span>
              <div className="empty-title">{error}</div>
              <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={generate}><RefreshCcw size={14} /> Retry</button>
            </div>
          )}
          {result && (
            <div className="stack" style={{ gap: 16 }}>
              <div className="row between center-y">
                <div className="row gap8 center-y"><ChannelMark k={channel} size={22} /><span style={{ fontWeight: 600, fontSize: 14 }}>Optimized for {CH[channel].name}</span></div>
                <CopyBtn text={fullCopy} label="Copy all" />
              </div>

              <div className="res-block">
                <div className="res-h"><span>Title</span><CopyBtn text={result.title} /></div>
                <div className="res-title">{result.title}</div>
              </div>

              <div className="res-block">
                <div className="res-h"><span>Key bullets</span><CopyBtn text={(result.bullets || []).map((b) => "• " + b).join("\n")} /></div>
                <ul className="res-bullets">{(result.bullets || []).map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>

              <div className="res-block">
                <div className="res-h"><span>Description</span><CopyBtn text={result.description} /></div>
                <p className="res-desc">{result.description}</p>
              </div>

              <div className="res-block">
                <div className="res-h"><span>SEO keywords</span><CopyBtn text={(result.keywords || []).join(", ")} /></div>
                <div className="kw-wrap">{(result.keywords || []).map((k, i) => <span key={i} className="kw">{k}</span>)}</div>
              </div>

              {result.priceNote && (
                <div className="res-tip"><Zap size={14} /> {result.priceNote}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================== CHANNELS ============================== */
function Channels({ channels, status, onRefresh }) {
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  const amazon = channels?.amazon || { status: "demo", listings: 8, region: "US · North America", sync: "demo mode", health: 100, mode: "demo" };
  const walmart = channels?.walmart || { status: "demo", listings: 6, region: "US Marketplace", sync: "demo mode", health: 95, mode: "demo" };
  const tiktok = channels?.tiktok || { status: "demo", listings: 0, region: "US Shop", sync: "demo mode", health: 0, mode: "demo" };

  async function syncAmazon() {
    setSyncing(true);
    setSyncMsg("");
    try {
      await api.syncAmazon();
      await onRefresh?.();
      setSyncMsg("Amazon synced successfully");
    } catch (err) {
      setSyncMsg(err.message);
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMsg(""), 4000);
    }
  }

  return (
    <div className="stack fade-in">
      <div className="card subtle-note">
        <Plug size={16} style={{ color: JADE }} />
        <span>
          Each channel connects through its official seller API.
          {status?.amazon?.configured
            ? " Amazon credentials found — click Re-sync to pull live orders."
            : " Add Amazon credentials to .env to enable live data (see .env.example)."}
        </span>
      </div>

      {syncMsg && <div className="card subtle-note" style={{ color: syncMsg.includes("success") ? JADE : "#B43B36" }}>{syncMsg}</div>}

      <div className="chan-grid">
        <ChanCard k="amazon" {...amazon} onSync={syncAmazon} syncing={syncing} />
        <ChanCard k="walmart" {...walmart} />
        <ChanCard k="tiktok" {...tiktok} />
      </div>
    </div>
  );
}

function ChanCard({ k, listings, region, sync, health, status, mode, error, onSync, syncing }) {
  const connected = status === "connected";
  const isDemo = mode === "demo" || status === "demo";
  const isError = status === "error";

  return (
    <div className="card chan-card">
      <div className="row between center-y">
        <div className="row gap10 center-y"><ChannelMark k={k} size={34} /><div><div className="chan-name">{CH[k].name}</div><div className="chan-region muted">{region}</div></div></div>
        {connected
          ? <span className="badge live"><span className="livedot" /> Connected</span>
          : isError
            ? <span className="badge" style={{ color: "#B43B36", background: "#FBE7E6" }}>Error</span>
            : <span className="badge" style={{ color: "#7c7a70", background: "#F0EEE7" }}>{isDemo ? "Demo" : "Not connected"}</span>}
      </div>
      {isError && error && <p className="muted" style={{ fontSize: 12, margin: 0 }}>{error}</p>}
      <div className="chan-stats">
        <div><div className="chan-stat-v num">{listings}</div><div className="chan-stat-l">listings</div></div>
        <div><div className="chan-stat-v num">{sync || "—"}</div><div className="chan-stat-l">last sync</div></div>
        <div><div className="chan-stat-v num">{health}%</div><div className="chan-stat-l">API health</div></div>
      </div>
      <div className="health"><div className="health-bar" style={{ width: health + "%", background: CH[k].color }} /></div>
      {k === "amazon" && onSync ? (
        <button className="btn btn-ghost" style={{ width: "100%", marginTop: 12 }} onClick={onSync} disabled={syncing}>
          {syncing ? <Loader2 size={14} className="spin" /> : <RefreshCcw size={14} />} {syncing ? "Syncing…" : "Re-sync now"}
        </button>
      ) : (
        <button className="btn btn-ghost" style={{ width: "100%", marginTop: 12 }} disabled={isDemo}>
          <RefreshCcw size={14} /> {isDemo ? "Coming soon" : "Re-sync now"}
        </button>
      )}
    </div>
  );
}

/* ============================== SETTINGS ============================== */
function SettingsView() {
  const [autoSync, setAutoSync] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [threshold, setThreshold] = useState(5);

  return (
    <div className="stack fade-in">
      <div className="set-grid">
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Account</div>
          <div className="row gap12 center-y" style={{ marginBottom: 16 }}>
            <div className="avatar lg">SK</div>
            <div><div style={{ fontWeight: 600 }}>Sajid Khan</div><div className="muted" style={{ fontSize: 13 }}>sajid@helmstore.co</div></div>
          </div>
          <div className="field"><label>Store name</label><input className="input" defaultValue="Helm Store" /></div>
          <div className="field"><label>Default currency</label><select className="input" defaultValue="USD"><option>USD</option><option>EUR</option><option>GBP</option><option>PKR</option></select></div>
        </div>

        <div className="card plan-card">
          <div className="badge live" style={{ alignSelf: "flex-start" }}>Current plan</div>
          <div className="plan-name">Professional</div>
          <div className="plan-price"><span className="num">$99</span><span className="muted">/month</span></div>
          <div className="stack" style={{ gap: 10, margin: "14px 0" }}>
            <div className="row between"><span className="muted" style={{ fontSize: 13 }}>Channels</span><span style={{ fontWeight: 600, fontSize: 13 }}>3 / Unlimited</span></div>
            <div className="row between"><span className="muted" style={{ fontSize: 13 }}>AI generations</span><span style={{ fontWeight: 600, fontSize: 13 }}>312 / 2,000</span></div>
            <div className="row between"><span className="muted" style={{ fontSize: 13 }}>Products synced</span><span style={{ fontWeight: 600, fontSize: 13 }}>8 / 5,000</span></div>
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }}>Manage billing</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 8 }}>Sync & alerts</div>
        <div className="set-row">
          <div><div style={{ fontWeight: 600, fontSize: 14 }}>Auto-sync inventory</div><div className="muted" style={{ fontSize: 13 }}>Push stock changes to every channel in real time.</div></div>
          <button className={"toggle" + (autoSync ? " on" : "")} onClick={() => setAutoSync(!autoSync)}><span /></button>
        </div>
        <div className="set-row">
          <div><div style={{ fontWeight: 600, fontSize: 14 }}>Low-stock alerts</div><div className="muted" style={{ fontSize: 13 }}>Notify me when an item drops below the threshold.</div></div>
          <button className={"toggle" + (alerts ? " on" : "")} onClick={() => setAlerts(!alerts)}><span /></button>
        </div>
        <div className="set-row">
          <div><div style={{ fontWeight: 600, fontSize: 14 }}>Low-stock threshold</div><div className="muted" style={{ fontSize: 13 }}>Trigger alerts at this quantity.</div></div>
          <select className="input" style={{ width: 90 }} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))}>
            {[3, 5, 10, 15].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

const tipStyle = {
  background: "#fff", border: "1px solid #E6E3DA", borderRadius: 12,
  boxShadow: "0 8px 24px rgba(20,20,15,.08)", fontSize: 12.5, padding: "8px 12px",
};

/* ============================== STYLES ============================== */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.helm{
  --canvas:#F4F3EE; --surface:#FFFFFF; --surface-2:#FAF9F6;
  --ink:#15140F; --ink-2:#5C5A50; --ink-3:#9b988d;
  --line:#E7E4DB; --line-2:#EFEDE6;
  --spruce:#0E3B33; --spruce-2:#0A2C26;
  --jade:#16A37B; --jade-bright:#1FBE91; --jade-tint:#E6F5EF;
  --radius:14px; --radius-sm:10px;
  font-family:'Plus Jakarta Sans',system-ui,sans-serif;
  color:var(--ink); background:var(--canvas);
  -webkit-font-smoothing:antialiased; line-height:1.45;
}
.helm *{box-sizing:border-box;}
.num{font-family:'Space Grotesk',sans-serif; font-variant-numeric:tabular-nums; letter-spacing:-.01em;}
.mono{font-family:'JetBrains Mono',monospace;}
.muted{color:var(--ink-3);}
.grow{flex:1;} .row{display:flex;} .stack{display:flex;flex-direction:column;gap:20px;}
.center-y{align-items:center;} .between{justify-content:space-between;} .wrap{flex-wrap:wrap;}
.gap6{gap:6px;} .gap8{gap:8px;} .gap10{gap:10px;} .gap12{gap:12px;}

/* layout */
.app{display:grid; grid-template-columns:236px 1fr; min-height:100vh;}
.sidebar{background:var(--spruce); color:#fff; padding:20px 14px; display:flex; flex-direction:column; gap:6px; position:sticky; top:0; height:100vh;}
.brand{display:flex; gap:11px; align-items:center; padding:6px 8px 18px;}
.brand-mark{width:30px; height:30px; border-radius:9px; background:rgba(255,255,255,.06); display:grid; grid-template-columns:1fr 1fr; gap:3px; padding:6px; align-content:center;}
.brand-mark span{display:block; border-radius:50%; background:var(--jade-bright);}
.brand-mark span:nth-child(2){background:#FF9900;} .brand-mark span:nth-child(3){background:#4DA3FF; grid-column:1 / span 2; height:6px; border-radius:6px;}
.brand-name{font-family:'Space Grotesk'; font-weight:700; font-size:18px; letter-spacing:-.02em;}
.brand-sub{font-size:11px; color:rgba(255,255,255,.5); letter-spacing:.08em; text-transform:uppercase; margin-top:-2px;}
.nav{display:flex; flex-direction:column; gap:3px;}
.nav-item{display:flex; align-items:center; gap:11px; width:100%; text-align:left; padding:10px 12px; border-radius:10px; border:none; background:transparent; color:rgba(255,255,255,.66); font-size:14px; font-weight:500; cursor:pointer; font-family:inherit; transition:.15s;}
.nav-item:hover{background:rgba(255,255,255,.06); color:#fff;}
.nav-item.active{background:rgba(31,190,145,.16); color:#fff;}
.nav-item.active svg{color:var(--jade-bright);}
.nav-foot{margin-top:auto;}
.side-panel{margin-top:18px; padding:12px; background:rgba(255,255,255,.04); border-radius:12px;}
.side-panel-h{font-size:10.5px; text-transform:uppercase; letter-spacing:.1em; color:rgba(255,255,255,.45); margin-bottom:10px;}
.side-chan{display:flex; align-items:center; gap:9px; padding:5px 0; color:rgba(255,255,255,.85);}
.livedot{width:7px; height:7px; border-radius:50%; background:var(--jade-bright); box-shadow:0 0 0 3px rgba(31,190,145,.18);}
.demodot{width:7px; height:7px; border-radius:50%; background:rgba(255,255,255,.25);}
.data-badge{font-size:11.5px; font-weight:600; padding:5px 10px; border-radius:8px; letter-spacing:.02em;}
.data-badge.demo{color:#7c7a70; background:#F0EEE7; border:1px solid var(--line);}
.data-badge.live{color:#0F6B4E; background:var(--jade-tint); border:1px solid rgba(22,163,123,.25);}

/* main */
.main{display:flex; flex-direction:column; min-width:0;}
.topbar{position:sticky; top:0; z-index:5; display:flex; align-items:center; gap:16px; padding:14px 28px; background:rgba(244,243,238,.86); backdrop-filter:blur(8px); border-bottom:1px solid var(--line);}
.page-title{font-family:'Space Grotesk'; font-weight:600; font-size:21px; letter-spacing:-.02em;}
.topbar-search{flex:1; max-width:420px; display:flex; align-items:center; gap:9px; padding:9px 13px; background:var(--surface); border:1px solid var(--line); border-radius:11px; color:var(--ink-3);}
.topbar-search input{border:none; outline:none; background:transparent; font-family:inherit; font-size:13.5px; width:100%; color:var(--ink);}
.date-pill{font-size:12.5px; color:var(--ink-2); background:var(--surface); border:1px solid var(--line); padding:7px 12px; border-radius:9px; white-space:nowrap;}
.icon-btn{position:relative; width:36px; height:36px; border-radius:10px; border:1px solid var(--line); background:var(--surface); display:grid; place-items:center; cursor:pointer; color:var(--ink-2);}
.dot-red{position:absolute; top:8px; right:9px; width:6px; height:6px; border-radius:50%; background:#E5484D;}
.avatar{width:36px; height:36px; border-radius:50%; background:var(--spruce); color:#fff; display:grid; place-items:center; font-size:12.5px; font-weight:600; font-family:'Space Grotesk';}
.avatar.lg{width:46px; height:46px; font-size:15px;}
.content{padding:24px 28px 48px;}

/* cards */
.card{background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:18px;}
.card.pad0{padding:0; overflow:hidden;}
.card-h{display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:14px; gap:12px;}
.card-title{font-family:'Space Grotesk'; font-weight:600; font-size:15.5px; letter-spacing:-.01em;}
.card-sub{font-size:12.5px; color:var(--ink-3); margin-top:2px;}
.legend{display:flex; gap:12px;}
.link{display:inline-flex; align-items:center; gap:4px; border:none; background:none; color:var(--jade); font-family:inherit; font-size:12.5px; font-weight:600; cursor:pointer;}

/* metrics */
.metrics{display:grid; grid-template-columns:repeat(4,1fr); gap:16px;}
.metrics.m3{grid-template-columns:repeat(3,1fr);}
.metric{display:flex; flex-direction:column; gap:9px;}
.metric-label{font-size:12.5px; color:var(--ink-2);}
.metric-ic{width:30px; height:30px; border-radius:9px; background:var(--jade-tint); color:var(--jade); display:grid; place-items:center;}
.metric-ic.warn{background:#FBEFD6; color:#B26A00;}
.metric-value{font-size:29px; font-weight:600; line-height:1;}
.delta{display:inline-flex; align-items:center; gap:4px; font-size:12.5px; font-weight:600;}
.delta.pos{color:#0F7A56;} .delta.neg{color:#B43B36;}
.delta .muted{font-weight:400;}

.grid-2{display:grid; grid-template-columns:1.55fr 1fr; gap:16px;}

/* row items / lists */
.rowitem{display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--line-2);}
.rowitem:last-child{border-bottom:none;}
.rowitem-title{font-size:13.5px; font-weight:600; line-height:1.3;}
.rowitem-sub{font-size:12px; color:var(--ink-3); margin-top:1px;}
.rank{width:20px; font-family:'Space Grotesk'; font-weight:700; color:var(--ink-3); font-size:13px; text-align:center;}
.thumb{width:38px; height:38px; border-radius:10px; background:var(--surface-2); border:1px solid var(--line); display:grid; place-items:center; font-size:18px; flex-shrink:0;}
.thumb.big{width:54px; height:54px; font-size:26px;}

/* badges / chips */
.badge{display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:600; padding:4px 10px; border-radius:20px;}
.badge.live{color:#0F7A56; background:var(--jade-tint);}
.cdot{width:9px; height:9px; border-radius:50%; display:inline-block; flex-shrink:0;}
.cmark{border-radius:8px; color:#fff; font-family:'Space Grotesk'; font-weight:700; display:grid; place-items:center; flex-shrink:0; line-height:1;}
.stock-pill{font-family:'Space Grotesk'; font-variant-numeric:tabular-nums; font-weight:600; font-size:13px; padding:3px 10px; border-radius:8px; background:var(--surface-2); border:1px solid var(--line);}
.stock-pill.low{background:#FBE7E6; border-color:#F4CFCD; color:#B43B36;}

/* buttons */
.btn{display:inline-flex; align-items:center; justify-content:center; gap:7px; font-family:inherit; font-size:13.5px; font-weight:600; padding:9px 15px; border-radius:10px; cursor:pointer; border:1px solid transparent; transition:.15s;}
.btn:disabled{opacity:.6; cursor:default;}
.btn-primary{background:var(--jade); color:#fff;}
.btn-primary:hover:not(:disabled){background:#129068;}
.btn-ghost{background:var(--surface); border-color:var(--line); color:var(--ink-2);}
.btn-ghost:hover{background:var(--surface-2);}
.btn-sm{padding:5px 9px; font-size:12px; border-radius:8px;}

/* segmented + seg */
.seg{display:inline-flex; background:var(--surface-2); border:1px solid var(--line); border-radius:11px; padding:3px;}
.seg-btn{border:none; background:transparent; font-family:inherit; font-size:13px; font-weight:600; color:var(--ink-2); padding:7px 14px; border-radius:8px; cursor:pointer; transition:.15s;}
.seg-btn.on{background:var(--surface); color:var(--ink); box-shadow:0 1px 3px rgba(20,20,15,.07);}

/* table */
.table{width:100%; border-collapse:collapse; font-size:13.5px;}
.table th{text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.06em; color:var(--ink-3); font-weight:600; padding:13px 18px; border-bottom:1px solid var(--line); background:var(--surface-2);}
.table th.r{text-align:right;}
.table td{padding:13px 18px; border-bottom:1px solid var(--line-2); vertical-align:middle;}
.table td.r{text-align:right;}
.table tbody tr:last-child td{border-bottom:none;}
.table tbody tr:hover{background:var(--surface-2);}

/* inventory sync */
.sync-hero{padding:22px;}
.sync-stage{background:linear-gradient(180deg,var(--surface-2),#fff); border:1px solid var(--line); border-radius:14px; padding:22px;}
.sync-product{display:flex; gap:14px; align-items:center; margin-bottom:22px;}
.sync-row{display:flex; align-items:center; justify-content:center; gap:0;}
.sync-tile{flex:0 0 150px; background:var(--surface); border:1.5px solid var(--line); border-radius:14px; padding:16px; text-align:center; transition:.3s;}
.sync-tile.src{border-color:var(--jade); box-shadow:0 0 0 3px var(--jade-tint);}
.sync-tile.glow{border-color:var(--jade-bright); box-shadow:0 8px 26px rgba(31,190,145,.22);}
.sync-tile .cmark{margin:0 auto 8px;}
.sync-tile-name{font-size:12.5px; font-weight:600; color:var(--ink-2);}
.sync-stock{font-family:'Space Grotesk'; font-size:34px; font-weight:700; margin-top:6px; line-height:1; transition:.3s;}
.sync-tile.glow .sync-stock{color:var(--jade);}
.sync-stock-l{font-size:11px; color:var(--ink-3); text-transform:uppercase; letter-spacing:.06em; margin-top:3px;}
.sync-conn{flex:1; height:2px; background:var(--line); position:relative; min-width:30px; max-width:80px;}
.sync-conn.on{background:var(--jade-tint);}
.sync-bead{position:absolute; top:-3px; left:0; width:8px; height:8px; border-radius:50%; background:var(--jade-bright); opacity:0; box-shadow:0 0 8px var(--jade-bright);}
.sync-conn.on .sync-bead{animation:bead .82s ease forwards;}
@keyframes bead{0%{left:0;opacity:1}100%{left:calc(100% - 8px);opacity:1}}
.sync-controls{display:flex; gap:12px; align-items:flex-end; margin-top:20px; flex-wrap:wrap;}
.logrow{display:flex; align-items:center; gap:12px; padding:11px 0; border-bottom:1px solid var(--line-2);}
.logrow:last-child{border-bottom:none;}
.log-ic{width:28px; height:28px; border-radius:8px; background:var(--jade-tint); color:var(--jade); display:grid; place-items:center; flex-shrink:0;}
.toast{position:fixed; bottom:26px; right:26px; background:var(--ink); color:#fff; padding:13px 18px; border-radius:12px; font-size:13.5px; font-weight:500; display:flex; align-items:center; gap:9px; box-shadow:0 12px 34px rgba(20,20,15,.28); animation:toastin .3s ease; z-index:50;}
.toast svg{color:var(--jade-bright);}
@keyframes toastin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

/* AI studio */
.ai-banner{display:flex; gap:14px; align-items:center; padding:18px 20px; border-radius:var(--radius); background:linear-gradient(120deg,var(--spruce),#12534a); color:#fff;}
.ai-ic{width:40px; height:40px; border-radius:11px; background:rgba(255,255,255,.12); display:grid; place-items:center; flex-shrink:0;}
.ai-grid{display:grid; grid-template-columns:380px 1fr; gap:16px; align-items:start;}
.field{display:flex; flex-direction:column; gap:7px; margin-bottom:14px;}
.field label{font-size:12.5px; font-weight:600; color:var(--ink-2);}
.input{font-family:inherit; font-size:13.5px; padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:var(--surface); color:var(--ink); outline:none; transition:.15s; width:100%;}
.input:focus{border-color:var(--jade); box-shadow:0 0 0 3px var(--jade-tint);}
.textarea{resize:vertical; min-height:84px; line-height:1.5;}
.ai-hint{font-size:12px; color:var(--ink-3); text-align:center; margin-top:10px;}
.ai-output{min-height:440px;}
.empty{height:100%; min-height:400px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:30px;}
.empty-ic{width:54px; height:54px; border-radius:15px; background:var(--jade-tint); color:var(--jade); display:grid; place-items:center; margin-bottom:14px;}
.empty-ic.warn{background:#FBEFD6; color:#B26A00;}
.empty-title{font-family:'Space Grotesk'; font-weight:600; font-size:15px;}
.empty-sub{font-size:13px; color:var(--ink-3); margin-top:5px; max-width:300px;}
.res-block{border:1px solid var(--line); border-radius:12px; padding:14px 15px; background:var(--surface-2);}
.res-h{display:flex; justify-content:space-between; align-items:center; margin-bottom:9px;}
.res-h span{font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:var(--ink-3); font-weight:600;}
.res-title{font-family:'Space Grotesk'; font-size:15px; font-weight:600; line-height:1.4;}
.res-bullets{margin:0; padding-left:18px; display:flex; flex-direction:column; gap:7px;}
.res-bullets li{font-size:13.5px; line-height:1.45;}
.res-desc{font-size:13.5px; line-height:1.6; margin:0; color:var(--ink);}
.kw-wrap{display:flex; flex-wrap:wrap; gap:7px;}
.kw{font-size:12.5px; font-weight:500; padding:5px 11px; border-radius:20px; background:var(--surface); border:1px solid var(--line); color:var(--ink-2);}
.res-tip{display:flex; align-items:center; gap:9px; font-size:13px; font-weight:500; padding:12px 14px; border-radius:11px; background:var(--jade-tint); color:#0F6B4E;}

/* channels */
.subtle-note{display:flex; align-items:center; gap:11px; font-size:13px; color:var(--ink-2); padding:14px 16px;}
.chan-grid{display:grid; grid-template-columns:repeat(3,1fr); gap:16px;}
.chan-card{display:flex; flex-direction:column; gap:14px;}
.chan-name{font-family:'Space Grotesk'; font-weight:600; font-size:15px;}
.chan-region{font-size:12px;}
.chan-stats{display:flex; justify-content:space-between; padding-top:4px;}
.chan-stat-v{font-family:'Space Grotesk'; font-weight:600; font-size:16px;}
.chan-stat-l{font-size:11px; color:var(--ink-3); margin-top:2px;}
.health{height:6px; border-radius:6px; background:var(--line-2); overflow:hidden;}
.health-bar{height:100%; border-radius:6px;}
.chan-connect{padding-top:4px;}

/* settings */
.set-grid{display:grid; grid-template-columns:1.4fr 1fr; gap:16px;}
.plan-card{display:flex; flex-direction:column;}
.plan-name{font-family:'Space Grotesk'; font-weight:700; font-size:22px; margin-top:12px;}
.plan-price{display:flex; align-items:baseline; gap:5px; margin-top:2px;}
.plan-price .num{font-size:30px; font-weight:700;}
.set-row{display:flex; justify-content:space-between; align-items:center; gap:16px; padding:15px 0; border-bottom:1px solid var(--line-2);}
.set-row:last-child{border-bottom:none;}
.toggle{width:44px; height:25px; border-radius:20px; background:var(--line); border:none; cursor:pointer; padding:3px; transition:.2s; flex-shrink:0;}
.toggle.on{background:var(--jade);}
.toggle span{display:block; width:19px; height:19px; border-radius:50%; background:#fff; transition:.2s; box-shadow:0 1px 3px rgba(0,0,0,.2);}
.toggle.on span{transform:translateX(19px);}

/* misc */
.spin{animation:spin 1s linear infinite;} @keyframes spin{to{transform:rotate(360deg)}}
.fade-in{animation:fade .4s ease;} @keyframes fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.gap10{gap:10px;}

/* responsive */
@media(max-width:960px){
  .app{grid-template-columns:64px 1fr;}
  .sidebar{padding:18px 10px;}
  .brand-name,.brand-sub,.nav-item span,.side-panel,.side-chan span{display:none;}
  .brand{justify-content:center; padding:6px 0 16px;}
  .nav-item{justify-content:center; padding:11px;}
  .grid-2,.ai-grid,.set-grid{grid-template-columns:1fr;}
  .metrics,.metrics.m3,.chan-grid{grid-template-columns:1fr 1fr;}
  .topbar-search{display:none;}
}
@media(max-width:620px){
  .metrics,.metrics.m3,.chan-grid{grid-template-columns:1fr;}
  .content,.topbar{padding-left:16px; padding-right:16px;}
  .sync-row{flex-direction:column; gap:10px;} .sync-conn{display:none;}
  .sync-tile{flex:1 1 auto; width:100%;}
}
@media(prefers-reduced-motion:reduce){
  .fade-in,.toast,.sync-bead,.spin{animation:none !important;}
  .sync-tile,.sync-stock,.toggle,.toggle span{transition:none !important;}
}
.helm button:focus-visible,.helm input:focus-visible,.helm select:focus-visible,.helm textarea:focus-visible{outline:2px solid var(--jade); outline-offset:2px;}
`;
