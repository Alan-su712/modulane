import { describe, expect, it } from "vitest";

import { authorizeAdminUser } from "./access";

const adminUserId = "11111111-1111-4111-8111-111111111111";

describe("Admin UUID 授权判定", () => {
  it("只允许与 ADMIN_USER_ID 完全一致的用户", () => {
    expect(authorizeAdminUser(adminUserId, { ADMIN_USER_ID: adminUserId })).toBe("authorized");
    expect(authorizeAdminUser("22222222-2222-4222-8222-222222222222", { ADMIN_USER_ID: adminUserId })).toBe("forbidden");
  });

  it("缺少或非法 ADMIN_USER_ID 时 fail closed", () => {
    expect(authorizeAdminUser(adminUserId, {})).toBe("missing_admin_config");
    expect(authorizeAdminUser(adminUserId, { ADMIN_USER_ID: "not-a-uuid" })).toBe("missing_admin_config");
  });

  it("缺少已验证用户时不授权", () => {
    expect(authorizeAdminUser(null, { ADMIN_USER_ID: adminUserId })).toBe("unauthenticated");
  });
});
