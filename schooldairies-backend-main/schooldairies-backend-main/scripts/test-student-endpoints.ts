import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE = `http://localhost:${PORT}/api`;

async function test() {
  try {
    // 1. Login
    const loginRes = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "rahul.sharma@yopmail.com",
        password: "schooldairies@2026",
      }),
    });

    if (!loginRes.ok) {
      console.error("Login failed:", await loginRes.text());
      return;
    }

    const { token } = await loginRes.json() as any;
    console.log("Logged in successfully. Token:", token ? "Found" : "Missing");

    // 2. Fetch /attendance/me/all
    const allRes = await fetch(`${BASE}/attendance/me/all`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });
    console.log("\n--- GET /attendance/me/all ---");
    console.log("Status:", allRes.status);
    console.log(JSON.stringify(await allRes.json(), null, 2));

    // 3. Fetch /attendance/me/summary
    const summaryRes = await fetch(`${BASE}/attendance/me/summary`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });
    console.log("\n--- GET /attendance/me/summary ---");
    console.log("Status:", summaryRes.status);
    console.log(JSON.stringify(await summaryRes.json(), null, 2));

    // 4. Send test push notification
    const pushRes = await fetch(`${BASE}/notifications/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: "Test Alert",
        body: "This is a test notification with sound",
      }),
    });
    console.log("\n--- POST /notifications/send ---");
    console.log("Status:", pushRes.status);
    console.log(JSON.stringify(await pushRes.json(), null, 2));

  } catch (err: any) {
    console.error(err);
  }
}

test();
