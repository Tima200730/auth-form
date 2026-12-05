export const SESSION_KEY = "portal-demo-session";
const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Demo1234";

export function validate(email, password) {
  return {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Введите корректную почту.",
    password: password.length >= 8 ? "" : "Пароль должен содержать не менее 8 символов.",
  };
}

export const matchesCredentials = (email, password) =>
  email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;

// Сохраняем только почту и признак сессии, не пароль.
export function readSession() {
  for (const storageName of ["localStorage", "sessionStorage"]) {
    try {
      const storage = globalThis[storageName];
      const raw = storage.getItem(SESSION_KEY);
      if (!raw) continue;
      const data = JSON.parse(raw);
      if (typeof data?.email === "string" && typeof data.remember === "boolean") return data;
    } catch {
      // Повреждённая запись или недоступное хранилище не мешают входу.
    }
  }
  return null;
}

export function clearSession() {
  for (const storageName of ["localStorage", "sessionStorage"]) {
    try {
      const storage = globalThis[storageName];
      storage.removeItem(SESSION_KEY);
    } catch {
      // Хранилище может быть отключено браузером.
    }
  }
}

export function saveSession(email, remember) {
  clearSession();
  const session = { email: email.trim().toLowerCase(), remember };
  try {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(session));
    return { session, stored: true };
  } catch {
    return { session, stored: false };
  }
}
