// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Customers from "./pages/Customers";
import Invoice from "./pages/Invoice";
import Profile from "./pages/Profile";
import History from "./pages/History";
import { createUser, loginUser } from "./lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import { Country, State } from "country-state-city"; // ← NEW

/* ---------- Small helpers for page animations ---------- */
const pageVariants = {
  initial: { opacity: 0, y: 16, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.99 }
};
const pageTransition = { duration: 0.35, ease: "easeOut" };

/* ---------------- Landing ---------------- */
function Landing() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial" animate="animate" exit="exit" transition={pageTransition}
      className="min-h-screen bg-gradient-to-b from-slate-50 to-white relative overflow-hidden"
    >
      {/* subtle animated blobs */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} transition={{ duration: 1.2 }}
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-300 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 0.12 }} transition={{ duration: 1.2, delay: 0.15 }}
        className="pointer-events-none absolute -bottom-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-cyan-300 blur-3xl"
      />

      <div className="min-h-screen grid place-items-center p-6">
        <motion.div
          initial={{ y: 24, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-xl text-center bg-white/70 backdrop-blur rounded-2xl border shadow-sm p-8"
        >
          {/* brand row */}
          <div className="flex items-center justify-center gap-2">
            <img src="/logo.png" className="h-12 w-12 rounded-md object-contain" alt="logo" />
            <div className="text-3xl font-extrabold tracking-tight">DiracAI</div>
          </div>
          {/* INVOICE under brand */}
          <div className="mt-2 text-2xl md:text-3xl font-semibold tracking-wide text-slate-700">
            INVOICE
          </div>

          {/* buttons */}
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/signin" className="btn btn-primary">Sign In</Link>
            <Link to="/signup" className="btn">Sign Up</Link>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ---------------- Sign In ---------------- */
function SignIn() {
  const nav = useNavigate();
  const [u,setU]=React.useState(""), [p,setP]=React.useState(""), [e,setE]=React.useState("");
  function submit(ev){ ev.preventDefault(); setE(""); try{ loginUser({username:u,password:p}); nav("/app"); }catch(err){ setE(err.message);} }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial" animate="animate" exit="exit" transition={pageTransition}
      className="min-h-screen bg-slate-50 grid place-items-center p-6"
    >
      <div className="card p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">Sign In</h2>
          <button className="btn" onClick={()=>nav("/")}>← Back</button>
        </div>
        <p className="text-slate-600 mb-6">Welcome back.</p>
        {e && <div className="mb-3 text-red-600 text-sm">{e}</div>}

        <form onSubmit={submit} className="grid gap-3">
          <input className="input" placeholder="Username" value={u} onChange={ev=>setU(ev.target.value)} required />
          <input className="input" placeholder="Password" type="password" value={p} onChange={ev=>setP(ev.target.value)} required />
          <button className="btn btn-primary">Sign In</button>
        </form>

        {/* animated link to sign up */}
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="mt-4 text-sm"
        >
          New? <Link to="/signup" className="underline">Create an account</Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ---------------- Sign Up ---------------- */
function SignUp() {
  const nav = useNavigate();
  const [u,setU]=React.useState(""), [p,setP]=React.useState("");
  const [fullName,setFull]=React.useState(""), [company,setComp]=React.useState("");
  const [email,setEmail]=React.useState(""), [phone,setPhone]=React.useState("");
  const [city,setCity]=React.useState(""), [gstin,setGstin]=React.useState("");

  // NEW: country/state handling
  const [countryCode, setCountryCode] = React.useState(""); // ISO code
  const [countryName, setCountryName] = React.useState("");
  const [stateCode, setStateCode] = React.useState("");     // state ISO/code
  const [stateName, setStateName] = React.useState("");

  const countries = React.useMemo(() => Country.getAllCountries(), []);
  const states = React.useMemo(
    () => (countryCode ? State.getStatesOfCountry(countryCode) : []),
    [countryCode]
  );

  const [e,setE]=React.useState("");

  function submit(ev){
    ev.preventDefault(); setE("");
    try{
      // All fields except GSTIN are required by HTML5; this is a safety check:
      if(!u || !p || !fullName || !company || !email || !phone || !city || !countryCode || !stateCode){
        throw new Error("Please fill all required fields.");
      }
      createUser({
        username: u,
        password: p,
        profile: {
          fullName,
          company,
          email,
          phone,
          city,
          country: countryName,
          countryCode,
          state: stateName,
          stateCode,
          gstin
        }
      });
      nav("/app");
    }catch(err){ setE(err.message);}
  }

  function onCountryChange(ev){
    const code = ev.target.value;
    const c = countries.find(c => c.isoCode === code);
    setCountryCode(code);
    setCountryName(c?.name || "");
    // reset state when country changes
    setStateCode("");
    setStateName("");
  }

  function onStateChange(ev){
    const code = ev.target.value;
    const s = states.find(s => s.isoCode === code);
    setStateCode(code);
    setStateName(s?.name || "");
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial" animate="animate" exit="exit" transition={pageTransition}
      className="min-h-screen bg-slate-50 grid place-items-center p-6"
    >
      <div className="card p-6 w-full max-w-lg">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">Create Account</h2>
          <button className="btn" onClick={()=>nav(-1)}>← Back</button>
        </div>
        <p className="text-slate-600 mb-6">Set your credentials and company info.</p>
        {e && <div className="mb-3 text-red-600 text-sm">{e}</div>}

        <form onSubmit={submit} className="grid gap-3">
          <div className="grid md:grid-cols-2 gap-3">
            <input className="input" placeholder="Username" value={u} onChange={ev=>setU(ev.target.value)} required />
            <input className="input" placeholder="Password" type="password" value={p} onChange={ev=>setP(ev.target.value)} required />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <input className="input" placeholder="Your Name" value={fullName} onChange={ev=>setFull(ev.target.value)} required />
            <input className="input" placeholder="Office/Company" value={company} onChange={ev=>setComp(ev.target.value)} required />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <input className="input" placeholder="Email" type="email" value={email} onChange={ev=>setEmail(ev.target.value)} required />
            <input className="input" placeholder="Mobile No." value={phone} onChange={ev=>setPhone(ev.target.value)} required />
          </div>

          {/* NEW: Country & State */}
          <div className="grid md:grid-cols-2 gap-3">
            <select className="input" value={countryCode} onChange={onCountryChange} required>
              <option value="">Select Country</option>
              {countries.map(c => (
                <option key={c.isoCode} value={c.isoCode}>
                  {c.name}
                </option>
              ))}
            </select>

            <select className="input" value={stateCode} onChange={onStateChange} required disabled={!countryCode}>
              <option value="">{countryCode ? "Select State / Province" : "Select country first"}</option>
              {states.map(s => (
                <option key={s.isoCode} value={s.isoCode}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* City + GSTIN (optional) */}
          <div className="grid md:grid-cols-2 gap-3">
            <input className="input" placeholder="City" value={city} onChange={ev=>setCity(ev.target.value)} required />
            <input className="input" placeholder="GSTIN (optional)" value={gstin} onChange={ev=>setGstin(ev.target.value)} />
          </div>

          <button className="btn btn-primary">Sign Up</button>
        </form>

        {/* animated link to sign in */}
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="mt-4 text-sm"
        >
          Already have an account? <Link to="/signin" className="underline">Sign in</Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ---------------- Animated Router Shell ---------------- */
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing/>} />
        <Route path="/signin" element={<SignIn/>} />
        <Route path="/signup" element={<SignUp/>} />
        <Route path="/app" element={<Home/>} />
        <Route path="/customers" element={<Customers/>} />
        <Route path="/invoice" element={<Invoice/>} />
        <Route path="/profile" element={<Profile/>} />
        <Route path="/history" element={<History/>} />
        <Route path="*" element={<Landing/>} />
      </Routes>
    </AnimatePresence>
  );
}

/* ---------------- App Root ---------------- */
export default function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
