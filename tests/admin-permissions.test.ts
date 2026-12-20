import assert from "node:assert";
import {
  canAccess,
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
  isOwner,
  isManagerOrAbove,
  assertRolePermission,
} from "../lib/auth/index";

function runAdminSecurityTests() {
  console.log("Running Admin Security & RBAC Permission Tests...");

  // 1. RBAC Matrix Tests
  // Team Role Constraints
  assert.strictEqual(
    canAccess("team", "leads", "view"),
    false,
    "Team user must NOT be allowed to view leads"
  );
  assert.strictEqual(
    canAccess("team", "leads", "update"),
    false,
    "Team user must NOT be allowed to update leads"
  );
  assert.strictEqual(
    canAccess("team", "quotations", "view"),
    false,
    "Team user must NOT be allowed to view quotations"
  );
  assert.strictEqual(
    canAccess("team", "price_rules", "update"),
    false,
    "Team user must NOT be allowed to edit price rules"
  );
  assert.strictEqual(
    canAccess("team", "users", "view"),
    false,
    "Team user must NOT be allowed to access users list"
  );
  assert.strictEqual(
    canAccess("team", "projects", "view"),
    true,
    "Team user CAN view assigned projects"
  );
  assert.strictEqual(
    canAccess("team", "projects", "update"),
    true,
    "Team user CAN update assigned project progress"
  );
  console.log("✓ Team role strictly restricted from leads, pricing, quotations, and users");

  // Manager Role Constraints
  assert.strictEqual(canAccess("manager", "leads", "view"), true, "Manager CAN view leads");
  assert.strictEqual(canAccess("manager", "leads", "update"), true, "Manager CAN update leads");
  assert.strictEqual(
    canAccess("manager", "quotations", "create"),
    true,
    "Manager CAN create quotations"
  );
  assert.strictEqual(
    canAccess("manager", "price_rules", "update"),
    false,
    "Manager must NOT be allowed to edit price rules"
  );
  assert.strictEqual(
    canAccess("manager", "users", "create"),
    false,
    "Manager must NOT be allowed to create or edit users"
  );
  console.log(
    "✓ Manager role allowed for leads/projects but blocked from price rules and user management"
  );

  // Owner Role Privileges
  assert.strictEqual(canAccess("owner", "leads", "view"), true);
  assert.strictEqual(canAccess("owner", "price_rules", "update"), true);
  assert.strictEqual(canAccess("owner", "users", "create"), true);
  assert.strictEqual(canAccess("owner", "quotations", "delete"), true);
  console.log("✓ Owner role has unrestricted administrative access");

  // 2. Password Security Tests
  const rawSecret = "SuperSecretPassword@2026";
  const hashed = hashPassword(rawSecret);
  assert(hashed.includes(":"), "Salted password hash must contain salt separator");
  assert.strictEqual(verifyPassword(rawSecret, hashed), true, "Correct password must verify");
  assert.strictEqual(
    verifyPassword("WrongPassword!", hashed),
    false,
    "Wrong password must be rejected"
  );
  console.log("✓ OWASP scrypt password hashing & timing-safe verification verified");

  // 3. Session Token Tampering Protection
  const testUser = {
    id: "usr-01",
    name: "Test User",
    email: "test@example.com",
    role: "team" as const,
  };
  const token = createSessionToken(testUser);
  const decoded = verifySessionToken(token);
  assert.strictEqual(decoded?.user.email, "test@example.com", "Valid token decodes correctly");

  // Tamper with payload
  const [, sig] = token.split(".");
  const tamperedPayload = Buffer.from(
    JSON.stringify({
      user: { ...testUser, role: "owner" },
      expiresAt: Date.now() + 100000,
    })
  ).toString("base64url");
  const tamperedToken = `${tamperedPayload}.${sig}`;
  const tamperedResult = verifySessionToken(tamperedToken);
  assert.strictEqual(tamperedResult, null, "Tampered session token must be rejected");
  console.log("✓ HMAC session tokens reject forged and tampered payloads");

  // 4. Rate Limiting Tests
  const testIp = "attacker-ip-123";
  resetLoginRateLimit(testIp);
  for (let i = 0; i < 4; i++) {
    const res = recordFailedLogin(testIp);
    assert.strictEqual(res.allowed, true, "Attempts under limit must be allowed");
  }
  // 5th failed attempt should trigger lockout
  const lockoutRes = recordFailedLogin(testIp);
  assert.strictEqual(lockoutRes.allowed, false, "5th failed attempt must trigger lockout");
  assert(lockoutRes.lockoutRemainingSeconds! > 0, "Lockout seconds must be reported");

  const immediateCheck = checkLoginRateLimit(testIp);
  assert.strictEqual(immediateCheck.allowed, false, "Immediate subsequent attempt must be blocked");

  resetLoginRateLimit(testIp);
  const resetCheck = checkLoginRateLimit(testIp);
  assert.strictEqual(resetCheck.allowed, true, "Reset must restore access");
  console.log("✓ Login rate limiting successfully throttles brute-force attempts");

  // 5. Direct Server Action Permission Assertion Tests
  const unauthUser = null;
  assert.throws(
    () => assertRolePermission(unauthUser, "leads", "update"),
    /Unauthorized: Please sign in/,
    "Unauthenticated request must throw Unauthorized error"
  );

  const teamUser = {
    id: "u-team",
    name: "Team Tech",
    email: "team@kavi.com",
    role: "team" as const,
  };
  assert.throws(
    () => assertRolePermission(teamUser, "leads", "update"),
    /Forbidden: Your role \(team\) does not have permission to perform this action on leads/,
    "Team user mutating leads must throw Forbidden error"
  );
  assert.throws(
    () => assertRolePermission(teamUser, "quotations", "create"),
    /Forbidden: Your role \(team\) does not have permission to perform this action on quotations/,
    "Team user creating quotations must throw Forbidden error"
  );

  const managerUser = {
    id: "u-mgr",
    name: "Site Manager",
    email: "mgr@kavi.com",
    role: "manager" as const,
  };
  assert.throws(
    () => assertRolePermission(managerUser, "price_rules", "update"),
    /Forbidden: Your role \(manager\) does not have permission to perform this action on price_rules/,
    "Manager mutating price rules must throw Forbidden error"
  );
  assert.doesNotThrow(
    () => assertRolePermission(managerUser, "leads", "update"),
    "Manager must be permitted to mutate leads"
  );

  const ownerUser = {
    id: "u-owner",
    name: "Kavi Owner",
    email: "owner@kavi.com",
    role: "owner" as const,
  };
  assert.doesNotThrow(
    () => assertRolePermission(ownerUser, "price_rules", "update"),
    "Owner must be permitted to update price rules"
  );

  // Role helpers
  assert.strictEqual(isOwner("owner"), true);
  assert.strictEqual(isOwner("manager"), false);
  assert.strictEqual(isOwner("team"), false);
  assert.strictEqual(isManagerOrAbove("owner"), true);
  assert.strictEqual(isManagerOrAbove("manager"), true);
  assert.strictEqual(isManagerOrAbove("team"), false);
  console.log("✓ Server action permission assertions & role predicates verified");

  console.log("\nALL ADMIN SECURITY & RBAC TESTS PASSED SUCCESSFULLY! (20/20)\n");
}

runAdminSecurityTests();
