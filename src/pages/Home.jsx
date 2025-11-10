// src/pages/Home.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import AvatarMenu from "../components/AvatarMenu";
import { getCurrentUser, getUserProfile, logoutLocal } from "../lib/auth";
import { nsKeys, load } from "../lib/storage";
import { fmt } from "../lib/helpers";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

/* ---------------- Small helpers ---------------- */
function MetricCard({ label, value, hint, delay = 0 }) {
  return (
    <motion.div
      initial={{ y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3 }}
      className="rounded-2xl border bg-white p-4 shadow-sm"
    >
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </motion.div>
  );
}

function QuickAction({ icon, label, onClick, delay = 0 }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3, boxShadow: "0 8px 30px rgba(15, 23, 42, 0.12)" }}
      whileTap={{ scale: 0.98 }}
      className="rounded-2xl border bg-white p-4 md:p-5 text-left shadow-sm w-full"
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl grid place-items-center border bg-slate-50 text-lg">
          {icon}
        </div>
        <div className="text-base font-semibold">{label}</div>
      </div>
    </motion.button>
  );
}

/* ---------------- Page ---------------- */
export default function Home() {
  const nav = useNavigate();
  const current = getCurrentUser();
  useEffect(() => { if (!current) nav("/"); }, [current, nav]);

  const keys = nsKeys();
  const profile = getUserProfile(current?.username);

  // Sidebar (mobile) open/close
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data from storage
  const customers = load(keys.clients, []);
  const history = load(keys.history, []); // [{ts, number, client, total, ...maybe more}, …]

  // “this month” revenue calc from history
  const { monthRevenue, pendingCount } = useMemo(() => {
    const start = new Date(); start.setDate(1); start.setHours(0,0,0,0);
    let rev = 0, pending = 0;
    for (const h of history) {
      if (!h) continue;
      const d = new Date(h.ts || 0);
      if (d >= start) {
        const amount = Number(String(h.total).replace(/[^\d.-]/g, "")) || 0;
        rev += amount;
      }
      if (h?.status === "Pending") pending += 1;
    }
    return { monthRevenue: rev, pendingCount: pending };
  }, [history]);

  const totalCustomers = customers.length;
  const recentInvoices = history.slice(0, 5);

  // Animation wrappers
  const pageFade = { initial: { opacity: 0 }, animate: { opacity: 1 } };
  const heroMotion = { initial: { y: 18, opacity: 0 }, animate: { y: 0, opacity: 1 } };

  return (
    <motion.div className="min-h-screen bg-gradient-to-b from-slate-50/80 to-white"
      {...pageFade}
      transition={{ duration: 0.4 }}
    >
      <TopBar
        menuOpen={sidebarOpen}
        onHamburger={() => setSidebarOpen(s => !s)}
        rightSlot={
          <AvatarMenu
            profile={profile}
            onEdit={() => nav("/profile")}
            onHistory={() => nav("/history")}
            onLogout={() => { logoutLocal(); nav("/"); }}
          />
        }
      />
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* Hero / Brand */}
      <main className="pt-16 md:pl-60 px-4 pb-24 md:pb-12">
        <motion.div
          {...heroMotion}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="rounded-2xl border p-4 md:p-5 bg-white/70 backdrop-blur shadow-sm mb-6"
        >
          {/* Simplified: removed name-logo/initials */}
          <div className="flex flex-col gap-1">
            <div className="text-lg font-semibold">
              Welcome back, {profile?.fullName || current?.username}
            </div>
            <div className="text-slate-500 text-sm">{current?.username}</div>
            <div className="text-slate-500 text-sm">{profile?.company || "Set your company in Profile"}</div>
          </div>
        </motion.div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <MetricCard label="REVENUE (THIS MONTH)" value={fmt(monthRevenue || 0, "INR")} hint="Includes recent invoices" delay={0.05}/>
          <MetricCard label="TOTAL CUSTOMERS" value={totalCustomers} hint="All-time" delay={0.1}/>
          <MetricCard label="PENDING INVOICES" value={pendingCount || 0} hint="Based on status" delay={0.15}/>
          <MetricCard label="NEW THIS WEEK" value={recentInvoices.length} hint="Latest invoice entries" delay={0.2}/>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <QuickAction icon="🧾" label="Create Invoice" delay={0.0} onClick={() => nav("/invoice")} />
          <QuickAction icon="👤" label="Add Customer" delay={0.05} onClick={() => nav("/customers?add=true")} />
          <QuickAction icon="👥" label="Customer List" delay={0.1} onClick={() => nav("/customers")} />
          <QuickAction icon="🗂️" label="History" delay={0.15} onClick={() => nav("/history")} />
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-2xl border bg-white p-4 md:p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="text-base font-semibold">Recent Invoices</div>
            <button className="btn" onClick={() => nav("/history")}>View All</button>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="text-slate-500 text-sm">No invoices yet. Create your first invoice.</div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left">
                    <th className="p-3">When</th>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Client</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((h, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-3">{new Date(h.ts).toLocaleString()}</td>
                      <td className="p-3">{h.number}</td>
                      <td className="p-3">{h.client}</td>
                      <td className="p-3 text-right">{h.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </main>

      {/* Sticky bottom bar (mobile only) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t p-3">
        <button
          className="btn btn-primary w-full"
          onClick={() => nav("/invoice")}
        >
          + New Invoice
        </button>
      </div>
    </motion.div>
  );
}
