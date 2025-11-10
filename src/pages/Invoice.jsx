// src/pages/Invoice.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import AvatarMenu from "../components/AvatarMenu";
import ProfileModal from "../components/modals/ProfileModal";
import HistoryModal from "../components/modals/HistoryModal";
import { getCurrentUser, getUserProfile, logoutLocal, setUserProfile } from "../lib/auth";
import { nsKeys, load, save } from "../lib/storage";
import { CURRENCIES, displayNum, fmt, inDaysISO, parseNum, todayISO, uid } from "../lib/helpers";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { motion } from "framer-motion";

/* ---------- Customer Picker (with + Add Customer) ---------- */
function CustomerPicker({ open, customers, onClose, onSelect, onAddCustomer }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const v = q.trim().toLowerCase();
    if (!v) return customers;
    return customers.filter(c =>
      [c.personName, c.companyName, c.email, c.phone, c.gstin, c.state, c.address]
        .filter(Boolean)
        .some(s => String(s).toLowerCase().includes(v))
    );
  }, [q, customers]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Select Customer</h3>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={onAddCustomer}>+ Add Customer</button>
            <button className="btn" onClick={onClose}>✕</button>
          </div>
        </div>

        <input
          className="input mb-4"
          placeholder="Search by name, company, email, phone, GSTIN, state, address…"
          value={q}
          onChange={(e)=>setQ(e.target.value)}
        />

        <div className="max-h-[60vh] overflow-auto grid gap-3">
          {filtered.length === 0 ? (
            <div className="text-slate-500 text-sm">No customers found.</div>
          ) : filtered.map(c => (
            <div key={c.id} className="rounded-xl border p-3 bg-white">
              <div className="flex items-start justify-between">
                <div className="text-sm text-slate-700">
                  <div className="text-base font-semibold">
                    {c.personName} <span className="text-slate-500 font-normal">• {c.companyName || "—"}</span>
                  </div>
                  <div className="mt-1">
                    <div><b>Phone:</b> {c.phone || "—"}</div>
                    <div><b>Email:</b> {c.email || "—"}</div>
                    <div><b>GSTIN:</b> {c.gstin || "—"}</div>
                    <div><b>State:</b> {c.state || "—"}</div>
                    <div className="break-words"><b>Address:</b> {c.address || "—"}</div>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => onSelect({
                    name: c.personName || "",
                    email: c.email || "",
                    phone: c.phone || "",
                    address: c.address || "",
                    state: c.state || "",
                    gstin: c.gstin || "",
                    company: c.companyName || ""
                  })}
                >
                  Select
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Defaults ---------- */
const DEFAULT_INV = {
  number: "INV-0001",
  date: todayISO(),
  due: inDaysISO(7),
  currency: "INR",
  to: { name: "", email: "", phone: "", address: "", state: "", gstin: "" },
  toCompany: "",
  items: [{ id: uid(), name: "Design Work", desc: "Landing page", qty: 1, price: 20000, gstPct: 18, cgstPct: 9, sgstPct: 9, igstPct: 18 }],
  discountPct: 0, shipping: 0, notes: "Thanks for your business!", terms: "Payment due within 7 days.", taxMode: "AUTO",
};

/* ---------- Rupees in words (Indian system) ---------- */
function rupeesInWords(n) {
  n = Math.floor(Number(n) || 0);
  if (n === 0) return "Zero Rupees";
  const ones = ["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten",
    "Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const tens = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  function toWords(num) {
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num/10)] + (num%10 ? " " + ones[num%10] : "");
    if (num < 1000) return ones[Math.floor(num/100)] + " Hundred" + (num%100 ? " " + toWords(num%100) : "");
    return "";
  }
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const hundredBelow = n;
  let parts = [];
  if (crore) parts.push(toWords(crore) + " Crore");
  if (lakh) parts.push(toWords(lakh) + " Lakh");
  if (thousand) parts.push(toWords(thousand) + " Thousand");
  if (hundredBelow) parts.push(toWords(hundredBelow));
  return parts.join(" ") + " Rupees";
}

/* ---------- PDF Preview Modal ---------- */
function PdfPreviewModal({ open, url, onClose, onPrint, onDownload }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 p-2 md:p-6 grid">
      <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden max-w-5xl w-full mx-auto h-[92vh]">
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <div className="text-sm font-medium">Preview • PDF</div>
          <div className="flex gap-2">
            <button className="btn" onClick={onPrint}>Print</button>
            <button className="btn btn-primary" onClick={onDownload}>Download</button>
            <button className="btn" onClick={onClose}>✕</button>
          </div>
        </div>
        <iframe
          title="invoice-pdf"
          src={url}
          className="w-full h-[calc(92vh-44px)]"
        />
      </div>
    </div>
  );
}

export default function Invoice() {
  const nav = useNavigate();
  const current = getCurrentUser();
  useEffect(()=>{ if(!current) nav("/"); }, [current, nav]);

  const keys = nsKeys();
  const profile = getUserProfile(current?.username) || {};
  const [data, setData] = useState(()=>load(keys.invoice, DEFAULT_INV));
  const [issuerState, setIssuerState] = useState(()=>localStorage.getItem(keys.stateCode) || profile.location || "");
  const [logo] = useState(()=>localStorage.getItem(keys.logo)); // only show if set
  const [showProfile, setShowProfile] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Customer picker
  const [pickerOpen, setPickerOpen] = useState(false);
  const customers = load(keys.clients, []);

  // Print content ref (HTML we rasterize to PDF)
  const printRef = useRef(null);

  // PDF preview state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const subtotal = useMemo(() => data.items.reduce((s, it) => s + (Number(it.qty)||0) * (Number(it.price)||0), 0), [data.items]);
  const perLineTax = useMemo(() => {
    return data.items.map((it) => {
      const base = (Number(it.qty)||0) * (Number(it.price)||0);
      const autoInterState = issuerState && data.to.state && issuerState !== data.to.state;
      let cgst = 0, sgst = 0, igst = 0;
      if (data.taxMode === "MANUAL") {
        cgst = base * ((Number(it.cgstPct)||0)/100);
        sgst = base * ((Number(it.sgstPct)||0)/100);
        igst = base * ((Number(it.igstPct)||0)/100);
      } else {
        if (autoInterState) igst = base * ((Number(it.gstPct)||0)/100);
        else { const half = (Number(it.gstPct)||0)/2; cgst = base * (half/100); sgst = base * (half/100); }
      }
      return { id: it.id, cgst, sgst, igst, base };
    });
  }, [data.items, data.taxMode, issuerState, data.to.state]);

  const update = (patch) => { const next = { ...data, ...patch }; setData(next); save(keys.invoice, next); };
  const updateItem = (id, patch) => { const items = data.items.map(it => it.id === id ? { ...it, ...patch } : it); update({ items }); };
  const addItem = () => update({ items: [...data.items, { id: uid(), name: "New item", desc: "", qty: 1, price: 0, gstPct: 18, cgstPct: 9, sgstPct: 9, igstPct: 18 }] });
  const removeItem = (id) => update({ items: data.items.filter(it => it.id !== id) });

  /* ---------- History saver (richer) ---------- */
  const pushHistory = (entry) => {
    const hx = load(keys.history, []);
    hx.unshift(entry);
    save(keys.history, hx.slice(0, 500));
  };

  /* ---------- Build PDF (multi-page) ---------- */
  async function buildPdf() {
    const el = printRef.current; if (!el) return null;

    // Ensure content is visible for measurement (we keep PDF markup always mounted)
    await new Promise(r => setTimeout(r, 30));

    const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
    const imgWidthPt = 595.28; // A4 width in pt
    const imgHeightPt = 841.89; // A4 height in pt
    const pdf = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });

    const ratio = imgWidthPt / canvas.width;
    const pageHeightPx = imgHeightPt / ratio;

    let positionPx = 0;
    let pageIndex = 0;

    while (positionPx < canvas.height) {
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.min(pageHeightPx, canvas.height - positionPx);

      const ctx = pageCanvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0, positionPx,
        canvas.width, pageCanvas.height,
        0, 0,
        canvas.width, pageCanvas.height
      );

      const imgData = pageCanvas.toDataURL("image/png");
      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, 0, imgWidthPt, (pageCanvas.height * ratio));
      positionPx += pageHeightPx;
      pageIndex += 1;
    }

    // Filename: Issuer + Client + Invoice No
    const safe = (s) => (s||"").toString().replace(/[^a-z0-9-_()+\[\]\s]/gi, "_").trim().replace(/\s+/g, "-");
    const fileName = `${safe(profile?.fullName)}_${safe(profile?.company)}_${safe(data.to.name)}_${safe(data.toCompany)}_${safe(data.number)}.pdf` || "invoice.pdf";

    // History save
    const discount = subtotal * ((Number(data.discountPct)||0)/100);
    const taxSumC = perLineTax.reduce((s,t)=>s + t.cgst, 0);
    const taxSumS = perLineTax.reduce((s,t)=>s + t.sgst, 0);
    const taxSumI = perLineTax.reduce((s,t)=>s + t.igst, 0);
    const shippingN = Number(data.shipping)||0;
    const total = Math.max(0, (subtotal - discount) + taxSumC + taxSumS + taxSumI + shippingN);

    pushHistory({
      ts: Date.now(),
      number: data.number,
      toName: data.to?.name || "",
      toCompany: data.toCompany || "",
      currency: data.currency,
      subtotal,
      discount,
      cgst: taxSumC,
      sgst: taxSumS,
      igst: taxSumI,
      shipping: shippingN,
      total,
      items: data.items.map(it => ({
        name: it.name,
        desc: it.desc || "",
        qty: it.qty,
        price: it.price,
        gstPct: it.gstPct ?? null,
        cgstPct: it.cgstPct ?? null,
        sgstPct: it.sgstPct ?? null,
        igstPct: it.igstPct ?? null
      }))
    });

    return { pdf, fileName };
  }

  /* ---------- Actions: Download / Preview / Print ---------- */
  async function handleDownload() {
    const res = await buildPdf();
    if (!res) return;
    const { pdf, fileName } = res;
    pdf.save(fileName);
  }

  async function handlePreview() {
    const res = await buildPdf();
    if (!res) return;
    const { pdf } = res;
    const url = pdf.output("bloburl");
    setPreviewUrl(url);
    setPreviewOpen(true);
  }

  async function handlePreviewPrint() {
    try {
      const iframe = document.querySelector('iframe[title="invoice-pdf"]');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }
    } catch {}
  }

  // Auto-accept selection if Customers sent a new one back
  useEffect(() => {
    const u = getCurrentUser();
    if (!u) return;
    const key = `selectBack:${u.username}`;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const c = JSON.parse(raw);
      update({
        to: {
          name: c.personName || "",
          email: c.email || "",
          phone: c.phone || "",
          address: c.address || "",
          state: c.state || "",
          gstin: c.gstin || "",
        },
        toCompany: c.companyName || "",
      });
    } finally {
      const key2 = `selectBack:${getCurrentUser()?.username}`;
      localStorage.removeItem(key2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const profileTop = getUserProfile(current?.username);
  const fadeIn = { initial: { y: 16, opacity: 0 }, animate: { y: 0, opacity: 1 } };

  return (
    <motion.div className="min-h-screen bg-gradient-to-b from-slate-50/80 to-white"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
    >
      <TopBar
        menuOpen={sidebarOpen}
        onHamburger={() => setSidebarOpen(s => !s)}
        rightSlot={
          <AvatarMenu
            profile={profileTop}
            onEdit={()=>setShowProfile(true)}
            onHistory={()=>setShowHistory(true)}
            onLogout={()=>{ logoutLocal(); nav("/"); }}
          />
        }
      />
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main className="pt-16 md:pl-60 px-3 md:px-4 pb-12">
        {/* Controls Card */}
        <motion.div {...fadeIn} transition={{ duration: 0.35 }} className="rounded-2xl border bg-white p-3 shadow-sm flex flex-wrap gap-2 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <input className="input w-40" value={data.number} onChange={(e)=>update({number:e.target.value})}/>
            <button className="btn" onClick={()=>{
              const m = (data.number||"").match(/(\D*)(\d+)/);
              if (!m) return update({ number: data.number + "-1" });
              const prefix = m[1], n = String(parseInt(m[2]||"0")+1).padStart(m[2].length, "0");
              update({ number: prefix + n });
            }}>Next</button>
            <select value={data.currency} onChange={(e)=>update({currency:e.target.value})} className="input w-28">
              {Object.keys(CURRENCIES).map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn" onClick={handlePreview}>Preview</button>
            <button className="btn btn-primary" onClick={handleDownload}>Download PDF</button>
          </div>
        </motion.div>

        {/* Settings + Customer */}
        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.05 }} className="card p-5">
            <h2 className="text-lg font-semibold mb-4">Invoice & GST</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-sm">Invoice Date
                <input type="date" className="input" value={data.date} onChange={e=>update({date:e.target.value})}/>
              </label>
              <label className="text-sm">Due Date
                <input type="date" className="input" value={data.due} onChange={e=>update({due:e.target.value})}/>
              </label>
              <label className="text-sm">Your Location (for GST split)
                <input className="input" value={issuerState} onChange={e=>{ setIssuerState(e.target.value); localStorage.setItem(keys.stateCode, e.target.value); }} placeholder="City/State"/>
              </label>
              <label className="text-sm">Client State/Location
                <input className="input" value={data.to.state} onChange={e=>update({ to: { ...data.to, state: e.target.value }})} placeholder="City/State"/>
              </label>
              <label className="text-sm md:col-span-2">Tax Mode
                <select className="input" value={data.taxMode} onChange={(e)=>update({taxMode:e.target.value})}>
                  <option value="AUTO">AUTO (CGST+SGST same state, IGST different)</option>
                  <option value="MANUAL">MANUAL (enter CGST/SGST/IGST per line)</option>
                </select>
              </label>
            </div>
          </motion.div>

          <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.08 }} className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Customer</h2>
              <div className="flex gap-2">
                <button className="btn" onClick={()=>setPickerOpen(true)}>
                  {data.to?.name || data.toCompany ? "Change Customer" : "Select Customer"}
                </button>
              </div>
            </div>

            {data.to?.name || data.toCompany ? (
              <div className="rounded-2xl border p-3 bg-white text-sm text-slate-700 shadow-sm">
                <div className="text-base font-semibold">
                  {data.to.name || "—"} <span className="text-slate-500 font-normal">• {data.toCompany || "—"}</span>
                </div>
                <div className="mt-1 grid sm:grid-cols-2 gap-x-6">
                  <div><b>Phone:</b> {data.to.phone || "—"}</div>
                  <div><b>Email:</b> {data.to.email || "—"}</div>
                  <div><b>GSTIN:</b> {data.to.gstin || "—"}</div>
                  <div><b>State:</b> {data.to.state || "—"}</div>
                  <div className="sm:col-span-2 break-words"><b>Address:</b> {data.to.address || "—"}</div>
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-sm">No customer selected. Click “Select Customer”.</div>
            )}
          </motion.div>
        </div>

        {/* Items */}
        <motion.div {...fadeIn} transition={{ duration: 0.35, delay: 0.12 }} className="card p-5 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Items</h2>
            <button onClick={addItem} className="btn btn-primary">Add item</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="text-left text-slate-600 border-b">
                <tr>
                  <th className="py-2 pr-2">Item</th>
                  <th className="py-2 pr-2">Qty</th>
                  <th className="py-2 pr-2">Price</th>
                  <th className="py-2 pr-2">GST %</th>
                  {data.taxMode==="MANUAL" && (<>
                    <th className="py-2 pr-2">CGST %</th>
                    <th className="py-2 pr-2">SGST %</th>
                    <th className="py-2 pr-2">IGST %</th>
                  </>)}
                  <th className="py-2 pr-2 text-right">Line Total</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map(it => {
                  const base = (Number(it.qty)||0) * (Number(it.price)||0);
                  const autoInterState = issuerState && data.to.state && issuerState !== data.to.state;
                  let lineTax = 0;
                  if (data.taxMode === "MANUAL") {
                    lineTax = base * ((Number(it.cgstPct)||0)/100) + base * ((Number(it.sgstPct)||0)/100) + base * ((Number(it.igstPct)||0)/100);
                  } else {
                    lineTax = autoInterState ? base * ((Number(it.gstPct)||0)/100) : base * (((Number(it.gstPct)||0)/2)/100) * 2;
                  }
                  return (
                    <tr key={it.id} className="border-b last:border-b-0 align-top">
                      <td className="py-2 pr-2 min-w-[240px]">
                        <input className="input mb-2" value={it.name} onChange={e=>updateItem(it.id,{name:e.target.value})}/>
                        <input className="input" placeholder="Description (optional)" value={it.desc || ""} onChange={e=>updateItem(it.id,{desc:e.target.value})}/>
                      </td>
                      <td className="py-2 pr-2 w-24">
                        <input type="number" className="input" placeholder="0"
                          value={displayNum(it.qty)} onChange={(e)=>updateItem(it.id,{qty: parseNum(e.target.value)})}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{qty:0}); } }}
                        />
                      </td>
                      <td className="py-2 pr-2 w-32">
                        <input type="number" className="input" placeholder="0"
                          value={displayNum(it.price)} onChange={(e)=>updateItem(it.id,{price: parseNum(e.target.value)})}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{price:0}); } }}
                        />
                      </td>
                      <td className="py-2 pr-2 w-24">
                        <input type="number" className="input" placeholder="0"
                          value={displayNum(it.gstPct)}
                          onChange={(e)=>{ const v = parseNum(e.target.value); updateItem(it.id,{ gstPct:v, cgstPct:v/2, sgstPct:v/2, igstPct:v }); }}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{ gstPct:0, cgstPct:0, sgstPct:0, igstPct:0 }); } }}
                        />
                      </td>
                      {data.taxMode==="MANUAL" && (<>
                        <td className="py-2 pr-2 w-24"><input type="number" className="input" placeholder="0"
                          value={displayNum(it.cgstPct)} onChange={(e)=>updateItem(it.id,{cgstPct: parseNum(e.target.value)})}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{cgstPct:0}); } }} /></td>
                        <td className="py-2 pr-2 w-24"><input type="number" className="input" placeholder="0"
                          value={displayNum(it.sgstPct)} onChange={(e)=>updateItem(it.id,{sgstPct: parseNum(e.target.value)})}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{sgstPct:0}); } }} /></td>
                        <td className="py-2 pr-2 w-24"><input type="number" className="input" placeholder="0"
                          value={displayNum(it.igstPct)} onChange={(e)=>updateItem(it.id,{igstPct: parseNum(e.target.value)})}
                          onBlur={(e)=>{ if(e.target.value==="") { e.target.value="0"; updateItem(it.id,{igstPct:0}); } }} /></td>
                      </>)}
                      <td className="py-2 pr-2 text-right font-medium">{fmt(base + lineTax, data.currency)}</td>
                      <td className="py-2 text-right w-16"><button className="btn" onClick={()=>removeItem(it.id)}>✕</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

       {/* ---------- PRINT AREA (off-screen unless previewing) ---------- */}
<div
  ref={printRef}
  className={
    previewOpen
      ? "max-w-4xl mx-auto bg-white rounded-2xl p-6 md:p-8 mt-6 border shadow-sm"
      : "bg-white p-8 border rounded-2xl shadow-sm"
  }
  style={
    previewOpen
      ? {}
      : { position: "absolute", left: "-10000px", top: 0, width: "794px" } // ~A4 width at 96dpi
  }
>

          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {logo && (
                <img src={logo} alt="logo" className="h-10 w-10 rounded-md object-contain border" />
              )}
              <div>
                {/* Left side: numbers and dates */}
                <div className="text-sm text-slate-600">#{data.number}</div>
                <div className="text-xs text-slate-500">Date: {data.date} • Due: {data.due}</div>
                <div className="mt-2 text-xs text-slate-600">
                  <span className="font-medium">Issued By:</span> {profile?.fullName} • {profile?.company} {profile?.gstin && `• GSTIN: ${profile.gstin}`}
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-medium">For:</span> {data.to.name} • {data.toCompany} {data.to.gstin && `• GSTIN: ${data.to.gstin}`}
                </div>
              </div>
            </div>
            {/* Right top: TAX INVOICE (non-bold; change size by text-xl/md:text-2xl etc.) */}
            <div className="text-right">
              <div className="text-xl md:text-2xl font-normal tracking-wide text-slate-900">TAX INVOICE</div>
              <div className="font-semibold">{profile?.company}</div>
              <div className="text-xs text-slate-500">
                {profile?.email}{profile?.email && profile?.phone ? " • " : ""}{profile?.phone || ""}
              </div>
            </div>
          </div>

          {/* Items compact */}
          <div className="mt-6 overflow-hidden rounded-xl border">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="bg-slate-50">
                <tr className="text-left">
                  <th className="p-3">Item</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">GST%</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map(it => {
                  const base = (Number(it.qty)||0) * (Number(it.price)||0);
                  const autoInterState = issuerState && data.to.state && issuerState !== data.to.state;
                  let tax = 0;
                  if (data.taxMode === "MANUAL") {
                    tax = base * ((Number(it.cgstPct)||0)/100) + base * ((Number(it.sgstPct)||0)/100) + base * ((Number(it.igstPct)||0)/100);
                  } else {
                    tax = autoInterState ? base * ((Number(it.gstPct)||0)/100) : base * (((Number(it.gstPct)||0)/2)/100) * 2;
                  }
                  const lineTotal = base + tax;
                  return (
                    <tr key={it.id} className="border-t">
                      <td className="p-3">
                        <div className="font-medium">{it.name}</div>
                        {it.desc && <div className="text-xs text-slate-500">{it.desc}</div>}
                      </td>
                      <td className="p-3">{it.qty}</td>
                      <td className="p-3">{fmt(it.price, data.currency)}</td>
                      <td className="p-3">{data.taxMode==="MANUAL" ? (it.cgstPct||0)+(it.sgstPct||0)+(it.igstPct||0) : (it.gstPct||0)}</td>
                      <td className="p-3 text-right">{fmt(lineTotal, data.currency)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals + Words + Signature + Contact */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left column */}
            <div className="space-y-3 text-sm text-slate-700">
              {/* Amount in words */}
              <div className="p-3 rounded-lg bg-slate-50 border">
                <div className="font-medium mb-1">Total (in words)</div>
                <div className="text-slate-800">
                  {rupeesInWords(
                    Math.max(
                      0,
                      (subtotal - (subtotal*(data.discountPct/100))) +
                      (perLineTax.reduce((s,t)=>s + t.cgst + t.sgst + t.igst, 0)) +
                      (Number(data.shipping)||0)
                    ) | 0
                  )} Only
                </div>
              </div>

              {data.notes && (
                <div>
                  <div className="font-medium mb-1">Notes</div>
                  <div className="whitespace-pre-wrap">{data.notes}</div>
                </div>
              )}
              {data.terms && (
                <div>
                  <div className="font-medium mb-1">Terms</div>
                  <div className="whitespace-pre-wrap">{data.terms}</div>
                </div>
              )}

              {(profile?.email || profile?.phone) && (
                <div className="text-xs text-slate-600 mt-2">
                  <span className="font-medium">For payment queries:</span>{" "}
                  {profile?.email && <span>{profile.email}</span>}
                  {profile?.email && profile?.phone && <span> • </span>}
                  {profile?.phone && <span>{profile.phone}</span>}
                </div>
                
              )}
            </div>
            

            {/* Right column */}
            <div>
              <div className="ml-auto w-full max-w-sm">
                <div className="flex justify-between py-2 text-sm"><span>Subtotal</span><span>{fmt(subtotal, data.currency)}</span></div>
                <div className="flex justify-between py-2 text-sm"><span>Discount</span><span>-{fmt(subtotal * (data.discountPct/100), data.currency)}</span></div>
                <div className="flex justify-between py-2 text-sm"><span>CGST</span><span>{fmt(perLineTax.reduce((s,t)=>s+t.cgst,0), data.currency)}</span></div>
                <div className="flex justify-between py-2 text-sm"><span>SGST</span><span>{fmt(perLineTax.reduce((s,t)=>s+t.sgst,0), data.currency)}</span></div>
                <div className="flex justify-between py-2 text-sm"><span>IGST</span><span>{fmt(perLineTax.reduce((s,t)=>s+t.igst,0), data.currency)}</span></div>
                <div className="flex justify-between py-2 text-sm"><span>Shipping</span><span>{fmt(data.shipping, data.currency)}</span></div>
                <div className="my-2 border-t"></div>
                <div className="flex justify-between py-2 text-lg font-semibold">
                  <span>Total</span>
                  <span>
                    {fmt(
                      Math.max(
                        0,
                        (subtotal - (subtotal*(data.discountPct/100))) +
                        (perLineTax.reduce((s,t)=>s + t.cgst + t.sgst + t.igst, 0)) +
                        (Number(data.shipping)||0)
                      ), data.currency
                    )}
                  </span>
                </div>
              </div>

              {/* Signature */}
              <div className="mt-8 text-right">
                {profile?.company && <div className="font-medium">For {profile.company}</div>}
                <div className="h-12"></div>
                <div className="inline-block border-t pt-1 text-xs text-slate-600">
                  Authorised Signatory
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-500">
            Generated for {profile?.fullName} • {profile?.company} — Client: {data.to.name} • {data.toCompany}
          </div>
        </div>
      </main>

      {/* Modals */}
      {showProfile && (
        <ProfileModal
          initial={profileTop || {}}
          onClose={()=>setShowProfile(false)}
          onSave={(p)=>{ setUserProfile(current.username, p); setShowProfile(false); }}
        />
      )}
      {showHistory && (
        <HistoryModal
          items={ (()=>{ try { return JSON.parse(localStorage.getItem(keys.history)) || []; } catch { return []; } })() }
          onClose={()=>setShowHistory(false)}
        />
      )}

      {/* Customer picker */}
      <CustomerPicker
        open={pickerOpen}
        customers={customers}
        onClose={()=>setPickerOpen(false)}
        onAddCustomer={()=>{
          nav("/customers?add=true&return=/invoice");
          setPickerOpen(false);
        }}
        onSelect={(c)=>{
          update({
            to: { name: c.name, email: c.email, phone: c.phone, address: c.address, state: c.state, gstin: c.gstin },
            toCompany: c.company
          });
          setPickerOpen(false);
        }}
      />

      {/* PDF Preview */}
      <PdfPreviewModal
        open={previewOpen}
        url={previewUrl}
        onClose={()=>setPreviewOpen(false)}
        onPrint={handlePreviewPrint}
        onDownload={handleDownload}
      />
    </motion.div>
  );
}
