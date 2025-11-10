// src/Login.jsx
import React, { useState } from "react";
import { loginLocal } from "./lib/auth";
import { motion, AnimatePresence } from "framer-motion";

export default function Login({ onLoggedIn }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [err, setErr] = useState("");

  // shared
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // create account fields
  const [fullName, setFullName] = useState("");
  const [company, setCompany]   = useState("");
  const [email, setEmail]       = useState("");
  const [phone, setPhone]       = useState("");
  const [location, setLocation] = useState(""); // city/state/region
  const [gstin, setGstin]       = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");

    const create = mode === "signup";
    try {
      const profile = create ? { fullName, company, email, phone, location, gstin } : null;
      const u = loginLocal({ username, password, create, profile });
      onLoggedIn && onLoggedIn(u);
    } catch (e) {
      setErr(e.message || "Login failed");
    }
  }

  // simple animation variants
  const card = {
    initial: { opacity: 0, y: 20, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit:    { opacity: 0, y: -20, scale: 0.98 },
    transition: { duration: 0.28, ease: "easeOut" },
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Premium background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-slate-50" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-fuchsia-200/30 blur-3xl" />

      {/* Top bar with logo + 'invoice' centered */}
      <nav className="relative z-10 w-full bg-white/70 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto h-14 flex items-center justify-center gap-[6px] px-3">
          <img src="/logo.png" alt="logo" className="h-7 w-7 rounded-md object-contain" />
          <span className="text-lg md:text-xl font-semibold tracking-wide">DiracAI</span>
          <span className="text-lg md:text-xl font-medium tracking-wide">•</span>
          <span className="text-lg md:text-xl tracking-wide">INVOICE</span>
        </div>
      </nav>

      {/* Auth card */}
      <div className="relative z-10 max-w-md w-[92%] sm:w-[420px] mx-auto mt-10 md:mt-16">
        <AnimatePresence mode="wait" initial={false}>
          {mode === "signin" ? (
            <motion.div key="signin" {...card} className="card p-5 md:p-6">
              <div className="flex items-center justify-between mb-1">
                <h1 className="text-2xl font-bold">Sign in</h1>
                {/* No back in signin; show "Create account" switch */}
                <button className="text-sm text-indigo-600 underline" onClick={()=>setMode("signup")}>
                  Create account
                </button>
              </div>
              <p className="text-slate-600 mb-4">Welcome back</p>

              {err && <div className="mb-3 text-red-600 text-sm">{err}</div>}

              <form onSubmit={handleSubmit} className="grid gap-3">
                <input className="input" placeholder="Username" autoFocus value={username} onChange={(e)=>setUsername(e.target.value)} />
                <input className="input" placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Forgot password?</span>
                  <button type="button" className="text-indigo-600 underline" onClick={()=>alert("Demo: store password locally only")}>
                    Help
                  </button>
                </div>
                <button className="btn btn-primary" type="submit">Sign in</button>
              </form>
            </motion.div>
          ) : (
            <motion.div key="signup" {...card} className="card p-5 md:p-6">
              <div className="flex items-center justify-between mb-1">
                <h1 className="text-2xl font-bold">Create account</h1>
                {/* Back button to Sign in */}
                <button className="text-sm text-slate-600 underline" onClick={()=>setMode("signin")}>
                  ← Back to sign in
                </button>
              </div>
              <p className="text-slate-600 mb-4">Set up your profile</p>

              {err && <div className="mb-3 text-red-600 text-sm">{err}</div>}

              <form onSubmit={handleSubmit} className="grid gap-3">
                <input className="input" placeholder="Username" autoFocus value={username} onChange={(e)=>setUsername(e.target.value)} />
                <input className="input" placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />

                <div className="grid grid-cols-2 gap-3">
                  <input className="input" placeholder="Your Name" value={fullName} onChange={(e)=>setFullName(e.target.value)} />
                  <input className="input" placeholder="Office/Company" value={company} onChange={(e)=>setCompany(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input className="input" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
                  <input className="input" placeholder="Mobile No." value={phone} onChange={(e)=>setPhone(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input className="input" placeholder="Location (City/State)" value={location} onChange={(e)=>setLocation(e.target.value)} />
                  <input className="input" placeholder="GSTIN (optional)" value={gstin} onChange={(e)=>setGstin(e.target.value)} />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button type="button" className="btn" onClick={()=>setMode("signin")}>← Back</button>
                  <button className="btn btn-primary flex-1" type="submit">Create & Continue</button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
