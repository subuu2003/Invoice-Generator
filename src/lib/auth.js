// src/lib/auth.js
const CURRENT_KEY = "auth:current";
const USERS_KEY   = "auth:users";

export const getCurrentUser = () => {
  try { return JSON.parse(localStorage.getItem(CURRENT_KEY)) || null; } catch { return null; }
};
export const logoutLocal = () => localStorage.removeItem(CURRENT_KEY);
const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch { return {}; } };
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));

export function createUser({ username, password, profile }) {
  const users = getUsers();
  if (users[username]) throw new Error("User already exists.");
  users[username] = { username, password, profile: profile || {} };
  saveUsers(users);
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ username }));
  return { username };
}
export function loginUser({ username, password }) {
  const users = getUsers();
  const u = users[username];
  if (!u || u.password !== password) throw new Error("Invalid username or password.");
  localStorage.setItem(CURRENT_KEY, JSON.stringify({ username }));
  return { username };
}
export function getUserProfile(username) {
  const users = getUsers();
  return users[username]?.profile || null;
}
export function setUserProfile(username, profile) {
  const users = getUsers();
  if (!users[username]) return;
  users[username].profile = { ...(users[username].profile || {}), ...profile };
  saveUsers(users);
}
