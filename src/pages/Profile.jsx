// src/pages/Profile.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import AvatarMenu from "../components/AvatarMenu";
import { getCurrentUser, getUserProfile, setUserProfile, logoutLocal } from "../lib/auth";
import { useNavigate } from "react-router-dom";
import { nsKeys } from "../lib/storage";
import { Country, State } from "country-state-city";

export default function Profile() {
  const nav = useNavigate();
  const current = getCurrentUser();
  useEffect(() => { if (!current) nav("/"); }, [current, nav]);

  const keys = nsKeys();
  const [logoPreview, setLogoPreview] = useState(() => localStorage.getItem(keys.logo) || "");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initial = getUserProfile(current?.username) || {};

  // Form state (all required except gstin)
  const [form, setForm] = useState({
    fullName:   initial.fullName   || "",
    company:    initial.company    || "",
    email:      initial.email      || "",
    phone:      initial.phone      || "",
    city:       initial.city       || "",
    country:    initial.country    || "",
    countryCode:initial.countryCode|| "",
    state:      initial.state      || "",
    stateCode:  initial.stateCode  || "",
    gstin:      initial.gstin      || ""
  });

  const [error, setError] = useState("");

  // Country/State lists
  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(
    () => (form.countryCode ? State.getStatesOfCountry(form.countryCode) : []),
    [form.countryCode]
  );

  // If a saved countryCode exists but states array is empty at first render, ensure state fields are consistent
  useEffect(() => {
    if (!form.countryCode) return;
    const s = State.getStatesOfCountry(form.countryCode);
    // if saved stateCode no longer valid or empty, reset
    if (!form.stateCode || !s.find(x => x.isoCode === form.stateCode)) {
      setForm(prev => ({ ...prev, state: "", stateCode: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.countryCode]);

  function handleLogoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      localStorage.setItem(keys.logo, dataUrl);
      setLogoPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  function onCountryChange(ev) {
    const code = ev.target.value;
    const c = countries.find(c => c.isoCode === code);
    setForm(prev => ({
      ...prev,
      countryCode: code,
      country: c?.name || "",
      // reset state when country changes
      stateCode: "",
      state: ""
    }));
  }

  function onStateChange(ev) {
    const code = ev.target.value;
    const s = states.find(s => s.isoCode === code);
    setForm(prev => ({
      ...prev,
      stateCode: code,
      state: s?.name || ""
    }));
  }

  function save() {
    setError("");
    const requiredOk =
      form.fullName &&
      form.company &&
      form.email &&
      form.phone &&
      form.city &&
      form.countryCode &&
      form.stateCode;

    if (!requiredOk) {
      setError("Please fill all required fields (everything except GSTIN).");
      return;
    }

    // Persist
    setUserProfile(current.username, {
      ...initial, // keep anything else you might be storing
      fullName: form.fullName,
      company:  form.company,
      email:    form.email,
      phone:    form.phone,
      city:     form.city,
      country:  form.country,
      countryCode: form.countryCode,
      state:    form.state,
      stateCode:form.stateCode,
      gstin:    form.gstin
    });

    nav(-1);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar
        menuOpen={sidebarOpen}
        onHamburger={() => setSidebarOpen(s => !s)}
        rightSlot={
          <AvatarMenu
            profile={initial}
            onEdit={()=>{}}
            onHistory={()=>nav("/history")}
            onLogout={()=>{ logoutLocal(); nav("/"); }}
          />
        }
      />
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main className="pt-16 md:pl-60 px-4 pb-10">
        <div className="max-w-3xl mx-auto card p-5">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold">Edit Profile</h1>
            <button className="btn" onClick={()=>nav(-1)}>← Back</button>
          </div>

          {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}

          <div className="grid md:grid-cols-2 gap-3">
            <input
              className="input" placeholder="Your Name *"
              value={form.fullName}
              onChange={e=>setForm({ ...form, fullName: e.target.value })}
              required
            />
            <input
              className="input" placeholder="Office/Company *"
              value={form.company}
              onChange={e=>setForm({ ...form, company: e.target.value })}
              required
            />
            <input
              className="input" placeholder="Email *" type="email"
              value={form.email}
              onChange={e=>setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              className="input" placeholder="Mobile No. *"
              value={form.phone}
              onChange={e=>setForm({ ...form, phone: e.target.value })}
              required
            />

            {/* Location split into City / Country / State */}
            <input
              className="input" placeholder="City *"
              value={form.city}
              onChange={e=>setForm({ ...form, city: e.target.value })}
              required
            />

            <select
              className="input"
              value={form.countryCode}
              onChange={onCountryChange}
              required
            >
              <option value="">Select Country *</option>
              {countries.map(c => (
                <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
              ))}
            </select>

            <select
              className="input"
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

            <input
              className="input" placeholder="GSTIN (optional)"
              value={form.gstin}
              onChange={e=>setForm({ ...form, gstin: e.target.value })}
            />
          </div>

          {/* Branding (Upload Logo) */}
          <div className="mt-6">
            <div className="text-sm font-medium mb-2">Branding</div>
            <div className="flex items-center gap-3">
              {logoPreview ? (
                <img src={logoPreview} alt="logo" className="h-12 w-12 rounded-md object-contain border" />
              ) : (
                <div className="h-12 w-12 rounded-md border grid place-items-center text-xs text-slate-500">No logo</div>
              )}
              <input type="file" accept="image/*" onChange={handleLogoFile} className="text-sm" />
              {logoPreview && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => { localStorage.removeItem(keys.logo); setLogoPreview(""); }}
                >
                  Remove logo
                </button>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              PNG/JPG recommended (transparent PNG looks best). Square ~256×256 works nicely.
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button className="btn" onClick={()=>nav(-1)}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>
              Save Changes
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
