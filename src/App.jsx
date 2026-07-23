import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, Bus as BusIcon, Route as RouteIcon, CalendarDays,
  Images, Search, Plus, Pencil, Trash2, X, Sun, Moon, LogOut, ChevronLeft,
  ChevronRight, Filter, Download, Printer, Menu, MapPin, Clock, Phone,
  CheckCircle2, AlertTriangle, Loader2, Eye, Ticket, TrendingUp, Lock,
  User as UserIcon, ArrowRight, Info, CalendarClock, BadgeCheck, CircleDot,
  Sparkles, ChevronDown, UploadCloud, FileSpreadsheet, RotateCcw
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import * as XLSX from "xlsx";

/* ============================== helpers ============================== */

const pad = (n) => String(n).padStart(2, "0");
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (base, n) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
const fmtDateLong = (key) => {
  const d = new Date(key + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};
const fmtDateShort = (key) => {
  const d = new Date(key + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};
const uid = (() => {
  let n = 1000;
  return (prefix) => `${prefix}-${n++}`;
})();
const currency = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

/* ============================== seed data ============================== */

const seedBuses = [
  { id: "BUS-1", name: "Viraj Express", number: "MH12 AB 1234", capacity: 40, driver: "Ramesh Pawar", contact: "+91 98220 11234", status: "Active",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop" },
  { id: "BUS-2", name: "Viraj Deluxe", number: "MH14 CD 5678", capacity: 32, driver: "Suresh Patil", contact: "+91 98230 22345", status: "Active",
    image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1200&auto=format&fit=crop" },
  { id: "BUS-3", name: "Viraj Sleeper", number: "MH31 EF 9012", capacity: 36, driver: "Anil Kumar", contact: "+91 98240 33456", status: "Active",
    image: "https://images.unsplash.com/photo-1570125909517-53cb21c89ff2?q=80&w=1200&auto=format&fit=crop" },
  { id: "BUS-4", name: "Viraj Volvo", number: "MH04 GH 3456", capacity: 45, driver: "Vikram Singh", contact: "+91 98250 44567", status: "Inactive",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop&sat=-20" },
  { id: "BUS-5", name: "Viraj Mini", number: "MH12 IJ 7890", capacity: 20, driver: "Deepak Jadhav", contact: "+91 98260 55678", status: "Active",
    image: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?q=80&w=1200&auto=format&fit=crop" },
];

const seedRoutes = [
  { id: "RT-1", name: "Pune – Mumbai Express", from: "Pune", to: "Mumbai", departure: "22:30", duration: "3h 30m",
    stops: [
      { name: "Pune (Shivajinagar)", time: "22:30", type: "start" },
      { name: "Lonavala", time: "23:20", type: "stop" },
      { name: "Panvel", time: "00:45", type: "stop" },
      { name: "Mumbai (Dadar)", time: "02:00", type: "end" },
    ] },
  { id: "RT-2", name: "Pune – Goa Highway", from: "Pune", to: "Goa", departure: "21:00", duration: "9h 30m",
    stops: [
      { name: "Pune (Swargate)", time: "21:00", type: "start" },
      { name: "Kolhapur", time: "00:30", type: "stop" },
      { name: "Belgaum", time: "02:15", type: "stop" },
      { name: "Panaji, Goa", time: "06:30", type: "end" },
    ] },
  { id: "RT-3", name: "Nagpur – Pune Cruiser", from: "Nagpur", to: "Pune", departure: "18:00", duration: "12h 15m",
    stops: [
      { name: "Nagpur", time: "18:00", type: "start" },
      { name: "Aurangabad", time: "23:45", type: "stop" },
      { name: "Ahmednagar", time: "03:30", type: "stop" },
      { name: "Pune (Wakad)", time: "06:15", type: "end" },
    ] },
  { id: "RT-4", name: "Pune – Nashik Connect", from: "Pune", to: "Nashik", departure: "07:00", duration: "4h 45m",
    stops: [
      { name: "Pune (Hinjewadi)", time: "07:00", type: "start" },
      { name: "Sangamner", time: "09:30", type: "stop" },
      { name: "Nashik (CBS)", time: "11:45", type: "end" },
    ] },
];

const routeById = (id) => seedRoutes.find((r) => r.id === id);
const busById = (id, buses) => buses.find((b) => b.id === id);

const seedTrips = [
  { id: "TRP-1", busId: "BUS-1", routeId: "RT-1", dateOffset: 0, departure: "22:30", arrival: "02:00", seats: 40 },
  { id: "TRP-2", busId: "BUS-2", routeId: "RT-2", dateOffset: 0, departure: "21:00", arrival: "06:30", seats: 32 },
  { id: "TRP-3", busId: "BUS-3", routeId: "RT-3", dateOffset: 1, departure: "18:00", arrival: "06:15", seats: 36 },
  { id: "TRP-4", busId: "BUS-1", routeId: "RT-1", dateOffset: 1, departure: "22:30", arrival: "02:00", seats: 40 },
  { id: "TRP-5", busId: "BUS-5", routeId: "RT-4", dateOffset: 1, departure: "07:00", arrival: "11:45", seats: 20 },
  { id: "TRP-6", busId: "BUS-2", routeId: "RT-2", dateOffset: 2, departure: "21:00", arrival: "06:30", seats: 32 },
  { id: "TRP-7", busId: "BUS-1", routeId: "RT-1", dateOffset: 2, departure: "22:30", arrival: "02:00", seats: 40 },
  { id: "TRP-8", busId: "BUS-3", routeId: "RT-3", dateOffset: 3, departure: "18:00", arrival: "06:15", seats: 36 },
  { id: "TRP-9", busId: "BUS-5", routeId: "RT-4", dateOffset: 4, departure: "07:00", arrival: "11:45", seats: 20 },
  { id: "TRP-10", busId: "BUS-1", routeId: "RT-1", dateOffset: 4, departure: "22:30", arrival: "02:00", seats: 40 },
  { id: "TRP-11", busId: "BUS-2", routeId: "RT-2", dateOffset: 5, departure: "21:00", arrival: "06:30", seats: 32 },
  { id: "TRP-12", busId: "BUS-1", routeId: "RT-1", dateOffset: 6, departure: "22:30", arrival: "02:00", seats: 40 },
  { id: "TRP-13", busId: "BUS-3", routeId: "RT-3", dateOffset: 7, departure: "18:00", arrival: "06:15", seats: 36 },
  { id: "TRP-14", busId: "BUS-5", routeId: "RT-4", dateOffset: -1, departure: "07:00", arrival: "11:45", seats: 20 },
  { id: "TRP-15", busId: "BUS-2", routeId: "RT-2", dateOffset: -1, departure: "21:00", arrival: "06:30", seats: 32 },
].map((t) => ({ ...t, date: toKey(addDays(TODAY, t.dateOffset)) }));

const names = ["Aarav Deshmukh","Isha Kulkarni","Rohan Joshi","Sneha Patil","Kabir Shaikh","Priya Kale","Vivaan Bhosale","Ananya Gaikwad","Aditya More","Meera Nair","Karan Chavan","Riya Kadam","Yash Sawant","Tanvi Jadhav","Arjun Rane","Neha Wagh","Om Pawar","Sanika Shinde","Devansh Salunkhe","Pooja Thorat","Rahul Ghorpade","Simran Khan","Nikhil Bhagat","Anjali Vishwakarma"];
const pickups = ["Shivajinagar Stand","Swargate Depot","Wakad Chowk","Hinjewadi Phase 1","Kothrud Depot","Katraj Chowk","Viman Nagar","Baner Road"];
const notesList = ["", "", "Window seat requested", "Elderly passenger, assist boarding", "", "Traveling with luggage", "", "Group booking", ""];

function buildPassengers() {
  const list = [];
  let seatCounter = {};
  seedTrips.forEach((trip, ti) => {
    const count = 2 + ((ti * 3) % 4); // 2-5 passengers per trip
    for (let i = 0; i < count; i++) {
      const idx = (ti * 5 + i) % names.length;
      const route = routeById(trip.routeId);
      seatCounter[trip.id] = (seatCounter[trip.id] || 0) + 1;
      const seatNo = seatCounter[trip.id];
      const paid = (idx + i) % 3 !== 0;
      list.push({
        id: uid("PSG"),
        name: names[idx],
        mobile: `+91 9${(700000000 + ti * 137 + i * 91).toString().slice(0, 9)}`,
        pickup: pickups[idx % pickups.length],
        drop: route.to,
        date: trip.date,
        busId: trip.busId,
        routeId: trip.routeId,
        tripId: trip.id,
        seat: `S${seatNo}`,
        bookingTime: `${9 + (i % 8)}:${(idx % 6) * 10 || "00"} ${idx % 2 === 0 ? "AM" : "PM"}`,
        fare: 450 + (idx % 5) * 120,
        payment: paid ? "Paid" : "Pending",
        notes: notesList[idx % notesList.length],
      });
    }
  });
  return list;
}

const seedPassengers = buildPassengers();

/* ============================== small ui atoms ============================== */

function Toast({ toast, onClose }) {
  const icon = toast.type === "error" ? <AlertTriangle size={18} /> : toast.type === "warn" ? <Info size={18} /> : <CheckCircle2 size={18} />;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`vt-toast vt-toast-${toast.type}`}
    >
      <span className="vt-toast-icon">{icon}</span>
      <span>{toast.message}</span>
      <button onClick={onClose} className="vt-toast-close"><X size={14} /></button>
    </motion.div>
  );
}

function ConfirmDialog({ state, onCancel, onConfirm }) {
  if (!state) return null;
  return (
    <AnimatePresence>
      <motion.div className="vt-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
        <motion.div
          className="vt-confirm-card"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="vt-confirm-icon"><AlertTriangle size={22} /></div>
          <h3>Are you sure?</h3>
          <p>{state.message}</p>
          <div className="vt-confirm-actions">
            <button className="vt-btn vt-btn-ghost" onClick={onCancel}>Cancel</button>
            <button className="vt-btn vt-btn-danger" onClick={onConfirm}>Delete</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Modal({ open, onClose, title, subtitle, children, wide }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="vt-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className={`vt-modal ${wide ? "vt-modal-wide" : ""}`}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vt-modal-head">
              <div>
                <h3>{title}</h3>
                {subtitle && <p>{subtitle}</p>}
              </div>
              <button className="vt-icon-btn" onClick={onClose}><X size={18} /></button>
            </div>
            <div className="vt-modal-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, error, children, span }) {
  return (
    <div className={`vt-field ${span ? "vt-field-span" : ""}`}>
      <label>{label}</label>
      {children}
      {error && <span className="vt-field-error">{error}</span>}
    </div>
  );
}

function StatusPill({ status }) {
  const ok = status === "Active" || status === "Paid";
  return <span className={`vt-pill ${ok ? "vt-pill-good" : "vt-pill-bad"}`}><CircleDot size={11} />{status}</span>;
}

function Skeleton({ h = 16, w = "100%", r = 8 }) {
  return <div className="vt-skeleton" style={{ height: h, width: w, borderRadius: r }} />;
}

function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="vt-empty">
      <div className="vt-empty-icon">{icon}</div>
      <h4>{title}</h4>
      <p>{subtitle}</p>
      {action}
    </div>
  );
}

function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (pages <= 1) return null;
  return (
    <div className="vt-pagination">
      <button className="vt-page-btn" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} /></button>
      {Array.from({ length: pages }).map((_, i) => (
        <button key={i} className={`vt-page-btn ${page === i + 1 ? "vt-page-active" : ""}`} onClick={() => onChange(i + 1)}>{i + 1}</button>
      ))}
      <button className="vt-page-btn" disabled={page === pages} onClick={() => onChange(page + 1)}><ChevronRight size={16} /></button>
    </div>
  );
}

function Breadcrumb({ items }) {
  return (
    <div className="vt-breadcrumb">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight size={13} />}
          <span className={i === items.length - 1 ? "vt-crumb-active" : ""}>{it}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* ============================== login ============================== */

function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!username || !password) { setErr("Enter both username and password."); return; }
    setBusy(true);
    setErr("");
    setTimeout(() => {
      if (username.trim().toLowerCase() === "admin" && password === "viraj@123") {
        onLogin();
      } else {
        setErr("Invalid credentials. Try admin / viraj@123");
        setBusy(false);
      }
    }, 700);
  };

  return (
    <div className="vt-login-wrap">
      <div className="vt-login-bg">
        <div className="vt-blob vt-blob-1" />
        <div className="vt-blob vt-blob-2" />
        <div className="vt-road" />
      </div>
      <motion.div className="vt-login-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <div className="vt-login-brand">
          <div className="vt-logo"><BusIcon size={22} /></div>
          <div>
            <div className="vt-brand-name">Viraj Travels</div>
            <div className="vt-brand-sub">Fleet & Booking Control Center</div>
          </div>
        </div>
        <h1>Welcome back, Admin</h1>
        <p className="vt-login-desc">Sign in to manage passengers, buses, routes and trips.</p>
        <form onSubmit={submit}>
          <Field label="Username">
            <div className="vt-input-icon">
              <UserIcon size={16} />
              <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" autoComplete="username" />
            </div>
          </Field>
          <Field label="Password">
            <div className="vt-input-icon">
              <Lock size={16} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </div>
          </Field>
          {err && <div className="vt-login-error"><AlertTriangle size={14} /> {err}</div>}
          <button className="vt-btn vt-btn-primary vt-login-submit" type="submit" disabled={busy}>
            {busy ? <><Loader2 size={16} className="vt-spin" /> Verifying…</> : <>Sign in <ArrowRight size={16} /></>}
          </button>
        </form>
        <div className="vt-login-hint">Demo credentials — <b>admin</b> / <b>viraj@123</b></div>
      </motion.div>
    </div>
  );
}

/* ============================== sidebar / topbar ============================== */

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "passengers", label: "Passengers", icon: Users },
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "buses", label: "Buses", icon: BusIcon },
  { key: "routes", label: "Routes", icon: RouteIcon },
  { key: "trips", label: "Trip Sessions", icon: Ticket },
  { key: "gallery", label: "Bus Gallery", icon: Images },
];

function Sidebar({ page, setPage, open, setOpen }) {
  return (
    <>
      <AnimatePresence>
        {open && <motion.div className="vt-sidebar-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}
      </AnimatePresence>
      <aside className={`vt-sidebar ${open ? "vt-sidebar-open" : ""}`}>
        <div className="vt-sidebar-brand">
          <div className="vt-logo"><BusIcon size={20} /></div>
          <div>
            <div className="vt-brand-name">Viraj Travels</div>
            <div className="vt-brand-sub">Admin Console</div>
          </div>
        </div>
        <nav className="vt-nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = page === item.key;
            return (
              <button key={item.key} className={`vt-nav-item ${active ? "vt-nav-active" : ""}`} onClick={() => { setPage(item.key); setOpen(false); }}>
                <Icon size={17} />
                <span>{item.label}</span>
                {active && <motion.div className="vt-nav-dot" layoutId="navdot" />}
              </button>
            );
          })}
        </nav>
        <div className="vt-sidebar-foot">
          <Sparkles size={14} />
          <span>Premium fleet management</span>
        </div>
      </aside>
    </>
  );
}

function Topbar({ title, subtitle, onMenu, theme, setTheme, onLogout, onResetData }) {
  return (
    <header className="vt-topbar">
      <div className="vt-topbar-left">
        <button className="vt-icon-btn vt-only-mobile" onClick={onMenu}><Menu size={20} /></button>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="vt-topbar-right">
        <button className="vt-icon-btn" onClick={onResetData} title="Reset to demo data"><RotateCcw size={17} /></button>
        <button className="vt-icon-btn" onClick={() => setTheme(theme === "light" ? "dark" : "light")} title="Toggle theme">
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <div className="vt-avatar"><UserIcon size={16} /></div>
        <button className="vt-icon-btn" onClick={onLogout} title="Log out"><LogOut size={18} /></button>
      </div>
    </header>
  );
}

/* ============================== dashboard ============================== */

function StatCard({ icon: Icon, label, value, delta, accent, delay }) {
  return (
    <motion.div className={`vt-card vt-stat vt-accent-${accent}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.45 }} whileHover={{ y: -4 }}>
      <div className="vt-stat-top">
        <div className="vt-stat-icon"><Icon size={19} /></div>
        {delta && <span className="vt-stat-delta"><TrendingUp size={12} /> {delta}</span>}
      </div>
      <div className="vt-stat-value">{value}</div>
      <div className="vt-stat-label">{label}</div>
    </motion.div>
  );
}

function Dashboard({ passengers, buses, routes, trips }) {
  const todayKey = toKey(TODAY);
  const todaysBookings = passengers.filter((p) => p.date === todayKey).length;
  const upcoming = trips.filter((t) => t.date >= todayKey).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);

  const last7 = Array.from({ length: 7 }).map((_, i) => {
    const d = addDays(TODAY, i - 6);
    const key = toKey(d);
    return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), bookings: passengers.filter((p) => p.date === key).length };
  });

  const revenueByRoute = routes.map((r) => ({
    name: r.name.split(" ")[0] + "–" + r.to,
    revenue: passengers.filter((p) => p.routeId === r.id).reduce((s, p) => s + p.fare, 0),
  }));

  const paymentSplit = [
    { name: "Paid", value: passengers.filter((p) => p.payment === "Paid").length },
    { name: "Pending", value: passengers.filter((p) => p.payment === "Pending").length },
  ];
  const PIE_COLORS = ["#2563eb", "#f97316"];

  return (
    <div className="vt-page">
      <div className="vt-stat-grid">
        <StatCard icon={Users} label="Total Passengers" value={passengers.length} delta="+12% this month" accent="blue" delay={0} />
        <StatCard icon={RouteIcon} label="Total Routes" value={routes.length} accent="orange" delay={0.05} />
        <StatCard icon={BusIcon} label="Total Buses" value={buses.length} accent="navy" delay={0.1} />
        <StatCard icon={Ticket} label="Today's Bookings" value={todaysBookings} accent="blue" delay={0.15} />
        <StatCard icon={CalendarClock} label="Upcoming Trips" value={trips.filter((t) => t.date >= todayKey).length} accent="orange" delay={0.2} />
      </div>

      <div className="vt-grid-2">
        <motion.div className="vt-card vt-chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <div className="vt-card-head">
            <h3>Bookings — last 7 days</h3>
            <span className="vt-muted-tag">Live overview</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={last7}>
              <defs>
                <linearGradient id="vtArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--vt-grid)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "var(--vt-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "var(--vt-muted)" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }} />
              <Area type="monotone" dataKey="bookings" stroke="#2563eb" strokeWidth={2.5} fill="url(#vtArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="vt-card vt-chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="vt-card-head">
            <h3>Payment status</h3>
            <span className="vt-muted-tag">All bookings</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={paymentSplit} innerRadius={55} outerRadius={82} paddingAngle={4} dataKey="value">
                {paymentSplit.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="vt-grid-2">
        <motion.div className="vt-card vt-chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
          <div className="vt-card-head">
            <h3>Revenue by route</h3>
            <span className="vt-muted-tag">Cumulative fares</span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={revenueByRoute}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--vt-grid)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--vt-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "var(--vt-muted)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }} formatter={(v) => currency(v)} />
              <Bar dataKey="revenue" fill="#f97316" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="vt-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }}>
          <div className="vt-card-head">
            <h3>Upcoming trips</h3>
            <span className="vt-muted-tag">Next departures</span>
          </div>
          <div className="vt-upcoming-list">
            {upcoming.length === 0 && <EmptyState icon={<CalendarClock size={26} />} title="No upcoming trips" subtitle="Schedule a new trip session to see it here." />}
            {upcoming.map((t) => {
              const route = routeById(t.routeId);
              const bus = busById(t.busId, buses);
              return (
                <div className="vt-upcoming-item" key={t.id}>
                  <div className="vt-upcoming-date">
                    <div className="vt-upcoming-day">{new Date(t.date + "T00:00:00").getDate()}</div>
                    <div className="vt-upcoming-mon">{new Date(t.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</div>
                  </div>
                  <div className="vt-upcoming-info">
                    <div className="vt-upcoming-title">{route?.name}</div>
                    <div className="vt-upcoming-sub"><BusIcon size={12} /> {bus?.name} · <Clock size={12} /> {t.departure}</div>
                  </div>
                  <span className="vt-pill vt-pill-good">{t.seats} seats</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================== passengers ============================== */

const emptyPassenger = { name: "", mobile: "", pickup: "", drop: "", date: toKey(TODAY), busId: "", routeId: "", seat: "", bookingTime: "", fare: "", payment: "Pending", notes: "" };

function PassengerForm({ value, onChange, buses, routes, errors }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="vt-form-grid">
      <Field label="Passenger name" error={errors.name}><input value={value.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Aarav Deshmukh" /></Field>
      <Field label="Mobile number" error={errors.mobile}><input value={value.mobile} onChange={(e) => set("mobile", e.target.value)} placeholder="+91 98xxxxxxx" /></Field>
      <Field label="Pickup location" error={errors.pickup}><input value={value.pickup} onChange={(e) => set("pickup", e.target.value)} placeholder="e.g. Shivajinagar Stand" /></Field>
      <Field label="Drop location" error={errors.drop}><input value={value.drop} onChange={(e) => set("drop", e.target.value)} placeholder="e.g. Mumbai" /></Field>
      <Field label="Travel date" error={errors.date}><input type="date" value={value.date} onChange={(e) => set("date", e.target.value)} /></Field>
      <Field label="Bus" error={errors.busId}>
        <select value={value.busId} onChange={(e) => set("busId", e.target.value)}>
          <option value="">Select bus</option>
          {buses.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.number})</option>)}
        </select>
      </Field>
      <Field label="Route" error={errors.routeId}>
        <select value={value.routeId} onChange={(e) => set("routeId", e.target.value)}>
          <option value="">Select route</option>
          {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Field>
      <Field label="Seat number" error={errors.seat}><input value={value.seat} onChange={(e) => set("seat", e.target.value)} placeholder="e.g. S4" /></Field>
      <Field label="Booking time" error={errors.bookingTime}><input value={value.bookingTime} onChange={(e) => set("bookingTime", e.target.value)} placeholder="e.g. 10:30 AM" /></Field>
      <Field label="Fare (₹)" error={errors.fare}><input type="number" value={value.fare} onChange={(e) => set("fare", e.target.value)} placeholder="e.g. 650" /></Field>
      <Field label="Payment status">
        <select value={value.payment} onChange={(e) => set("payment", e.target.value)}>
          <option>Paid</option>
          <option>Pending</option>
        </select>
      </Field>
      <Field label="Notes" span><textarea rows={2} value={value.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Optional notes…" /></Field>
    </div>
  );
}

function PassengersPage({ passengers, setPassengers, buses, routes, showToast, askConfirm }) {
  const [query, setQuery] = useState("");
  const [filterBus, setFilterBus] = useState("");
  const [filterRoute, setFilterRoute] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPassenger);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    return passengers.filter((p) => {
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.mobile.includes(q);
      const matchesBus = !filterBus || p.busId === filterBus;
      const matchesRoute = !filterRoute || p.routeId === filterRoute;
      const matchesDate = !filterDate || p.date === filterDate;
      return matchesQuery && matchesBus && matchesRoute && matchesDate;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [passengers, query, filterBus, filterRoute, filterDate]);

  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [query, filterBus, filterRoute, filterDate]);

  const openAdd = () => { setEditing(null); setForm(emptyPassenger); setErrors({}); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p.id); setForm(p); setErrors({}); setModalOpen(true); };

  const validate = (f) => {
    const e = {};
    if (!f.name.trim()) e.name = "Required";
    if (!f.mobile.trim() || f.mobile.replace(/\D/g, "").length < 10) e.mobile = "Enter a valid mobile number";
    if (!f.pickup.trim()) e.pickup = "Required";
    if (!f.drop.trim()) e.drop = "Required";
    if (!f.date) e.date = "Required";
    if (!f.busId) e.busId = "Required";
    if (!f.routeId) e.routeId = "Required";
    if (!f.seat.trim()) e.seat = "Required";
    if (!f.fare || Number(f.fare) <= 0) e.fare = "Enter a valid fare";
    return e;
  };

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (editing) {
      setPassengers((prev) => prev.map((p) => (p.id === editing ? { ...form, id: editing, fare: Number(form.fare) } : p)));
      showToast("Passenger details updated", "success");
    } else {
      setPassengers((prev) => [{ ...form, id: uid("PSG"), fare: Number(form.fare) }, ...prev]);
      showToast("Passenger added successfully", "success");
    }
    setModalOpen(false);
  };

  const remove = (p) => {
    askConfirm(`Remove ${p.name} from the passenger list?`, () => {
      setPassengers((prev) => prev.filter((x) => x.id !== p.id));
      showToast("Passenger record deleted", "success");
    });
  };

  const exportExcel = () => {
    const rows = filtered.map((p) => ({
      Name: p.name, Mobile: p.mobile, Pickup: p.pickup, Drop: p.drop, Date: p.date,
      Bus: busById(p.busId, buses)?.name || "", Seat: p.seat, "Booking Time": p.bookingTime,
      Fare: p.fare, Payment: p.payment, Notes: p.notes,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Passengers");
    XLSX.writeFile(wb, "viraj-passengers.xlsx");
    showToast("Excel file exported", "success");
  };

  const printList = () => window.print();

  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Passenger Management"]} />
      <div className="vt-toolbar">
        <div className="vt-search-box">
          <Search size={16} />
          <input placeholder="Search by name or mobile…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button className={`vt-btn vt-btn-ghost ${showFilters ? "vt-btn-ghost-active" : ""}`} onClick={() => setShowFilters((s) => !s)}>
          <Filter size={15} /> Filters {(filterBus || filterRoute || filterDate) && <span className="vt-filter-dot" />}
        </button>
        <button className="vt-btn vt-btn-ghost" onClick={exportExcel}><FileSpreadsheet size={15} /> Export Excel</button>
        <button className="vt-btn vt-btn-ghost" onClick={printList}><Printer size={15} /> Print</button>
        <button className="vt-btn vt-btn-primary" onClick={openAdd}><Plus size={15} /> Add Passenger</button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div className="vt-filter-bar" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <Field label="Bus">
              <select value={filterBus} onChange={(e) => setFilterBus(e.target.value)}>
                <option value="">All buses</option>
                {buses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </Field>
            <Field label="Route">
              <select value={filterRoute} onChange={(e) => setFilterRoute(e.target.value)}>
                <option value="">All routes</option>
                {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </Field>
            <Field label="Travel date"><input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} /></Field>
            <button className="vt-btn vt-btn-ghost" onClick={() => { setFilterBus(""); setFilterRoute(""); setFilterDate(""); }}>Clear</button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="vt-card vt-table-card" layout>
        <div className="vt-table-wrap">
          <table className="vt-table">
            <thead>
              <tr>
                <th>Passenger</th><th>Route</th><th>Bus / Seat</th><th>Date</th><th>Fare</th><th>Payment</th><th></th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((p) => {
                const bus = busById(p.busId, buses);
                const route = routeById(p.routeId);
                return (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} layout>
                    <td>
                      <div className="vt-cell-title">{p.name}</div>
                      <div className="vt-cell-sub"><Phone size={11} /> {p.mobile}</div>
                    </td>
                    <td>
                      <div className="vt-cell-title">{p.pickup} <ArrowRight size={11} className="vt-arrow" /> {p.drop}</div>
                      <div className="vt-cell-sub">{route?.name}</div>
                    </td>
                    <td>
                      <div className="vt-cell-title">{bus?.name || "—"}</div>
                      <div className="vt-cell-sub">Seat {p.seat}</div>
                    </td>
                    <td>{fmtDateShort(p.date)}</td>
                    <td>{currency(p.fare)}</td>
                    <td><StatusPill status={p.payment} /></td>
                    <td>
                      <div className="vt-row-actions">
                        <button className="vt-icon-btn" onClick={() => openEdit(p)}><Pencil size={15} /></button>
                        <button className="vt-icon-btn vt-icon-btn-danger" onClick={() => remove(p)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {pageData.length === 0 && (
            <EmptyState icon={<Users size={26} />} title="No passengers found" subtitle="Try adjusting your search or filters, or add a new passenger."
              action={<button className="vt-btn vt-btn-primary" onClick={openAdd}><Plus size={15} /> Add Passenger</button>} />
          )}
        </div>
        <div className="vt-table-foot">
          <span className="vt-muted-tag">{filtered.length} passenger{filtered.length !== 1 ? "s" : ""} found</span>
          <Pagination page={page} total={filtered.length} perPage={perPage} onChange={setPage} />
        </div>
      </motion.div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit passenger" : "Add passenger"} subtitle="Fill in booking details for this passenger." wide>
        <PassengerForm value={form} onChange={setForm} buses={buses} routes={routes} errors={errors} />
        <div className="vt-modal-actions">
          <button className="vt-btn vt-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="vt-btn vt-btn-primary" onClick={save}>{editing ? "Save changes" : "Add passenger"}</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================== calendar ============================== */

function CalendarPage({ passengers, buses, routes }) {
  const [cursor, setCursor] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [selected, setSelected] = useState(toKey(TODAY));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const countsByDate = useMemo(() => {
    const map = {};
    passengers.forEach((p) => { map[p.date] = (map[p.date] || 0) + 1; });
    return map;
  }, [passengers]);

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selectedPassengers = passengers.filter((p) => p.date === selected).sort((a, b) => a.bookingTime.localeCompare(b.bookingTime));

  const jump = (n) => setCursor(new Date(year, month + n, 1));

  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Calendar View"]} />
      <div className="vt-calendar-grid">
        <motion.div className="vt-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="vt-cal-head">
            <button className="vt-icon-btn" onClick={() => jump(-1)}><ChevronLeft size={18} /></button>
            <h3>{cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
            <button className="vt-icon-btn" onClick={() => jump(1)}><ChevronRight size={18} /></button>
          </div>
          <div className="vt-cal-weekdays">
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="vt-cal-days">
            {cells.map((d, i) => {
              if (d === null) return <div key={i} className="vt-cal-cell vt-cal-empty" />;
              const key = toKey(new Date(year, month, d));
              const count = countsByDate[key] || 0;
              const isToday = key === toKey(TODAY);
              const isSelected = key === selected;
              return (
                <button key={i} className={`vt-cal-cell ${isSelected ? "vt-cal-selected" : ""} ${isToday ? "vt-cal-today" : ""}`} onClick={() => setSelected(key)}>
                  <span className="vt-cal-num">{d}</span>
                  {count > 0 && <span className="vt-cal-count">{count}</span>}
                </button>
              );
            })}
          </div>
          <div className="vt-cal-legend">
            <span><span className="vt-legend-dot vt-legend-today" /> Today</span>
            <span><span className="vt-legend-dot vt-legend-count" /> Has bookings</span>
          </div>
        </motion.div>

        <motion.div className="vt-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <div className="vt-card-head">
            <h3>{fmtDateLong(selected)}</h3>
            <span className="vt-muted-tag">{selectedPassengers.length} traveling</span>
          </div>
          <div className="vt-day-list">
            {selectedPassengers.length === 0 && <EmptyState icon={<CalendarDays size={26} />} title="No travel scheduled" subtitle="No passengers are booked for this date." />}
            {selectedPassengers.map((p) => {
              const bus = busById(p.busId, buses);
              const route = routeById(p.routeId);
              return (
                <div key={p.id} className="vt-day-item">
                  <div className="vt-day-item-top">
                    <div className="vt-cell-title">{p.name}</div>
                    <span className="vt-pill vt-pill-good">Seat {p.seat}</span>
                  </div>
                  <div className="vt-day-item-meta">
                    <span><BusIcon size={12} /> {bus?.name}</span>
                    <span><RouteIcon size={12} /> {route?.name}</span>
                    <span><Clock size={12} /> {p.bookingTime}</span>
                  </div>
                  <div className="vt-day-item-route"><MapPin size={11} /> {p.pickup} <ArrowRight size={11} className="vt-arrow" /> {p.drop}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================== buses ============================== */

const emptyBus = { name: "", number: "", capacity: "", driver: "", contact: "", status: "Active", image: "" };

function BusesPage({ buses, setBuses, showToast, askConfirm }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyBus);
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);

  const openAdd = () => { setEditing(null); setForm(emptyBus); setErrors({}); setModalOpen(true); };
  const openEdit = (b) => { setEditing(b.id); setForm(b); setErrors({}); setModalOpen(true); };

  const onImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const validate = (f) => {
    const e = {};
    if (!f.name.trim()) e.name = "Required";
    if (!f.number.trim()) e.number = "Required";
    if (!f.capacity || Number(f.capacity) <= 0) e.capacity = "Enter a valid number";
    if (!f.driver.trim()) e.driver = "Required";
    if (!f.contact.trim()) e.contact = "Required";
    return e;
  };

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    const img = form.image || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop";
    if (editing) {
      setBuses((prev) => prev.map((b) => (b.id === editing ? { ...form, id: editing, capacity: Number(form.capacity), image: img } : b)));
      showToast("Bus details updated", "success");
    } else {
      setBuses((prev) => [{ ...form, id: uid("BUS"), capacity: Number(form.capacity), image: img }, ...prev]);
      showToast("Bus added to fleet", "success");
    }
    setModalOpen(false);
  };

  const remove = (b) => {
    askConfirm(`Remove ${b.name} (${b.number}) from the fleet?`, () => {
      setBuses((prev) => prev.filter((x) => x.id !== b.id));
      showToast("Bus removed", "success");
    });
  };

  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Bus Management"]} />
      <div className="vt-toolbar">
        <div className="vt-toolbar-title-block">
          <h3>Fleet overview</h3>
          <p className="vt-muted-tag">{buses.length} buses registered</p>
        </div>
        <button className="vt-btn vt-btn-primary" onClick={openAdd}><Plus size={15} /> Add Bus</button>
      </div>
      <div className="vt-bus-grid">
        {buses.map((b, i) => (
          <motion.div className="vt-card vt-bus-card" key={b.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -5 }}>
            <div className="vt-bus-image" style={{ backgroundImage: `url(${b.image})` }}>
              <span className={`vt-pill vt-bus-status ${b.status === "Active" ? "vt-pill-good" : "vt-pill-bad"}`}>{b.status}</span>
            </div>
            <div className="vt-bus-body">
              <div className="vt-cell-title">{b.name}</div>
              <div className="vt-cell-sub">{b.number}</div>
              <div className="vt-bus-meta">
                <span><Users size={12} /> {b.capacity} seats</span>
                <span><UserIcon size={12} /> {b.driver}</span>
              </div>
              <div className="vt-bus-meta"><Phone size={12} /> {b.contact}</div>
              <div className="vt-row-actions vt-bus-actions">
                <button className="vt-btn vt-btn-ghost vt-btn-sm" onClick={() => openEdit(b)}><Pencil size={13} /> Edit</button>
                <button className="vt-icon-btn vt-icon-btn-danger" onClick={() => remove(b)}><Trash2 size={15} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit bus" : "Add new bus"} subtitle="Keep your fleet information up to date.">
        <div className="vt-form-grid">
          <Field label="Bus name" error={errors.name}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Viraj Express" /></Field>
          <Field label="Bus number" error={errors.number}><input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="e.g. MH12 AB 1234" /></Field>
          <Field label="Capacity" error={errors.capacity}><input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="e.g. 40" /></Field>
          <Field label="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option>Active</option><option>Inactive</option>
            </select>
          </Field>
          <Field label="Driver name" error={errors.driver}><input value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })} placeholder="e.g. Ramesh Pawar" /></Field>
          <Field label="Driver contact" error={errors.contact}><input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="+91 98xxxxxxx" /></Field>
          <Field label="Bus image" span>
            <div className="vt-upload-row">
              <button type="button" className="vt-btn vt-btn-ghost" onClick={() => fileRef.current?.click()}><UploadCloud size={15} /> Upload image</button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onImage} />
              {form.image && <img src={form.image} alt="preview" className="vt-upload-preview" />}
            </div>
          </Field>
        </div>
        <div className="vt-modal-actions">
          <button className="vt-btn vt-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="vt-btn vt-btn-primary" onClick={save}>{editing ? "Save changes" : "Add bus"}</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================== routes ============================== */

const emptyStop = { name: "", time: "" };
const emptyRoute = { name: "", from: "", to: "", departure: "", duration: "", stops: [] };

function RoutesPage({ routes, setRoutes, showToast, askConfirm }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyRoute);
  const [errors, setErrors] = useState({});
  const [expanded, setExpanded] = useState(routes[0]?.id || null);

  const openAdd = () => { setEditing(null); setForm(emptyRoute); setErrors({}); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r.id); setForm(r); setErrors({}); setModalOpen(true); };

  const addStop = () => setForm((f) => ({ ...f, stops: [...f.stops, { ...emptyStop }] }));
  const updateStop = (i, key, val) => setForm((f) => ({ ...f, stops: f.stops.map((s, idx) => (idx === i ? { ...s, [key]: val } : s)) }));
  const removeStop = (i) => setForm((f) => ({ ...f, stops: f.stops.filter((_, idx) => idx !== i) }));

  const validate = (f) => {
    const e = {};
    if (!f.name.trim()) e.name = "Required";
    if (!f.from.trim()) e.from = "Required";
    if (!f.to.trim()) e.to = "Required";
    if (!f.departure.trim()) e.departure = "Required";
    if (!f.duration.trim()) e.duration = "Required";
    return e;
  };

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    const stops = form.stops.filter((s) => s.name.trim());
    const finalStops = stops.map((s, i) => ({ ...s, type: i === 0 ? "start" : i === stops.length - 1 ? "end" : "stop" }));
    if (editing) {
      setRoutes((prev) => prev.map((r) => (r.id === editing ? { ...form, id: editing, stops: finalStops } : r)));
      showToast("Route updated", "success");
    } else {
      const id = uid("RT");
      setRoutes((prev) => [{ ...form, id, stops: finalStops }, ...prev]);
      showToast("New route created", "success");
      setExpanded(id);
    }
    setModalOpen(false);
  };

  const remove = (r) => {
    askConfirm(`Delete route "${r.name}"? Related trips may be affected.`, () => {
      setRoutes((prev) => prev.filter((x) => x.id !== r.id));
      showToast("Route deleted", "success");
    });
  };

  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Route Management"]} />
      <div className="vt-toolbar">
        <div className="vt-toolbar-title-block">
          <h3>Routes & timelines</h3>
          <p className="vt-muted-tag">{routes.length} active routes</p>
        </div>
        <button className="vt-btn vt-btn-primary" onClick={openAdd}><Plus size={15} /> Add Route</button>
      </div>

      <div className="vt-routes-list">
        {routes.map((r, i) => {
          const open = expanded === r.id;
          return (
            <motion.div className="vt-card vt-route-card" key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <button className="vt-route-head" onClick={() => setExpanded(open ? null : r.id)}>
                <div className="vt-route-head-left">
                  <div className="vt-route-icon"><RouteIcon size={17} /></div>
                  <div>
                    <div className="vt-cell-title">{r.name}</div>
                    <div className="vt-cell-sub">{r.from} <ArrowRight size={11} className="vt-arrow" /> {r.to} · {r.duration}</div>
                  </div>
                </div>
                <div className="vt-route-head-right">
                  <span className="vt-muted-tag"><Clock size={12} /> Departs {r.departure}</span>
                  <motion.div animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={18} /></motion.div>
                </div>
              </button>
              <AnimatePresence>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="vt-route-body">
                    <div className="vt-timeline">
                      {r.stops.map((s, si) => (
                        <div className="vt-timeline-item" key={si}>
                          <div className={`vt-timeline-dot ${s.type}`} />
                          {si < r.stops.length - 1 && <div className="vt-timeline-line" />}
                          <div className="vt-timeline-content">
                            <div className="vt-cell-title">{s.name}</div>
                            <div className="vt-cell-sub"><Clock size={11} /> {s.time} {s.type === "start" && "· Departure"}{s.type === "end" && "· Arrival"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="vt-row-actions vt-route-actions">
                      <button className="vt-btn vt-btn-ghost vt-btn-sm" onClick={() => openEdit(r)}><Pencil size={13} /> Edit route</button>
                      <button className="vt-btn vt-btn-ghost vt-btn-sm vt-btn-danger-text" onClick={() => remove(r)}><Trash2 size={13} /> Delete</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit route" : "Create new route"} subtitle="Define stops and timings for this route." wide>
        <div className="vt-form-grid">
          <Field label="Route name" error={errors.name}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Pune – Mumbai Express" /></Field>
          <Field label="Departure time" error={errors.departure}><input value={form.departure} onChange={(e) => setForm({ ...form, departure: e.target.value })} placeholder="e.g. 22:30" /></Field>
          <Field label="Starting location" error={errors.from}><input value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="e.g. Pune" /></Field>
          <Field label="Destination" error={errors.to}><input value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="e.g. Mumbai" /></Field>
          <Field label="Estimated duration" error={errors.duration}><input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 3h 30m" /></Field>
        </div>
        <div className="vt-stops-editor">
          <div className="vt-stops-head">
            <h4>Intermediate stops</h4>
            <button className="vt-btn vt-btn-ghost vt-btn-sm" onClick={addStop}><Plus size={13} /> Add stop</button>
          </div>
          {form.stops.length === 0 && <p className="vt-muted-tag">No stops added yet — add the starting point, intermediate stops, and destination.</p>}
          {form.stops.map((s, i) => (
            <div className="vt-stop-row" key={i}>
              <input placeholder="Stop name" value={s.name} onChange={(e) => updateStop(i, "name", e.target.value)} />
              <input placeholder="Time (e.g. 23:20)" value={s.time} onChange={(e) => updateStop(i, "time", e.target.value)} />
              <button className="vt-icon-btn vt-icon-btn-danger" onClick={() => removeStop(i)}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <div className="vt-modal-actions">
          <button className="vt-btn vt-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="vt-btn vt-btn-primary" onClick={save}>{editing ? "Save changes" : "Create route"}</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================== trips ============================== */

const emptyTrip = { busId: "", routeId: "", date: toKey(TODAY), departure: "", arrival: "", seats: "" };

function TripsPage({ trips, setTrips, buses, routes, passengers, showToast, askConfirm }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTrip);
  const [errors, setErrors] = useState({});
  const [filterDate, setFilterDate] = useState("");

  const openAdd = () => { setEditing(null); setForm(emptyTrip); setErrors({}); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t.id); setForm(t); setErrors({}); setModalOpen(true); };

  const validate = (f) => {
    const e = {};
    if (!f.busId) e.busId = "Required";
    if (!f.routeId) e.routeId = "Required";
    if (!f.date) e.date = "Required";
    if (!f.departure.trim()) e.departure = "Required";
    if (!f.arrival.trim()) e.arrival = "Required";
    if (!f.seats || Number(f.seats) <= 0) e.seats = "Enter valid seats";
    return e;
  };

  const save = () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (editing) {
      setTrips((prev) => prev.map((t) => (t.id === editing ? { ...form, id: editing, seats: Number(form.seats) } : t)));
      showToast("Trip session updated", "success");
    } else {
      setTrips((prev) => [{ ...form, id: uid("TRP"), seats: Number(form.seats) }, ...prev]);
      showToast("Trip session scheduled", "success");
    }
    setModalOpen(false);
  };

  const remove = (t) => {
    askConfirm("Cancel this trip session? Assigned passengers will remain in records.", () => {
      setTrips((prev) => prev.filter((x) => x.id !== t.id));
      showToast("Trip session removed", "success");
    });
  };

  const sorted = useMemo(() => trips.filter((t) => !filterDate || t.date === filterDate).sort((a, b) => b.date.localeCompare(a.date)), [trips, filterDate]);

  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Trip Sessions"]} />
      <div className="vt-toolbar">
        <div className="vt-toolbar-title-block">
          <h3>Scheduled trip sessions</h3>
          <p className="vt-muted-tag">Multiple buses can run the same route on different sessions</p>
        </div>
        <input type="date" className="vt-date-filter" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        <button className="vt-btn vt-btn-primary" onClick={openAdd}><Plus size={15} /> New Trip Session</button>
      </div>

      <motion.div className="vt-card vt-table-card" layout>
        <div className="vt-table-wrap">
          <table className="vt-table">
            <thead><tr><th>Route</th><th>Bus</th><th>Date</th><th>Departure → Arrival</th><th>Occupancy</th><th></th></tr></thead>
            <tbody>
              {sorted.map((t) => {
                const route = routeById(t.routeId);
                const bus = busById(t.busId, buses);
                const assigned = passengers.filter((p) => p.tripId === t.id || (p.busId === t.busId && p.routeId === t.routeId && p.date === t.date)).length;
                const pct = Math.min(100, Math.round((assigned / t.seats) * 100));
                return (
                  <tr key={t.id}>
                    <td><div className="vt-cell-title">{route?.name}</div><div className="vt-cell-sub">{route?.from} <ArrowRight size={11} className="vt-arrow" /> {route?.to}</div></td>
                    <td><div className="vt-cell-title">{bus?.name}</div><div className="vt-cell-sub">{bus?.number}</div></td>
                    <td>{fmtDateShort(t.date)}</td>
                    <td>{t.departure} <ArrowRight size={11} className="vt-arrow" /> {t.arrival}</td>
                    <td>
                      <div className="vt-occ-bar"><div className="vt-occ-fill" style={{ width: `${pct}%` }} /></div>
                      <div className="vt-cell-sub">{assigned}/{t.seats} seats</div>
                    </td>
                    <td>
                      <div className="vt-row-actions">
                        <button className="vt-icon-btn" onClick={() => openEdit(t)}><Pencil size={15} /></button>
                        <button className="vt-icon-btn vt-icon-btn-danger" onClick={() => remove(t)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sorted.length === 0 && <EmptyState icon={<Ticket size={26} />} title="No trip sessions" subtitle="Schedule a bus on a route to get started." />}
        </div>
      </motion.div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit trip session" : "New trip session"} subtitle="Assign a bus to a route for a specific date.">
        <div className="vt-form-grid">
          <Field label="Bus" error={errors.busId}>
            <select value={form.busId} onChange={(e) => setForm({ ...form, busId: e.target.value })}>
              <option value="">Select bus</option>
              {buses.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.number})</option>)}
            </select>
          </Field>
          <Field label="Route" error={errors.routeId}>
            <select value={form.routeId} onChange={(e) => setForm({ ...form, routeId: e.target.value })}>
              <option value="">Select route</option>
              {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Date" error={errors.date}><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Available seats" error={errors.seats}><input type="number" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} placeholder="e.g. 40" /></Field>
          <Field label="Departure time" error={errors.departure}><input value={form.departure} onChange={(e) => setForm({ ...form, departure: e.target.value })} placeholder="e.g. 22:30" /></Field>
          <Field label="Arrival time" error={errors.arrival}><input value={form.arrival} onChange={(e) => setForm({ ...form, arrival: e.target.value })} placeholder="e.g. 02:00" /></Field>
        </div>
        <div className="vt-modal-actions">
          <button className="vt-btn vt-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="vt-btn vt-btn-primary" onClick={save}>{editing ? "Save changes" : "Schedule trip"}</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================== gallery ============================== */

function GalleryPage({ buses }) {
  const [lightbox, setLightbox] = useState(null);
  return (
    <div className="vt-page">
      <Breadcrumb items={["Home", "Bus Gallery"]} />
      <div className="vt-gallery-grid">
        {buses.map((b, i) => (
          <motion.div key={b.id} className="vt-gallery-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            whileHover={{ scale: 1.02 }} onClick={() => setLightbox(b)}>
            <img src={b.image} alt={b.name} />
            <div className="vt-gallery-overlay">
              <div>
                <div className="vt-gallery-name">{b.name}</div>
                <div className="vt-gallery-sub">{b.number} · {b.capacity} seats</div>
              </div>
              <div className="vt-gallery-eye"><Eye size={16} /></div>
            </div>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {lightbox && (
          <motion.div className="vt-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.img src={lightbox.image} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} />
            <button className="vt-icon-btn vt-lightbox-close" onClick={() => setLightbox(null)}><X size={20} /></button>
            <div className="vt-lightbox-caption">{lightbox.name} — {lightbox.number}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================== page skeletons ============================== */

function PageSkeleton() {
  return (
    <div className="vt-page">
      <div className="vt-stat-grid">
        {Array.from({ length: 5 }).map((_, i) => (
          <div className="vt-card vt-stat" key={i}>
            <Skeleton h={30} w={30} r={10} />
            <div style={{ marginTop: 14 }}><Skeleton h={22} w="60%" /></div>
            <div style={{ marginTop: 8 }}><Skeleton h={12} w="80%" /></div>
          </div>
        ))}
      </div>
      <div className="vt-grid-2">
        <div className="vt-card"><Skeleton h={230} /></div>
        <div className="vt-card"><Skeleton h={230} /></div>
      </div>
    </div>
  );
}

/* ============================== local persistence ============================== */
// Data is saved to this browser's local storage so it survives refreshes.
// It's per-browser only (not shared across devices) — good enough for a
// single-admin, single-machine setup without a real backend/database.

const STORAGE_KEY = "viraj-travels-data-v1";

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.passengers)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveAll(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage full or unavailable — fail silently, in-memory state still works
  }
}

/* ============================== root app ============================== */

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [booting, setBooting] = useState(false);
  const [theme, setTheme] = useState("light");
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const saved = useMemo(() => loadSaved(), []);
  const [passengers, setPassengers] = useState(saved?.passengers || seedPassengers);
  const [buses, setBuses] = useState(saved?.buses || seedBuses);
  const [routes, setRoutes] = useState(saved?.routes || seedRoutes);
  const [trips, setTrips] = useState(saved?.trips || seedTrips);

  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  // Autosave to this browser's local storage whenever data changes.
  useEffect(() => {
    saveAll({ passengers, buses, routes, trips });
  }, [passengers, buses, routes, trips]);

  const resetDemoData = () => {
    askConfirm("Reset all data back to the original demo data? This clears everything you've added on this device.", () => {
      window.localStorage.removeItem(STORAGE_KEY);
      setPassengers(seedPassengers);
      setBuses(seedBuses);
      setRoutes(seedRoutes);
      setTrips(seedTrips);
      showToast("Data reset to demo defaults", "success");
    });
  };

  const showToast = (message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  };
  const askConfirm = (message, onConfirm) => setConfirmState({ message, onConfirm });

  const handleLogin = () => {
    setBooting(true);
    setTimeout(() => { setAuthed(true); setBooting(false); }, 900);
  };
  const handleLogout = () => { setAuthed(false); setPage("dashboard"); };

  useEffect(() => {
    document.documentElement.setAttribute("data-vt-theme", theme);
  }, [theme]);

  const titles = {
    dashboard: ["Dashboard", "Welcome back — here's today's overview"],
    passengers: ["Passenger Management", "Add, edit and track every booking"],
    calendar: ["Calendar View", "Browse trips day by day"],
    buses: ["Bus Management", "Manage your fleet"],
    routes: ["Route Management", "Plan stop-wise timings"],
    trips: ["Trip Sessions", "Assign buses to routes"],
    gallery: ["Bus Gallery", "Showcase your fleet"],
  };

  return (
    <div className="vt-root">
      <style>{CSS}</style>
      {!authed ? (
        booting ? (
          <div className="vt-boot">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><Loader2 size={30} /></motion.div>
            <p>Loading your dashboard…</p>
          </div>
        ) : (
          <LoginScreen onLogin={handleLogin} />
        )
      ) : (
        <div className="vt-shell">
          <Sidebar page={page} setPage={setPage} open={sidebarOpen} setOpen={setSidebarOpen} />
          <div className="vt-main">
            <Topbar title={titles[page][0]} subtitle={titles[page][1]} onMenu={() => setSidebarOpen(true)} theme={theme} setTheme={setTheme} onLogout={handleLogout} onResetData={resetDemoData} />
            <div className="vt-content">
              <AnimatePresence mode="wait">
                <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  {page === "dashboard" && <Dashboard passengers={passengers} buses={buses} routes={routes} trips={trips} />}
                  {page === "passengers" && <PassengersPage passengers={passengers} setPassengers={setPassengers} buses={buses} routes={routes} showToast={showToast} askConfirm={askConfirm} />}
                  {page === "calendar" && <CalendarPage passengers={passengers} buses={buses} routes={routes} />}
                  {page === "buses" && <BusesPage buses={buses} setBuses={setBuses} showToast={showToast} askConfirm={askConfirm} />}
                  {page === "routes" && <RoutesPage routes={routes} setRoutes={setRoutes} showToast={showToast} askConfirm={askConfirm} />}
                  {page === "trips" && <TripsPage trips={trips} setTrips={setTrips} buses={buses} routes={routes} passengers={passengers} showToast={showToast} askConfirm={askConfirm} />}
                  {page === "gallery" && <GalleryPage buses={buses} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      <div className="vt-toast-stack">
        <AnimatePresence>
          {toasts.map((t) => <Toast key={t.id} toast={t} onClose={() => setToasts((ts) => ts.filter((x) => x.id !== t.id))} />)}
        </AnimatePresence>
      </div>
      <ConfirmDialog state={confirmState} onCancel={() => setConfirmState(null)} onConfirm={() => { confirmState?.onConfirm(); setConfirmState(null); }} />
    </div>
  );
}

/* ============================== styles ============================== */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');

:root, [data-vt-theme="light"] {
  --vt-bg: #f4f7fb;
  --vt-bg-alt: #eef2f9;
  --vt-surface: rgba(255,255,255,0.72);
  --vt-surface-solid: #ffffff;
  --vt-border: rgba(15,35,70,0.08);
  --vt-text: #0f2340;
  --vt-muted: #64748b;
  --vt-navy: #0b2545;
  --vt-blue: #2563eb;
  --vt-blue-dark: #1d4ed8;
  --vt-orange: #f97316;
  --vt-orange-dark: #ea580c;
  --vt-grid: rgba(15,35,70,0.08);
  --vt-good-bg: #e6f6ee; --vt-good-text: #15803d;
  --vt-bad-bg: #fdeeea; --vt-bad-text: #c2410c;
  --vt-shadow: 0 10px 30px rgba(15,35,70,0.08);
}
[data-vt-theme="dark"] {
  --vt-bg: #0a1628;
  --vt-bg-alt: #0f1d33;
  --vt-surface: rgba(19,33,58,0.72);
  --vt-surface-solid: #132139;
  --vt-border: rgba(255,255,255,0.08);
  --vt-text: #e7edf7;
  --vt-muted: #93a3bd;
  --vt-navy: #dbe6f8;
  --vt-blue: #4d8dff;
  --vt-blue-dark: #6ea0ff;
  --vt-orange: #fb923c;
  --vt-orange-dark: #fdba74;
  --vt-grid: rgba(255,255,255,0.06);
  --vt-good-bg: rgba(34,197,94,0.15); --vt-good-text: #4ade80;
  --vt-bad-bg: rgba(249,115,22,0.15); --vt-bad-text: #fb923c;
  --vt-shadow: 0 10px 30px rgba(0,0,0,0.35);
}

.vt-root * { box-sizing: border-box; }
.vt-root {
  font-family: 'Inter', -apple-system, sans-serif;
  color: var(--vt-text);
  background: var(--vt-bg);
  min-height: 100vh;
  transition: background 0.3s ease, color 0.3s ease;
}
.vt-root h1, .vt-root h2, .vt-root h3, .vt-root h4 { font-family: 'Outfit', sans-serif; margin: 0; }
.vt-root input, .vt-root select, .vt-root textarea, .vt-root button { font-family: 'Inter', sans-serif; }
.vt-spin { animation: vtspin 1s linear infinite; }
@keyframes vtspin { to { transform: rotate(360deg); } }

/* ---------- login ---------- */
.vt-login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; background: linear-gradient(160deg, #071534 0%, #0b2545 45%, #123a73 100%); padding: 24px; }
.vt-login-bg { position: absolute; inset: 0; overflow: hidden; }
.vt-blob { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
.vt-blob-1 { width: 420px; height: 420px; background: #2563eb; top: -120px; left: -100px; }
.vt-blob-2 { width: 380px; height: 380px; background: #f97316; bottom: -140px; right: -80px; }
.vt-road { position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 40px, transparent 40px 80px); }
.vt-login-card { position: relative; z-index: 1; width: 100%; max-width: 420px; background: rgba(255,255,255,0.08); backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,0.18); border-radius: 24px; padding: 40px 36px; box-shadow: 0 30px 80px rgba(0,0,0,0.4); color: #fff; }
.vt-login-brand { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; }
.vt-logo { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, #2563eb, #f97316); display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0; }
.vt-brand-name { font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 16px; letter-spacing: 0.2px; }
.vt-brand-sub { font-size: 11.5px; opacity: 0.7; }
.vt-login-card h1 { font-size: 24px; font-weight: 700; margin-bottom: 6px; }
.vt-login-desc { font-size: 13.5px; opacity: 0.75; margin: 0 0 26px; }
.vt-login-error { display: flex; align-items: center; gap: 6px; background: rgba(249,115,22,0.15); color: #fdba74; padding: 9px 12px; border-radius: 10px; font-size: 12.5px; margin-bottom: 14px; }
.vt-login-submit { width: 100%; justify-content: center; margin-top: 6px; }
.vt-login-hint { text-align: center; font-size: 12px; opacity: 0.6; margin-top: 20px; }
.vt-input-icon { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); border-radius: 12px; padding: 11px 13px; }
.vt-input-icon svg { opacity: 0.6; flex-shrink: 0; }
.vt-input-icon input { background: transparent; border: none; outline: none; color: #fff; width: 100%; font-size: 14px; }
.vt-input-icon input::placeholder { color: rgba(255,255,255,0.4); }

.vt-boot { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: #0b2545; color: #fff; }

/* ---------- shell / layout ---------- */
.vt-shell { display: flex; min-height: 100vh; }
.vt-sidebar { width: 248px; flex-shrink: 0; background: var(--vt-surface-solid); border-right: 1px solid var(--vt-border); display: flex; flex-direction: column; padding: 22px 16px; position: sticky; top: 0; height: 100vh; z-index: 40; }
.vt-sidebar-brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px 22px; }
.vt-nav { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.vt-nav-item { display: flex; align-items: center; gap: 11px; padding: 11px 13px; border: none; background: transparent; border-radius: 12px; color: var(--vt-muted); font-size: 13.5px; font-weight: 500; cursor: pointer; text-align: left; position: relative; transition: background 0.18s, color 0.18s; }
.vt-nav-item:hover { background: var(--vt-bg-alt); color: var(--vt-text); }
.vt-nav-active { background: linear-gradient(135deg, var(--vt-blue), var(--vt-blue-dark)); color: #fff !important; box-shadow: 0 6px 16px rgba(37,99,235,0.3); }
.vt-nav-dot { position: absolute; right: 10px; width: 6px; height: 6px; border-radius: 50%; background: var(--vt-orange); }
.vt-sidebar-foot { display: flex; align-items: center; gap: 8px; padding: 12px; font-size: 11.5px; color: var(--vt-muted); border-top: 1px solid var(--vt-border); margin-top: 10px; }
.vt-sidebar-scrim { display: none; }
.vt-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.vt-content { padding: 22px 28px 60px; }

.vt-topbar { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; padding: 16px 28px; background: var(--vt-surface); backdrop-filter: blur(14px); border-bottom: 1px solid var(--vt-border); }
.vt-topbar-left { display: flex; align-items: center; gap: 14px; }
.vt-topbar-left h2 { font-size: 19px; font-weight: 700; }
.vt-topbar-left p { margin: 2px 0 0; font-size: 12.5px; color: var(--vt-muted); }
.vt-topbar-right { display: flex; align-items: center; gap: 8px; }
.vt-avatar { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, var(--vt-navy), var(--vt-blue)); display: flex; align-items: center; justify-content: center; color: #fff; }
.vt-only-mobile { display: none; }

/* ---------- generic atoms ---------- */
.vt-icon-btn { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--vt-border); background: var(--vt-surface-solid); color: var(--vt-text); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; flex-shrink: 0; }
.vt-icon-btn:hover { background: var(--vt-bg-alt); transform: translateY(-1px); }
.vt-icon-btn-danger:hover { background: var(--vt-bad-bg); color: var(--vt-bad-text); }
.vt-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 16px; border-radius: 11px; border: none; font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
.vt-btn-sm { padding: 7px 12px; font-size: 12.5px; }
.vt-btn-primary { background: linear-gradient(135deg, var(--vt-blue), var(--vt-blue-dark)); color: #fff; box-shadow: 0 8px 20px rgba(37,99,235,0.28); }
.vt-btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); }
.vt-btn-primary:disabled { opacity: 0.7; cursor: default; transform: none; }
.vt-btn-ghost { background: var(--vt-surface-solid); color: var(--vt-text); border: 1px solid var(--vt-border); }
.vt-btn-ghost:hover { background: var(--vt-bg-alt); }
.vt-btn-ghost-active { border-color: var(--vt-blue); color: var(--vt-blue); }
.vt-btn-danger { background: linear-gradient(135deg, #ef4444, #dc2626); color: #fff; }
.vt-btn-danger-text { color: #dc2626; }
.vt-filter-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--vt-orange); margin-left: 2px; }

.vt-card { background: var(--vt-surface); backdrop-filter: blur(16px); border: 1px solid var(--vt-border); border-radius: 18px; padding: 20px; box-shadow: var(--vt-shadow); }
.vt-page { display: flex; flex-direction: column; gap: 18px; }
.vt-breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--vt-muted); }
.vt-crumb-active { color: var(--vt-blue); font-weight: 600; }

.vt-field { display: flex; flex-direction: column; gap: 6px; }
.vt-field label { font-size: 12.5px; font-weight: 600; color: var(--vt-muted); }
.vt-field input, .vt-field select, .vt-field textarea { padding: 10px 12px; border-radius: 10px; border: 1px solid var(--vt-border); background: var(--vt-surface-solid); color: var(--vt-text); font-size: 13.5px; outline: none; transition: border 0.15s; }
.vt-field input:focus, .vt-field select:focus, .vt-field textarea:focus { border-color: var(--vt-blue); }
.vt-field-error { font-size: 11.5px; color: #dc2626; }
.vt-field-span { grid-column: 1 / -1; }

.vt-muted-tag { font-size: 12px; color: var(--vt-muted); display: inline-flex; align-items: center; gap: 5px; }

/* ---------- toasts / dialogs ---------- */
.vt-toast-stack { position: fixed; top: 18px; right: 18px; z-index: 200; display: flex; flex-direction: column; gap: 10px; }
.vt-toast { display: flex; align-items: center; gap: 10px; background: var(--vt-surface-solid); border: 1px solid var(--vt-border); box-shadow: var(--vt-shadow); padding: 12px 14px; border-radius: 12px; font-size: 13px; font-weight: 500; min-width: 260px; }
.vt-toast-success .vt-toast-icon { color: #16a34a; }
.vt-toast-error .vt-toast-icon { color: #dc2626; }
.vt-toast-warn .vt-toast-icon { color: #d97706; }
.vt-toast-close { margin-left: auto; background: none; border: none; cursor: pointer; color: var(--vt-muted); }

.vt-overlay { position: fixed; inset: 0; background: rgba(8,17,33,0.5); backdrop-filter: blur(3px); z-index: 150; display: flex; align-items: center; justify-content: center; padding: 20px; }
.vt-confirm-card { background: var(--vt-surface-solid); border-radius: 18px; padding: 26px; width: 100%; max-width: 360px; text-align: center; box-shadow: 0 30px 70px rgba(0,0,0,0.3); }
.vt-confirm-icon { width: 46px; height: 46px; border-radius: 50%; background: var(--vt-bad-bg); color: var(--vt-bad-text); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }
.vt-confirm-card h3 { font-size: 16px; margin-bottom: 6px; }
.vt-confirm-card p { font-size: 13px; color: var(--vt-muted); margin: 0 0 20px; }
.vt-confirm-actions { display: flex; gap: 10px; justify-content: center; }

.vt-modal { background: var(--vt-surface-solid); border-radius: 20px; width: 100%; max-width: 460px; max-height: 88vh; overflow-y: auto; box-shadow: 0 40px 90px rgba(0,0,0,0.35); }
.vt-modal-wide { max-width: 680px; }
.vt-modal-head { display: flex; align-items: flex-start; justify-content: space-between; padding: 22px 24px 4px; position: sticky; top: 0; background: var(--vt-surface-solid); }
.vt-modal-head h3 { font-size: 17px; }
.vt-modal-head p { font-size: 12.5px; color: var(--vt-muted); margin: 4px 0 0; }
.vt-modal-body { padding: 16px 24px 24px; }
.vt-modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
.vt-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

/* ---------- stat cards / dashboard ---------- */
.vt-stat-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; }
.vt-stat { position: relative; overflow: hidden; }
.vt-stat::before { content: ""; position: absolute; top: -30px; right: -30px; width: 90px; height: 90px; border-radius: 50%; opacity: 0.12; }
.vt-accent-blue::before { background: var(--vt-blue); }
.vt-accent-orange::before { background: var(--vt-orange); }
.vt-accent-navy::before { background: var(--vt-navy); }
.vt-stat-top { display: flex; align-items: center; justify-content: space-between; }
.vt-stat-icon { width: 38px; height: 38px; border-radius: 11px; background: linear-gradient(135deg, var(--vt-blue), var(--vt-orange)); color: #fff; display: flex; align-items: center; justify-content: center; }
.vt-stat-delta { font-size: 11px; color: #16a34a; display: flex; align-items: center; gap: 3px; font-weight: 600; }
.vt-stat-value { font-family: 'Outfit', sans-serif; font-size: 28px; font-weight: 800; margin-top: 14px; }
.vt-stat-label { font-size: 12.5px; color: var(--vt-muted); margin-top: 2px; }

.vt-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.vt-card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.vt-card-head h3 { font-size: 15px; }
.vt-chart-card { min-height: 300px; }

.vt-upcoming-list { display: flex; flex-direction: column; gap: 10px; max-height: 260px; overflow-y: auto; }
.vt-upcoming-item { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px; background: var(--vt-bg-alt); }
.vt-upcoming-date { width: 42px; height: 42px; border-radius: 10px; background: var(--vt-surface-solid); border: 1px solid var(--vt-border); display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; }
.vt-upcoming-day { font-weight: 700; font-size: 14px; line-height: 1.1; }
.vt-upcoming-mon { font-size: 9.5px; color: var(--vt-muted); text-transform: uppercase; }
.vt-upcoming-info { flex: 1; min-width: 0; }
.vt-upcoming-title { font-size: 13px; font-weight: 600; }
.vt-upcoming-sub { font-size: 11.5px; color: var(--vt-muted); display: flex; align-items: center; gap: 4px; margin-top: 2px; }

/* ---------- toolbar / table ---------- */
.vt-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.vt-toolbar-title-block { margin-right: auto; }
.vt-toolbar-title-block h3 { font-size: 16px; }
.vt-search-box { display: flex; align-items: center; gap: 8px; background: var(--vt-surface-solid); border: 1px solid var(--vt-border); border-radius: 11px; padding: 9px 13px; flex: 1; min-width: 200px; max-width: 320px; color: var(--vt-muted); }
.vt-search-box input { border: none; outline: none; background: transparent; width: 100%; font-size: 13.5px; color: var(--vt-text); }
.vt-date-filter { padding: 9px 13px; border-radius: 11px; border: 1px solid var(--vt-border); background: var(--vt-surface-solid); color: var(--vt-text); font-size: 13px; }
.vt-filter-bar { display: flex; gap: 14px; align-items: flex-end; overflow: hidden; background: var(--vt-surface); border: 1px solid var(--vt-border); border-radius: 14px; padding: 14px 16px; flex-wrap: wrap; }

.vt-table-card { padding: 0; overflow: hidden; }
.vt-table-wrap { overflow-x: auto; }
.vt-table { width: 100%; border-collapse: collapse; min-width: 720px; }
.vt-table th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.4px; color: var(--vt-muted); padding: 14px 18px; border-bottom: 1px solid var(--vt-border); }
.vt-table td { padding: 13px 18px; border-bottom: 1px solid var(--vt-border); font-size: 13.5px; vertical-align: middle; }
.vt-table tr:last-child td { border-bottom: none; }
.vt-table tr:hover td { background: var(--vt-bg-alt); }
.vt-cell-title { font-weight: 600; display: flex; align-items: center; gap: 4px; }
.vt-cell-sub { font-size: 11.5px; color: var(--vt-muted); margin-top: 2px; display: flex; align-items: center; gap: 4px; }
.vt-arrow { color: var(--vt-muted); }
.vt-row-actions { display: flex; gap: 6px; }
.vt-table-foot { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-top: 1px solid var(--vt-border); }

.vt-pill { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600; }
.vt-pill-good { background: var(--vt-good-bg); color: var(--vt-good-text); }
.vt-pill-bad { background: var(--vt-bad-bg); color: var(--vt-bad-text); }

.vt-pagination { display: flex; gap: 5px; }
.vt-page-btn { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--vt-border); background: var(--vt-surface-solid); color: var(--vt-text); cursor: pointer; font-size: 12.5px; }
.vt-page-btn:disabled { opacity: 0.4; cursor: default; }
.vt-page-active { background: var(--vt-blue); color: #fff; border-color: var(--vt-blue); }

.vt-empty { text-align: center; padding: 50px 20px; color: var(--vt-muted); }
.vt-empty-icon { width: 56px; height: 56px; border-radius: 16px; background: var(--vt-bg-alt); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: var(--vt-blue); }
.vt-empty h4 { color: var(--vt-text); font-size: 15px; margin-bottom: 4px; }
.vt-empty p { font-size: 13px; margin: 0 0 16px; }

.vt-skeleton { background: linear-gradient(90deg, var(--vt-bg-alt) 25%, var(--vt-border) 50%, var(--vt-bg-alt) 75%); background-size: 200% 100%; animation: vtshimmer 1.4s infinite; }
@keyframes vtshimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

/* ---------- calendar ---------- */
.vt-calendar-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 16px; align-items: start; }
.vt-cal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vt-cal-head h3 { font-size: 16px; }
.vt-cal-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 11px; color: var(--vt-muted); margin-bottom: 6px; font-weight: 600; }
.vt-cal-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
.vt-cal-cell { aspect-ratio: 1; border-radius: 10px; border: 1px solid transparent; background: var(--vt-bg-alt); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; position: relative; transition: all 0.15s; }
.vt-cal-cell:hover { border-color: var(--vt-blue); }
.vt-cal-empty { background: transparent; cursor: default; }
.vt-cal-num { font-size: 12.5px; font-weight: 600; }
.vt-cal-count { font-size: 9px; background: var(--vt-orange); color: #fff; padding: 1px 5px; border-radius: 999px; font-weight: 700; }
.vt-cal-today { border-color: var(--vt-orange); }
.vt-cal-selected { background: linear-gradient(135deg, var(--vt-blue), var(--vt-blue-dark)); color: #fff; }
.vt-cal-selected .vt-cal-count { background: #fff; color: var(--vt-blue); }
.vt-cal-legend { display: flex; gap: 16px; margin-top: 14px; font-size: 11.5px; color: var(--vt-muted); }
.vt-legend-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 5px; }
.vt-legend-today { border: 2px solid var(--vt-orange); }
.vt-legend-count { background: var(--vt-orange); }
.vt-day-list { display: flex; flex-direction: column; gap: 10px; max-height: 420px; overflow-y: auto; }
.vt-day-item { padding: 12px; border-radius: 12px; background: var(--vt-bg-alt); }
.vt-day-item-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.vt-day-item-meta { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: var(--vt-muted); }
.vt-day-item-meta span { display: flex; align-items: center; gap: 4px; }
.vt-day-item-route { font-size: 11.5px; color: var(--vt-muted); margin-top: 6px; display: flex; align-items: center; gap: 4px; }

/* ---------- buses ---------- */
.vt-bus-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 18px; }
.vt-bus-card { padding: 0; overflow: hidden; }
.vt-bus-image { height: 150px; background-size: cover; background-position: center; position: relative; }
.vt-bus-status { position: absolute; top: 10px; right: 10px; }
.vt-bus-body { padding: 16px; }
.vt-bus-meta { display: flex; align-items: center; gap: 14px; font-size: 12px; color: var(--vt-muted); margin-top: 8px; }
.vt-bus-meta span { display: flex; align-items: center; gap: 4px; }
.vt-bus-actions { justify-content: space-between; margin-top: 14px; }
.vt-upload-row { display: flex; align-items: center; gap: 12px; }
.vt-upload-preview { width: 56px; height: 56px; border-radius: 10px; object-fit: cover; }

/* ---------- routes ---------- */
.vt-routes-list { display: flex; flex-direction: column; gap: 14px; }
.vt-route-card { padding: 0; overflow: hidden; }
.vt-route-head { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 18px 20px; background: none; border: none; cursor: pointer; text-align: left; }
.vt-route-head-left { display: flex; align-items: center; gap: 12px; }
.vt-route-icon { width: 38px; height: 38px; border-radius: 11px; background: linear-gradient(135deg, var(--vt-orange), var(--vt-orange-dark)); color: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.vt-route-head-right { display: flex; align-items: center; gap: 14px; color: var(--vt-muted); }
.vt-route-body { padding: 0 20px 20px; border-top: 1px solid var(--vt-border); margin-top: 2px; }
.vt-timeline { padding-top: 18px; }
.vt-timeline-item { display: flex; gap: 14px; position: relative; padding-bottom: 22px; }
.vt-timeline-item:last-child { padding-bottom: 0; }
.vt-timeline-dot { width: 13px; height: 13px; border-radius: 50%; background: var(--vt-blue); margin-top: 3px; flex-shrink: 0; border: 3px solid var(--vt-surface-solid); box-shadow: 0 0 0 1.5px var(--vt-blue); }
.vt-timeline-dot.start { background: var(--vt-orange); box-shadow: 0 0 0 1.5px var(--vt-orange); }
.vt-timeline-dot.end { background: #16a34a; box-shadow: 0 0 0 1.5px #16a34a; }
.vt-timeline-line { position: absolute; left: 6px; top: 16px; bottom: -6px; width: 2px; background: var(--vt-border); }
.vt-route-actions { justify-content: flex-end; margin-top: 6px; }
.vt-stops-editor { margin-top: 18px; border-top: 1px solid var(--vt-border); padding-top: 14px; }
.vt-stops-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.vt-stops-head h4 { font-size: 13.5px; }
.vt-stop-row { display: grid; grid-template-columns: 1fr 140px 36px; gap: 8px; margin-bottom: 8px; align-items: center; }
.vt-stop-row input { padding: 9px 11px; border-radius: 9px; border: 1px solid var(--vt-border); background: var(--vt-surface-solid); color: var(--vt-text); font-size: 13px; outline: none; }

/* ---------- trips ---------- */
.vt-occ-bar { width: 90px; height: 6px; border-radius: 999px; background: var(--vt-bg-alt); overflow: hidden; margin-bottom: 4px; }
.vt-occ-fill { height: 100%; background: linear-gradient(90deg, var(--vt-blue), var(--vt-orange)); border-radius: 999px; }

/* ---------- gallery ---------- */
.vt-gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px; }
.vt-gallery-card { position: relative; border-radius: 18px; overflow: hidden; height: 210px; cursor: pointer; box-shadow: var(--vt-shadow); }
.vt-gallery-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.vt-gallery-card:hover img { transform: scale(1.08); }
.vt-gallery-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgba(5,15,35,0.85) 100%); display: flex; align-items: flex-end; justify-content: space-between; padding: 16px; color: #fff; }
.vt-gallery-name { font-weight: 700; font-size: 15px; }
.vt-gallery-sub { font-size: 11.5px; opacity: 0.8; }
.vt-gallery-eye { width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.18); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; }
.vt-lightbox { position: fixed; inset: 0; background: rgba(5,10,25,0.9); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 30px; }
.vt-lightbox img { max-width: 90vw; max-height: 78vh; border-radius: 16px; box-shadow: 0 30px 80px rgba(0,0,0,0.5); }
.vt-lightbox-close { position: absolute; top: 24px; right: 24px; background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.2); color: #fff; }
.vt-lightbox-caption { position: absolute; bottom: 28px; color: #fff; font-size: 14px; font-weight: 500; }

/* ---------- responsive ---------- */
@media (max-width: 1080px) {
  .vt-stat-grid { grid-template-columns: repeat(2, 1fr); }
  .vt-grid-2 { grid-template-columns: 1fr; }
  .vt-calendar-grid { grid-template-columns: 1fr; }
}
@media (max-width: 900px) {
  .vt-sidebar { position: fixed; left: -260px; top: 0; transition: left 0.25s ease; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
  .vt-sidebar-open { left: 0; }
  .vt-sidebar-scrim { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 39; }
  .vt-only-mobile { display: flex; }
  .vt-content { padding: 16px; }
  .vt-topbar { padding: 14px 16px; }
  .vt-form-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .vt-stat-grid { grid-template-columns: 1fr 1fr; }
  .vt-bus-grid, .vt-gallery-grid { grid-template-columns: 1fr; }
  .vt-toolbar-title-block { margin-right: 0; width: 100%; }
}

@media print {
  .vt-sidebar, .vt-topbar, .vt-toolbar, .vt-table-foot, .vt-toast-stack { display: none !important; }
  .vt-content { padding: 0 !important; }
}
`;
