// src/components/TopBar.jsx
import React from "react";

export default function TopBar({ rightSlot, onHamburger, menuOpen = false }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-3 md:px-4 h-14 flex items-center justify-center relative">

        {/* Animated hamburger (mobile only) */}
        <button
          className="md:hidden absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-lg border grid place-items-center"
          onClick={onHamburger}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span className="relative block h-4 w-5">
            {/* top bar */}
            <span
              className={`absolute left-0 top-0 h-0.5 w-full bg-slate-900 rounded transition-transform duration-200 ease-in-out
                ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`}
            />
            {/* middle bar */}
            <span
              className={`absolute left-0 top-1/2 -translate-y-1/2 h-0.5 w-full bg-slate-900 rounded transition-all duration-200 ease-in-out
                ${menuOpen ? "opacity-0 scale-x-0" : "opacity-100 scale-x-100"}`}
            />
            {/* bottom bar */}
            <span
              className={`absolute left-0 bottom-0 h-0.5 w-full bg-slate-900 rounded transition-transform duration-200 ease-in-out
                ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
            />
          </span>
        </button>

        {/* Centered brand */}
        <div className="flex items-center gap-[1px] pointer-events-none">
          <img src="/logo.png" alt="logo" className="h-7 w-7 rounded-md object-contain" />
          <span className="ml-[1px] text-lg md:text-xl font-semibold tracking-wide">INVOICE</span>
        </div>

        {/* Right slot (avatar etc.) */}
        <div className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2">
          {rightSlot}
        </div>
      </div>
    </div>
  );
}
