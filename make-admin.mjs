import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { Client } = require("pg");

const client = new Client({
  connectionString:
    "postgresql://postgres:Jamshaid%40123@db.tntbttgjjutvxuoeyvqj.supabase.co:5432/postgres",
  ssl: { rejectUnauthorized: false },
});

await client.connect();

// This only works AFTER you've registered at /register
// so we'll try it but it's OK if the profile doesn't exist yet
const { rowCount } = await client.query(
  `UPDATE profiles SET role = 'admin' WHERE email = 'jamshaidhassan685@gmail.com'`
);

if (rowCount > 0) {
  console.log("✓ jamshaidhassan685@gmail.com is now an admin!");
} else {
  console.log("ℹ️  Profile not found yet — register first at http://localhost:3000/register");
  console.log("   Then run: node make-admin.mjs");
}

await client.end();
