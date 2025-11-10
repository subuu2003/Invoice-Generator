// src/components/Sidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";

function NavItem({ to, label, icon, onClick, active }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={[
        "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
        active
          ? "bg-slate-800 text-white"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      ].join(" ")}
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

export default function Sidebar({ open, setOpen }) {
  const { pathname } = useLocation();

  // close sidebar on link click (mobile)
  const closeOnMobile = () => setOpen?.(false);

  return (
    <>
      {/* Dim overlay on mobile */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-black/40 z-40 md:hidden transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        className={[
          "fixed top-0 left-0 z-50 h-full w-40 md:w-44 lg:w-52",
          "bg-slate-900 text-slate-200",
          "border-r border-slate-800",
          "transform transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        ].join(" ")}
      >
        {/* Brand row */}
        <div className="h-3"></div>


        {/* Nav */}
        <nav className="p-3 space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 px-3 pb-2">
            Menu
          </div>

          <NavItem
            to="/app"
            label="Home"
            icon="🏠"
            active={pathname === "/app"}
            onClick={closeOnMobile}
          />
          <NavItem
            to="/invoice"
            label="Create Invoice"
            icon="🧾"
            active={pathname === "/invoice"}
            onClick={closeOnMobile}
          />
          <NavItem
            to="/customers"
            label="Customers"
            icon="👥"
            active={pathname === "/customers"}
            onClick={closeOnMobile}
          />
          <NavItem
            to="/history"
            label="History"
            icon="🗂️"
            active={pathname === "/history"}
            onClick={closeOnMobile}
          />

          <div className="pt-3 mt-3 border-t border-slate-800" />

          <NavItem
            to="/profile"
            label="Profile"
            icon="⚙️"
            active={pathname === "/profile"}
            onClick={closeOnMobile}
          />
        </nav>

        {/* Footer hint */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-800 text-[11px] text-slate-500">
          © DiracAI
        </div>
      </aside>
    </>
  );
}
