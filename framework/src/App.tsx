import { useState, useRef } from "react";
import type { FormEvent, Ref } from "react";
import { validate, matchesCredentials, readSession, saveSession, clearSession } from "./auth";
import type { Session, ValidationErrors } from "./auth";

type Notice = { message: string; kind: "info" | "error" | "success" };
type FieldProps = {
  id: "email" | "password";
  label: string;
  value: string;
  error: string;
  onChange: (value: string) => void;
  inputRef: Ref<HTMLInputElement>;
};

function Field({ id, label, value, error, onChange, inputRef }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={id}
        ref={inputRef}
        value={value}
        placeholder={id === "email" ? "name@example.com" : "Не менее 8 символов"}
        autoComplete={id === "email" ? "username" : "current-password"}
        required
        minLength={id === "password" ? 8 : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-error`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="error" id={`${id}-error`}>
        {error}
      </p>
    </div>
  );
}

function SocialButtons({ onSelect }: { onSelect: (provider: string) => void }) {
  return (
    <div className="social-buttons" aria-label="Другие способы входа">
      {["Google", "VK"].map((provider) => (
        <button
          key={provider}
          type="button"
          className="social"
          data-provider={provider}
          onClick={() => onSelect(provider)}
        >
          Войти через {provider}
        </button>
      ))}
    </div>
  );
}

function SavedSession({ session, onForget }: { session: Session | null; onForget: () => void }) {
  if (!session) return null;
  return (
    <section id="saved-session" className="session" aria-label="Данные последнего входа">
      <p className="session-title">Последний вход</p>
      <p>
        Почта: <span id="saved-email">{session.email}</span>
      </p>
      <p>Пароль: •••••••• (скрыт)</p>
      <p id="session-mode">
        {session.remember ? "Режим: сохранять сессию" : "Режим: текущая вкладка"}
      </p>
      <button id="forget" type="button" className="secondary" onClick={onForget}>
        Завершить сессию
      </button>
    </section>
  );
}

export function App() {
  const [session, setSession] = useState<Session | null>(readSession);
  const [email, setEmail] = useState(session?.email ?? "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(session?.remember ?? false);
  const [errors, setErrors] = useState<ValidationErrors>({ email: "", password: "" });
  const [notice, setNotice] = useState<Notice>({ message: "", kind: "info" });
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function showStatus(message: string, kind: Notice["kind"] = "info") {
    setNotice({ message, kind });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      showStatus("Проверьте выделенные поля.", "error");
      (nextErrors.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    if (!matchesCredentials(email, password)) {
      showStatus("Неверная почта или пароль.", "error");
      return;
    }
    const saved = saveSession(email, remember);
    setSession(saved.session);
    setPassword("");
    showStatus(
      saved.stored ? "Вы успешно вошли!" : "Вы вошли, но браузер не сохранил сессию.",
      "success",
    );
  }

  function forget() {
    clearSession();
    setSession(null);
    setEmail("");
    setPassword("");
    setRemember(false);
    setErrors({ email: "", password: "" });
    showStatus("Сессия завершена.");
    emailRef.current?.focus();
  }

  const changeEmail = (value: string) => {
    setEmail(value);
    setErrors((previous) => ({ ...previous, email: "" }));
    showStatus("");
  };
  const changePassword = (value: string) => {
    setPassword(value);
    setErrors((previous) => ({ ...previous, password: "" }));
    showStatus("");
  };

  return (
    <>
      <header className="header">
        <span className="brand">
          Portal<span className="brand-dot">.</span>
        </span>
        <span className="header-note">Личный кабинет</span>
      </header>
      <main className="main">
        <section className="card" aria-labelledby="title">
          <p className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</p>
          <h1 id="title">Вход в аккаунт</h1>
          <p className="subtitle">Введите данные, чтобы продолжить.</p>
          <SocialButtons
            onSelect={(provider) =>
              showStatus(`Вход через ${provider} не подключён в учебной версии.`)
            }
          />
          <div className="separator">
            <span>или через почту</span>
          </div>
          <form id="login-form" noValidate onSubmit={handleSubmit}>
            <Field
              id="email"
              label="Электронная почта"
              value={email}
              error={errors.email}
              onChange={changeEmail}
              inputRef={emailRef}
            />
            <Field
              id="password"
              label="Пароль"
              value={password}
              error={errors.password}
              onChange={changePassword}
              inputRef={passwordRef}
            />
            <label className="remember">
              <input
                id="remember"
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />{" "}
              Сохранять сессию
            </label>
            <button className="primary" type="submit">
              Войти
            </button>
          </form>
          <p
            id="status"
            className="status"
            role="status"
            aria-live="polite"
            data-kind={notice.kind}
          >
            {notice.message}
          </p>
          <SavedSession session={session} onForget={forget} />
          <aside className="demo" aria-label="Тестовые данные">
            <strong>Демо-аккаунт</strong>
            <span>demo@example.com / Demo1234</span>
          </aside>
        </section>
      </main>
      <footer className="footer">Portal · Учебный проект по веб-разработке</footer>
    </>
  );
}
