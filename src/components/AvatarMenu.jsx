// src/components/AvatarMenu.jsx
import React, { useState } from "react";

export default function AvatarMenu({ profile, onEdit, onHistory, onLogout }) {
  const initials = (profile?.fullName || "U").split(/\s+/).map(s=>s[0]).join("").slice(0,2).toUpperCase();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button className="h-9 w-9 rounded-full bg-slate-900 text-white grid place-items-center text-sm" onClick={()=>setOpen(v=>!v)}>
        {initials}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border shadow-lg p-2 z-50">
          <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50" onClick={()=>{setOpen(false); onEdit();}}>Edit Profile</button>
          <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50" onClick={()=>{setOpen(false); onHistory();}}>History</button>
          <div className="my-1 border-t" />
          <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-red-600" onClick={()=>{setOpen(false); onLogout();}}>Log out</button>
        </div>
      )}
    </div>
  );
}
