const STORAGE_KEY = "wedding_display_name";

export function getStoredDisplayName() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

export function saveDisplayName(name) {
  localStorage.setItem(STORAGE_KEY, name);
}

export function clearDisplayName() {
  localStorage.removeItem(STORAGE_KEY);
}
