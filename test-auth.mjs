const URL = "https://tntbttgjjutvxuoeyvqj.supabase.co";
const PUB_KEY = "sb_publishable_KN3eP1HS-Czb-V3fnJrYnA_ccjw3ra8";

const res = await fetch(`${URL}/auth/v1/signup`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "apikey": PUB_KEY,
    "Authorization": `Bearer ${PUB_KEY}`,
  },
  body: JSON.stringify({
    email: "jamshaidhassan685@gmail.com",
    password: "TestPassword123!",
    data: { full_name: "Jamshaid Hassan" },
  }),
});

const body = await res.json();
console.log("Status:", res.status);
console.log("Body:", JSON.stringify(body, null, 2));

if (res.status === 200 && body.id) {
  console.log("\n✓ Signup works! User ID:", body.id);
  console.log("  Email confirmation required:", !body.confirmed_at);
} else {
  console.log("\n✗ Signup failed:", body.msg || body.error || JSON.stringify(body));
}
process.exit(0);
