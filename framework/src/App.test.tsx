import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { App } from "./App";
import { saveSession, SESSION_KEY } from "./auth";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);

function fillForm(password: string) {
  fireEvent.change(screen.getByLabelText("Электронная почта"), {
    target: { value: "demo@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Пароль"), { target: { value: password } });
}

const submit = () => fireEvent.click(screen.getByRole("button", { name: /^Войти$/ }));

describe("login form", () => {
  it("renders inputs and social buttons", () => {
    render(<App />);
    expect(screen.getByLabelText("Пароль").getAttribute("type")).toBe("password");
    expect(screen.getByRole("button", { name: "Войти через Google" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Войти через VK" })).toBeTruthy();
  });
  it("shows validation errors and focuses the email", () => {
    render(<App />);
    submit();
    expect(screen.getByText("Введите корректную почту.")).toBeTruthy();
    expect(screen.getByText("Пароль должен содержать не менее 8 символов.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Электронная почта"));
  });
  it("rejects incorrect credentials", () => {
    render(<App />);
    fillForm("Wrong123");
    submit();
    expect(screen.getByRole("status").textContent).toBe("Неверная почта или пароль.");
  });
  it("logs in, saves the session, and clears the password", () => {
    render(<App />);
    fillForm("Demo1234");
    fireEvent.click(screen.getByLabelText("Сохранять сессию"));
    submit();
    expect(screen.getByRole("status").textContent).toBe("Вы успешно вошли!");
    expect(screen.getByText("Последний вход")).toBeTruthy();
    expect((screen.getByLabelText("Пароль") as HTMLInputElement).value).toBe("");
    expect(localStorage.getItem(SESSION_KEY)).not.toContain("Demo1234");
  });
  it("restores and ends a stored session", () => {
    saveSession("demo@example.com", true);
    render(<App />);
    expect((screen.getByLabelText("Электронная почта") as HTMLInputElement).value).toBe(
      "demo@example.com",
    );
    fireEvent.click(screen.getByRole("button", { name: "Завершить сессию" }));
    expect(screen.queryByText("Последний вход")).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });
  it("explains that social login is a mock", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Войти через Google" }));
    expect(screen.getByRole("status").textContent).toContain("не подключён");
  });
});
