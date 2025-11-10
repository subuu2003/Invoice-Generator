// src/pages/History.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import AvatarMenu from "../components/AvatarMenu";
import { nsKeys, load } from "../lib/storage";
import { getCurrentUser, getUserProfile, logoutLocal } from "../lib/auth";
import { fmt } from "../lib/helpers";
import { useNavigate } from "react-router-dom";

export default function History() {
  const nav = useNavigate();
  const current = getCurrentUser();
  useEffect(()=>{ if(!current) nav("/"); }, [current, nav]);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const keys = nsKeys();
  const profile = getUserProfile(current?.username);
  const [q, setQ] = useState("");
  const [items] = useState(()=>load(keys.history, []));

  const filtered = useMemo(()=>{
    const v = q.trim().toLowerCase();
    if (!v) return items;
    return items.filter(h =>
      [h.number, h.client, h.currency, h?.toCompany, h?.toName]
      .filter(Boolean).some(s => String(s).toLowerCase().includes(v))
    );
  }, [q, items]);

  function exportCSV() {
    const rows = [
      ["DateTime","Invoice #","Client","Company","Currency","Subtotal","Discount","CGST","SGST","IGST","Shipping","Total","Item Count","Items(JSON)"]
    ];
    for (const h of filtered) {
      rows.push([
        new Date(h.ts).toISOString(),
        h.number || "",
        h.toName || h.client || "",
        h.toCompany || "",
        h.currency || "",
        h.subtotal ?? "",
        h.discount ?? "",
        h.cgst ?? "",
        h.sgst ?? "",
        h.igst ?? "",
        h.shipping ?? "",
        typeof h.total === "string" ? h.total : fmt(h.total || 0, h.currency || "INR"),
        Array.isArray(h.items) ? h.items.length : 0,
        JSON.stringify(h.items || [])
      ]);
    }
    const csv = rows.map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "invoice-history.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar
        menuOpen={sidebarOpen}
        onHamburger={() => setSidebarOpen(s => !s)}
        rightSlot={
          <AvatarMenu
            profile={profile}
            onEdit={()=>nav("/profile")}
            onHistory={()=>{}}
            onLogout={()=>{ logoutLocal(); nav("/"); }}
          />
        }
      />
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main className="pt-16 md:pl-60 px-4 pb-10">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">Invoice History</h1>
          <div className="flex gap-2">
            <button className="btn" onClick={()=>nav(-1)}>← Back</button>
            <button className="btn btn-primary" onClick={exportCSV}>Export CSV</button>
          </div>
        </div>

        <div className="card p-4 md:p-5">
          <input
            className="input mb-4"
            placeholder="Search by invoice #, client, company, currency…"
            value={q}
            onChange={(e)=>setQ(e.target.value)}
          />

          {filtered.length === 0 ? (
            <div className="text-slate-500 text-sm">No history yet.</div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left">
                    <th className="p-3">Date/Time</th>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Client</th>
                    <th className="p-3">Company</th>
                    <th className="p-3">CGST</th>
                    <th className="p-3">SGST</th>
                    <th className="p-3">IGST</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((h, i) => (
                    <HistoryRow key={i} h={h} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function HistoryRow({ h }) {
  const [open, setOpen] = useState(false);
  const totalStr = typeof h.total === "string" ? h.total : fmt(h.total || 0, h.currency || "INR");
  return (
    <>
      <tr className="border-t hover:bg-slate-50">
        <td className="p-3 align-top">{new Date(h.ts).toLocaleString()}</td>
        <td className="p-3 align-top">{h.number}</td>
        <td className="p-3 align-top">{h.toName || h.client}</td>
        <td className="p-3 align-top">{h.toCompany || "—"}</td>
        <td className="p-3 align-top">{h.cgst != null ? h.cgst : "—"}</td>
        <td className="p-3 align-top">{h.sgst != null ? h.sgst : "—"}</td>
        <td className="p-3 align-top">{h.igst != null ? h.igst : "—"}</td>
        <td className="p-3 align-top text-right">
          {totalStr}
          <div>
            <button className="text-xs text-indigo-600 underline" onClick={()=>setOpen(o=>!o)}>
              {open ? "Hide items" : "Show items"}
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr className="border-t bg-white">
          <td colSpan={8} className="p-3">
            {Array.isArray(h.items) && h.items.length > 0 ? (
              <div className="overflow-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50">
                    <tr className="text-left">
                      <th className="p-2">Item</th>
                      <th className="p-2">Desc</th>
                      <th className="p-2">Qty</th>
                      <th className="p-2">Price</th>
                      <th className="p-2">GST%</th>
                      <th className="p-2">CGST%</th>
                      <th className="p-2">SGST%</th>
                      <th className="p-2">IGST%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {h.items.map((it, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="p-2">{it.name}</td>
                        <td className="p-2">{it.desc || "—"}</td>
                        <td className="p-2">{it.qty}</td>
                        <td className="p-2">{it.price}</td>
                        <td className="p-2">{it.gstPct ?? "—"}</td>
                        <td className="p-2">{it.cgstPct ?? "—"}</td>
                        <td className="p-2">{it.sgstPct ?? "—"}</td>
                        <td className="p-2">{it.igstPct ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-slate-500">No item details captured for this entry.</div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
