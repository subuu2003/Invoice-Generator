// src/components/modals/HistoryModal.jsx
import React from "react";

export default function HistoryModal({ items, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Activity History</h3>
          <button className="btn" onClick={onClose}>✕</button>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          {(!items || items.length===0) ? (
            <div className="text-slate-600 text-sm">No history yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="py-2 pr-2">When</th>
                  <th className="py-2 pr-2">Invoice #</th>
                  <th className="py-2 pr-2">Client</th>
                  <th className="py-2 pr-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((h, i) => (
                  <tr key={i} className="border-b last:border-b-0">
                    <td className="py-2 pr-2">{new Date(h.ts).toLocaleString()}</td>
                    <td className="py-2 pr-2">{h.number}</td>
                    <td className="py-2 pr-2">{h.client}</td>
                    <td className="py-2 pr-2 text-right">{h.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
