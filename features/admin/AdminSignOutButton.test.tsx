import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("../../lib/supabase/client", () => ({
  createBrowserSupabaseClient: () => ({ auth: { signOut: mocks.signOut } }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace }) }));

import { AdminSignOutButton } from "./AdminSignOutButton";

describe("Admin 退出按钮", () => {
  beforeEach(() => {
    mocks.replace.mockReset();
    mocks.signOut.mockReset();
  });

  it("退出成功后返回当前语言登录页", async () => {
    mocks.signOut.mockResolvedValue({ error: null });
    render(<AdminSignOutButton locale="en" />);

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/en/admin/login"));
  });

  it("退出失败时显示错误反馈", async () => {
    mocks.signOut.mockResolvedValue({ error: new Error("network") });
    render(<AdminSignOutButton locale="zh" />);

    fireEvent.click(screen.getByRole("button", { name: "退出" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("退出失败，请重试。");
  });
});
