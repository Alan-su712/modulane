import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  replace: vi.fn(),
  signInWithPassword: vi.fn(),
}));

vi.mock("../../lib/supabase/client", () => ({
  createBrowserSupabaseClient: () => ({ auth: { signInWithPassword: mocks.signInWithPassword } }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh, replace: mocks.replace }) }));

import { AdminLoginForm } from "./AdminLoginForm";

describe("Admin 登录表单", () => {
  beforeEach(() => {
    mocks.refresh.mockReset();
    mocks.replace.mockReset();
    mocks.signInWithPassword.mockReset();
  });

  it("显示英文登录字段并反馈无效凭据", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: new Error("invalid credentials") });
    render(<AdminLoginForm locale="en" />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "admin@example.test" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("成功后跳转当前语言的 Demo Admin", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    render(<AdminLoginForm locale="zh" />);

    fireEvent.change(screen.getByLabelText("邮箱"), { target: { value: "admin@example.test" } });
    fireEvent.change(screen.getByLabelText("密码"), { target: { value: "correct-password" } });
    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/zh/demo-admin"));
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("支持切换密码可见性而不改变登录字段", () => {
    render(<AdminLoginForm locale="en" />);

    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
  });
});
