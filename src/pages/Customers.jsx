// src/pages/Customers.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import AvatarMenu from "../components/AvatarMenu";
import ProfileModal from "../components/modals/ProfileModal";
import HistoryModal from "../components/modals/HistoryModal";
import { getCurrentUser, getUserProfile, logoutLocal, setUserProfile } from "../lib/auth";
import { nsKeys, load, save } from "../lib/storage";
import { uid } from "../lib/helpers";
import { useNavigate } from "react-router-dom";
import { Country, State } from "country-state-city";

/* ---------------- Little helpers ---------------- */
const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
const phoneOk = (v) => String(v || "").replace(/\D/g, "").length >= 6; // simple check

/* ---------------- Customer Form (Add/Edit) ---------------- */
function CustomerForm({ initial, onClose, onSave }) {
  // We store both name and ISO codes for consistency with Profile/SignUp
  const [form, setForm] = useState({
    personName:  initial?.personName  || "",
    companyName: initial?.companyName || "",
    email:       initial?.email       || "",
    phone:       initial?.phone       || "",
    country:     initial?.country     || "",   // country name
    countryCode: initial?.countryCode || "",   // ISO code
    state:       initial?.state       || "",   // state name
    stateCode:   initial?.stateCode   || "",   // ISO code
    address:     initial?.address     || "",
    gstin:       initial?.gstin       || ""    // optional
  });

  const [errors, setErrors] = useState({});
  const [alertMsg, setAlertMsg] = useState("");

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(
    () => (form.countryCode ? State.getStatesOfCountry(form.countryCode) : []),
    [form.countryCode]
  );

  // If initial had only name (no code), try to backfill code from name
  useEffect(() => {
    if (!form.countryCode && form.country) {
      const c = countries.find(x => x.name === form.country);
      if (c) setForm(prev => ({ ...prev, countryCode: c.isoCode }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countries]);

  useEffect(() => {
    if (form.countryCode && form.state && !form.stateCode) {
      const s = State.getStatesOfCountry(form.countryCode).find(x => x.name === form.state);
      if (s) setForm(prev => ({ ...prev, stateCode: s.isoCode }));
    }
  }, [form.countryCode, form.state]);

  function validate() {
    const e = {};
    if (!form.personName.trim()) e.personName = "Person name is required.";
    if (!form.companyName.trim()) e.companyName = "Company name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!emailOk(form.email)) e.email = "Enter a valid email.";
    if (!form.phone.trim()) e.phone = "Phone is required.";
    else if (!phoneOk(form.phone)) e.phone = "Enter a valid phone.";
    if (!form.countryCode) e.country = "Country is required.";
    if (!form.stateCode) e.state = "State/Region is required.";
    if (!form.address.trim()) e.address = "Address is required.";
    setErrors(e);

    if (Object.keys(e).length) {
      const msg = Object.values(e).map((x) => `• ${x}`).join("\n");
      setAlertMsg(msg);
      return false;
    }
    return true;
  }

  function handleSave() {
    if (!validate()) return;
    // Persist human-readable names alongside codes
    onSave({
      personName:  form.personName,
      companyName: form.companyName,
      email:       form.email,
      phone:       form.phone,
      country:     form.country,
      countryCode: form.countryCode,
      state:       form.state,
      stateCode:   form.stateCode,
      address:     form.address,
      gstin:       form.gstin
    });
  }

  function onCountryChange(e) {
    const code = e.target.value;
    const c = countries.find(x => x.isoCode === code);
    setForm(prev => ({
      ...prev,
      countryCode: code,
      country: c?.name || "",
      stateCode: "",
      state: ""
    }));
  }

  function onStateChange(e) {
    const code = e.target.value;
    const s = states.find(x => x.isoCode === code);
    setForm(prev => ({
      ...prev,
      stateCode: code,
      state: s?.name || ""
    }));
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-40">
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{initial ? "Edit Customer" : "Add Customer"}</h3>
            <button className="btn" onClick={onClose}>✕</button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {/* Person / Company */}
            <div>
              <input
                className={`input ${errors.personName ? "border-red-400" : ""}`}
                placeholder="Person Name *"
                value={form.personName}
                onChange={(e)=>setForm({...form, personName:e.target.value})}
                required
              />
              {errors.personName && <div className="text-xs text-red-500 mt-1">{errors.personName}</div>}
            </div>

            <div>
              <input
                className={`input ${errors.companyName ? "border-red-400" : ""}`}
                placeholder="Company Name *"
                value={form.companyName}
                onChange={(e)=>setForm({...form, companyName:e.target.value})}
                required
              />
              {errors.companyName && <div className="text-xs text-red-500 mt-1">{errors.companyName}</div>}
            </div>

            {/* Email / Phone */}
            <div>
              <input
                className={`input ${errors.email ? "border-red-400" : ""}`}
                placeholder="Email *"
                value={form.email}
                onChange={(e)=>setForm({...form, email:e.target.value})}
                type="email"
                required
              />
              {errors.email && <div className="text-xs text-red-500 mt-1">{errors.email}</div>}
            </div>

            <div>
              <input
                className={`input ${errors.phone ? "border-red-400" : ""}`}
                placeholder="Phone *"
                value={form.phone}
                onChange={(e)=>setForm({...form, phone:e.target.value})}
                required
              />
              {errors.phone && <div className="text-xs text-red-500 mt-1">{errors.phone}</div>}
            </div>

            {/* Country / State (dropdowns like Profile/SignUp) */}
            <div>
              <select
                className={`input ${errors.country ? "border-red-400" : ""}`}
                value={form.countryCode}
                onChange={onCountryChange}
                required
              >
                <option value="">Select Country *</option>
                {countries.map(c => (
                  <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                ))}
              </select>
              {errors.country && <div className="text-xs text-red-500 mt-1">{errors.country}</div>}
            </div>

            <div>
              <select
                className={`input ${errors.state ? "border-red-400" : ""}`}
                value={form.stateCode}
                onChange={onStateChange}
                required
                disabled={!form.countryCode}
              >
                <option value="">{form.countryCode ? "Select State / Province *" : "Select country first"}</option>
                {states.map(s => (
                  <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                ))}
              </select>
              {errors.state && <div className="text-xs text-red-500 mt-1">{errors.state}</div>}
            </div>

            {/* Address (full width) */}
            <div className="md:col-span-2">
              <textarea
                className={`input ${errors.address ? "border-red-400" : ""}`}
                placeholder="Address *"
                value={form.address}
                onChange={(e)=>setForm({...form, address:e.target.value})}
                required
              />
              {errors.address && <div className="text-xs text-red-500 mt-1">{errors.address}</div>}
            </div>

            {/* GSTIN (optional) */}
            <div className="md:col-span-2">
              <input
                className="input"
                placeholder="GSTIN (optional)"
                value={form.gstin}
                onChange={(e)=>setForm({...form, gstin:e.target.value})}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {initial ? "Save" : "Add"}
            </button>
          </div>
        </div>
      </div>

      {/* Alert popup */}
      <div className={`fixed inset-0 z-50 ${alertMsg ? "grid" : "hidden"} place-items-center p-4`}>
        <div className="absolute inset-0 bg-black/40" onClick={()=>setAlertMsg("")} />
        <div className="relative bg-white w-full max-w-sm rounded-2xl p-5 shadow-xl">
          <div className="text-base font-semibold mb-2">Please fix these</div>
          <div className="text-sm text-slate-700 whitespace-pre-line">{alertMsg}</div>
          <div className="flex justify-end mt-4">
            <button className="btn btn-primary" onClick={()=>setAlertMsg("")}>OK</button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- Page ---------------- */
export default function Customers() {
  const nav = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const returnTo = params.get("return"); // "/invoice" or null

  const current = getCurrentUser();
  useEffect(()=>{ if(!current) nav("/"); }, [current, nav]);

  const keys = nsKeys();
  const [list, setList] = useState(()=>load(keys.clients, []));
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(()=>{ save(keys.clients, list); }, [list, keys.clients]);

  const filtered = useMemo(()=>{
    const v = q.trim().toLowerCase();
    if (!v) return list;
    return list.filter(c =>
      [c.personName, c.companyName, c.email, c.phone, c.gstin, c.country, c.state, c.address]
        .filter(Boolean).some(s => String(s).toLowerCase().includes(v))
    );
  }, [q, list]);

  const profile = getUserProfile(current?.username);
  const [showProfile, setShowProfile] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("add") === "true") {
      setEditing(null);
      setShowForm(true);
    }
  }, []);

  // Mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar
        menuOpen={sidebarOpen}
        onHamburger={() => setSidebarOpen(s => !s)}
        rightSlot={
          <AvatarMenu
            profile={profile}
            onEdit={()=>setShowProfile(true)}
            onHistory={()=>setShowHistory(true)}
            onLogout={()=>{ logoutLocal(); nav("/"); }}
          />
        }
      />
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main className="pt-16 md:pl-60 px-4 pb-10">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">Customers</h1>
          <div className="flex gap-2">
            {returnTo && (
              <button className="btn" onClick={()=>nav(returnTo)}>← Back to Invoice</button>
            )}
            <button className="btn btn-primary" onClick={()=>{ setEditing(null); setShowForm(true); }}>+ Add Customer</button>
          </div>
        </div>

        <div className="card p-4 md:p-5">
          <input
            className="input mb-4"
            placeholder="Search by name, company, email, phone, country, state, GSTIN…"
            value={q}
            onChange={(e)=>setQ(e.target.value)}
          />

          {filtered.length === 0 ? (
            <div className="text-slate-500 text-sm">No customers found.</div>
          ) : (
            <div className="grid gap-3">
              {filtered.map(c => (
                <div key={c.id} className="rounded-xl border p-3 md:p-4 bg-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-base font-semibold">
                        {c.personName} <span className="text-slate-500 font-normal">• {c.companyName || "—"}</span>
                      </div>
                      <div className="text-sm text-slate-600 mt-1">
                        <div><b>Phone:</b> {c.phone || "—"}</div>
                        <div><b>Email:</b> {c.email || "—"}</div>
                        <div><b>Country:</b> {c.country || "—"}</div>
                        <div><b>State:</b> {c.state || "—"}</div>
                        <div><b>GSTIN:</b> {c.gstin || "—"}</div>
                        <div className="break-words"><b>Address:</b> {c.address || "—"}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn" onClick={()=>{ setEditing(c); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-danger" onClick={()=>setList(prev => prev.filter(x => x.id !== c.id))}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {showProfile && (
        <ProfileModal
          initial={profile || {}}
          onClose={()=>setShowProfile(false)}
          onSave={(p)=>{ setUserProfile(current.username, p); setShowProfile(false); }}
        />
      )}
      {showHistory && (
        <HistoryModal
          onClose={()=>setShowHistory(false)}
          items={ (()=>{ try { return JSON.parse(localStorage.getItem(nsKeys().history)) || []; } catch { return []; } })() }
        />
      )}

      {/* Add/Edit form */}
      {showForm && (
        <CustomerForm
            initial={editing}
            onClose={()=>setShowForm(false)}
            onSave={(val)=>{
              let newCustomer;
              if (editing) {
                setList(prev => prev.map(x => {
                  if (x.id === editing.id) { newCustomer = { ...editing, ...val }; return newCustomer; }
                  return x;
                }));
              } else {
                newCustomer = { id: uid(), ...val };
                setList(prev => [newCustomer, ...prev]);
              }

              setShowForm(false);

              // If we came from Invoice and need to go back with this customer selected:
              if (returnTo) {
                const u = getCurrentUser();
                if (u?.username) {
                  localStorage.setItem(`selectBack:${u.username}`, JSON.stringify({
                    personName: newCustomer.personName,
                    companyName: newCustomer.companyName,
                    email: newCustomer.email,
                    phone: newCustomer.phone,
                    gstin: newCustomer.gstin,
                    country: newCustomer.country,
                    state: newCustomer.state,
                    address: newCustomer.address
                  }));
                }
                nav(returnTo);
              }
            }}
        />
      )}
    </div>
  );
}
