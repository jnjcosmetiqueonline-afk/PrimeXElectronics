import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { Client } = require("pg");

const client = new Client({
  connectionString:
    "postgresql://postgres:Jamshaid%40123@db.tntbttgjjutvxuoeyvqj.supabase.co:5432/postgres",
  ssl: { rejectUnauthorized: false },
});

await client.connect();

// Confirm email so user can login without email verification link
const { rowCount } = await client.query(`
  UPDATE auth.users
  SET
    email_confirmed_at = NOW(),
    confirmation_token = '',
    raw_app_meta_data = raw_app_meta_data || '{"email_confirmed": true}'::jsonb
  WHERE email = 'jamshaidhassan685@gmail.com'
    AND email_confirmed_at IS NULL
`);

if (rowCount > 0) {
  console.log("✓ Email confirmed — you can log in immediately");
} else {
  console.log("~ Email was already confirmed");
}

// Verify the profile was created by trigger
const { rows } = await client.query(
  `SELECT id, email, role FROM public.profiles WHERE email = 'jamshaidhassan685@gmail.com'`
);

if (rows.length > 0) {
  console.log("✓ Profile exists:", rows[0]);
} else {
  // Trigger might have missed it — insert manually
  const { rows: users } = await client.query(
    `SELECT id FROM auth.users WHERE email = 'jamshaidhassan685@gmail.com'`
  );
  if (users.length > 0) {
    await client.query(`
      INSERT INTO public.profiles (id, email, full_name, role)
      VALUES ($1, 'jamshaidhassan685@gmail.com', 'Jamshaid Hassan', 'admin')
      ON CONFLICT (id) DO UPDATE SET role = 'admin'
    `, [users[0].id]);
    console.log("✓ Profile created and admin granted");
  }
}

await client.end();
console.log("\nAll done! Go to http://localhost:3000/login and sign in.");
