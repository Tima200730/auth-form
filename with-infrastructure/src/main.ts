import { validate, matchesCredentials, readSession, saveSession, clearSession } from "./auth";
import type { Session } from "./auth";
import "./styles.css";

function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

const form = getElement<HTMLFormElement>("#login-form");
const email = getElement<HTMLInputElement>("#email");
const password = getElement<HTMLInputElement>("#password");
const remember = getElement<HTMLInputElement>("#remember");
const status = getElement<HTMLElement>("#status");
const sessionPanel = getElement<HTMLElement>("#saved-session");

function showStatus(message: string, kind: "info" | "error" | "success" = "info") {
  status.textContent = message;
  status.dataset.kind = kind;
}

function showError(input: HTMLInputElement, message: string) {
  getElement<HTMLElement>(`#${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

function showSession(session: Session | null) {
  sessionPanel.hidden = !session;
  getElement<HTMLElement>("#saved-email").textContent = session?.email ?? "";
  getElement<HTMLElement>("#session-mode").textContent = session
    ? session.remember
      ? "Режим: сохранять сессию"
      : "Режим: текущая вкладка"
    : "";
}

const existing = readSession();
if (existing) {
  email.value = existing.email;
  remember.checked = existing.remember;
  showSession(existing);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const errors = validate(email.value, password.value);
  showError(email, errors.email);
  showError(password, errors.password);
  if (errors.email || errors.password) {
    showStatus("Проверьте выделенные поля.", "error");
    (errors.email ? email : password).focus();
    return;
  }
  if (!matchesCredentials(email.value, password.value)) {
    showStatus("Неверная почта или пароль.", "error");
    return;
  }
  const { session, stored } = saveSession(email.value, remember.checked);
  password.value = "";
  showSession(session);
  showStatus(stored ? "Вы успешно вошли!" : "Вы вошли, но браузер не сохранил сессию.", "success");
});

for (const input of [email, password]) {
  input.addEventListener("input", () => {
    showError(input, "");
    showStatus("");
  });
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-provider]")) {
  button.addEventListener("click", () => {
    showStatus(`Вход через ${button.dataset.provider} не подключён в учебной версии.`);
  });
}

getElement<HTMLButtonElement>("#forget").addEventListener("click", () => {
  clearSession();
  showSession(null);
  form.reset();
  showError(email, "");
  showError(password, "");
  showStatus("Сессия завершена.");
  email.focus();
});
