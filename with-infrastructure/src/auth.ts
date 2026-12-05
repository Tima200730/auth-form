export const SESSION_KEY = "portal-demo-session";
const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Demo1234";

export type Session = { email: string; remember: boolean };
export type ValidationErrors = { email: string; password: string };

export function validate(email: string, password: string): ValidationErrors {
  return {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Введите корректную почту.",
    password: password.length >= 8 ? "" : "Пароль должен содержать не менее 8 символов.",
  };
}

export const matchesCredentials = (email: string, password: string): boolean =>
  email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;

// Сохраняем только почту и признак сессии, не пароль.
export function readSession(): Session | null {
  for (const storageName of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = globalThis[storageName];
      const raw = storage.getItem(SESSION_KEY);
      if (!raw) continue;
      const data: unknown = JSON.parse(raw);
      if (
        typeof data === "object" &&
        data !== null &&
        "email" in data &&
        "remember" in data &&
        typeof data.email === "string" &&
        typeof data.remember === "boolean"
      ) {
        return { email: data.email, remember: data.remember };
      }
    } catch {
      // Повреждённая запись или недоступное хранилище не мешают входу.
    }
  }
  return null;
}

export function clearSession() {
  for (const storageName of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = globalThis[storageName];
      storage.removeItem(SESSION_KEY);
    } catch {
      // Хранилище может быть отключено браузером.
    }
  }
}

export function saveSession(
  email: string,
  remember: boolean,
): { session: Session; stored: boolean } {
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
