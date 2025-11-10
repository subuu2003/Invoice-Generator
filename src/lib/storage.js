// src/lib/storage.js
import { getCurrentUser } from "./auth";

export function nsKeys() {
  const u = getCurrentUser();
  const ns = u?.username ? `:${u.username}` : "";
  return {
    invoice: `invoice:full${ns}`,
    clients: `invoice:clients${ns}`,
    stateCode: `invoice:stateCode${ns}`,
    logo: `invoice:logo${ns}`,
    history: `history${ns}`,
  };
}
export const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
export const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
