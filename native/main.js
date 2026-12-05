import { validate, matchesCredentials, readSession, saveSession, clearSession } from "./auth.js";

const form = document.querySelector("#login-form");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const remember = document.querySelector("#remember");
const status = document.querySelector("#status");
const sessionPanel = document.querySelector("#saved-session");

function showStatus(message, kind = "info") {
  status.textContent = message;
  status.dataset.kind = kind;
}

function showError(input, message) {
  document.querySelector(`#${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

function showSession(session) {
  sessionPanel.hidden = !session;
  document.querySelector("#saved-email").textContent = session?.email ?? "";
  document.querySelector("#session-mode").textContent = session
    ? (session.remember ? "Режим: сохранять сессию" : "Режим: текущая вкладка") : "";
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

for (const button of document.querySelectorAll("[data-provider]")) {
  button.addEventListener("click", () => {
    showStatus(`Вход через ${button.dataset.provider} не подключён в учебной версии.`);
  });
}

document.querySelector("#forget").addEventListener("click", () => {
  clearSession();
  showSession(null);
  form.reset();
  showError(email, "");
  showError(password, "");
  showStatus("Сессия завершена.");
  email.focus();
});
