/**
 * schooldairies API Health Test Suite
 * Run: npm run test:api
 */
import dotenv from "dotenv";
dotenv.config();

const BASE = `http://localhost:${process.env.PORT || 8080}/api`;

interface TestResult {
  name: string;
  method: string;
  path: string;
  status: number;
  pass: boolean;
  note?: string;
}

const results: TestResult[] = [];

async function request(
  method: string,
  path: string,
  options: { body?: object; token?: string; headers?: Record<string, string> } = {}
): Promise<{ status: number; body: string }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const body = await res.text();
  return { status: res.status, body };
}

function record(
  name: string,
  method: string,
  path: string,
  status: number,
  expectedStatuses: number[],
  note?: string
) {
  results.push({
    name,
    method,
    path,
    status,
    pass: expectedStatuses.includes(status),
    note,
  });
}

async function run() {
  console.log("\n🦅 schooldairies API Health Test Suite\n" + "=".repeat(50));

  const email = process.env.SUPER_ADMIN_EMAIL || "deepak.jha@yopmail.com";
  const password = process.env.SUPER_ADMIN_PASSWORD || "9876543210";

  // Health
  let r = await request("GET", "/health-check");
  record("Health Check", "GET", "/health-check", r.status, [200]);

  // Auth
  r = await request("POST", "/auth/login", {
    body: { email, password },
  });
  record("Login", "POST", "/auth/login", r.status, [200, 401, 404]);
  let token = "";
  try {
    token = JSON.parse(r.body).token || "";
  } catch {
    /* empty */
  }

  r = await request("POST", "/auth/register", {
    body: {
      name: "schooldairies Test User",
      email: `test.${Date.now()}@schooldairies.com`,
      password: "TestPass@1234",
    },
  });
  record("Register", "POST", "/auth/register", r.status, [201, 409]);

  if (token) {
    const protectedGets = [
      "/colleges",
      "/courses",
      "/subjects",
      "/classes",
      "/enrollments",
      "/timetables",
      "/attendance",
      "/notices",
      "/college-admins",
      "/students",
      "/faculty",
    ];

    for (const path of protectedGets) {
      r = await request("GET", path, { token });
      record(`GET ${path}`, "GET", path, r.status, [200, 403]);
    }

    r = await request("GET", "/onboarding/onboarding", { token });
    record("GET onboarding list", "GET", "/onboarding/onboarding", r.status, [200, 404]);

    r = await request("GET", "/exam-types", {
      token,
      headers: { "x-college-id": "000000000000000000000000" },
    });
    record("GET exam-types", "GET", "/exam-types", r.status, [200, 400]);
  } else {
    record("Protected routes", "—", "—", 0, [], "Skipped — no token (login failed)");
  }

  // Swagger
  try {
    const sw = await fetch(`${BASE}/docs/`);
    record("Swagger UI", "GET", "/docs", sw.status, [200, 301, 302]);
  } catch {
    record("Swagger UI", "GET", "/docs", 0, [], "Server not reachable");
  }

  const passed = results.filter((t) => t.pass).length;
  const failed = results.filter((t) => !t.pass).length;

  console.log("\nResults:\n");
  for (const t of results) {
    const icon = t.pass ? "✅" : "❌";
    console.log(`${icon} ${t.method.padEnd(6)} ${t.path.padEnd(35)} HTTP ${t.status}${t.note ? ` — ${t.note}` : ""}`);
  }

  console.log("\n" + "=".repeat(50));
  console.log(`PASSED: ${passed}  FAILED: ${failed}  TOTAL: ${results.length}`);
  console.log("=".repeat(50) + "\n");

  if (failed > 0) process.exitCode = 1;
}

run().catch((err) => {
  console.error("[schooldairies] Test suite error:", err.message);
  process.exitCode = 1;
});
