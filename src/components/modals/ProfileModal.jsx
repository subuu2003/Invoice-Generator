// src/components/modals/ProfileModal.jsx
import React, { useState } from "react";

export default function ProfileModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    fullName: initial.fullName || "",
    company: initial.company || "",
    email: initial.email || "",
    phone: initial.phone || "",
    location: initial.location || "",
    gstin: initial.gstin || ""
  });
  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-50">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Edit Profile</h3>
          <button className="btn" onClick={onClose}>✕</button>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <input className="input" placeholder="Your Name" value={form.fullName} onChange={e=>setForm({...form, fullName:e.target.value})}/>
          <input className="input" placeholder="Office/Company" value={form.company} onChange={e=>setForm({...form, company:e.target.value})}/>
          <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <input className="input" placeholder="Mobile No." value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/>
          <input className="input" placeholder="Location (City/State)" value={form.location} onChange={e=>setForm({...form, location:e.target.value})}/>
          <input className="input" placeholder="GSTIN (optional)" value={form.gstin} onChange={e=>setForm({...form, gstin:e.target.value})}/>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>onSave(form)}>Save</button>
        </div>
      </div>
    </div>
  );
}
