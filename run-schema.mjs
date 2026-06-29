import { createRequire } from "module";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));

const { Client } = require("pg");

const sql = readFileSync(join(__dirname, "supabase-schema.sql"), "utf8");

const client = new Client({
  connectionString:
    "postgresql://postgres:Jamshaid%40123@db.tntbttgjjutvxuoeyvqj.supabase.co:5432/postgres",
  ssl: { rejectUnauthorized: false },
});

// Proper SQL splitter that respects dollar-quoted strings and single-quoted strings
function splitSql(sql) {
  const statements = [];
  let current = "";
  let i = 0;

  while (i < sql.length) {
    // Skip line comments
    if (sql[i] === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      current += "\n";
      i++;
      continue;
    }

    // Handle dollar-quoted strings ($$...$$  or $tag$...$tag$)
    if (sql[i] === "$") {
      let dollarEnd = sql.indexOf("$", i + 1);
      while (dollarEnd !== -1 && sql[dollarEnd - 1] === "\\") {
        dollarEnd = sql.indexOf("$", dollarEnd + 1);
      }
      if (dollarEnd !== -1) {
        const tag = sql.slice(i, dollarEnd + 1); // e.g. $$ or $func$
        const closeTag = sql.indexOf(tag, dollarEnd + 1);
        if (closeTag !== -1) {
          current += sql.slice(i, closeTag + tag.length);
          i = closeTag + tag.length;
          continue;
        }
      }
    }

    // Handle single-quoted strings
    if (sql[i] === "'") {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; }
        if (sql[j] === "'") { j++; break; }
        j++;
      }
      current += sql.slice(i, j);
      i = j;
      continue;
    }

    // Statement delimiter
    if (sql[i] === ";") {
      current = current.trim();
      if (current) statements.push(current);
      current = "";
      i++;
      continue;
    }

    current += sql[i];
    i++;
  }

  const last = current.trim();
  if (last) statements.push(last);

  return statements.filter((s) => s.length > 0 && !s.match(/^--/));
}

async function run() {
  console.log("Connecting to Supabase database...");
  await client.connect();
  console.log("✓ Connected!\n");

  const statements = splitSql(sql);
  console.log(`Found ${statements.length} SQL statements to execute.\n`);

  let ok = 0;
  let skipped = 0;
  const errors = [];

  for (let idx = 0; idx < statements.length; idx++) {
    const stmt = statements[idx];
    const preview = stmt.replace(/\s+/g, " ").slice(0, 70);

    try {
      await client.query(stmt);
      ok++;
      const label = stmt.match(/^(CREATE TABLE|CREATE INDEX|CREATE POLICY|CREATE TRIGGER|CREATE FUNCTION|INSERT|ALTER|CREATE EXTENSION|DROP TRIGGER)/i)?.[1] || "OK";
      console.log(`  ✓ [${idx + 1}] ${label}: ${preview.slice(label.length + 1, 60)}...`);
    } catch (err) {
      const msg = err.message;
      // Treat "already exists" and "does not exist" (for DROP) as benign
      const benign =
        msg.includes("already exists") ||
        (msg.includes("does not exist") && /^drop\s/i.test(stmt));

      if (benign) {
        skipped++;
        console.log(`  ~ [${idx + 1}] SKIP (already exists): ${preview.slice(0, 55)}...`);
      } else {
        errors.push({ idx: idx + 1, preview, error: msg });
        console.log(`  ✗ [${idx + 1}] ERROR: ${preview.slice(0, 55)}...`);
        console.log(`         → ${msg}\n`);
      }
    }
  }

  console.log("\n══════════════════════════════════════════");
  console.log(`  ✓ Success:  ${ok} statements`);
  console.log(`  ~ Skipped:  ${skipped} (already existed)`);
  console.log(`  ✗ Errors:   ${errors.length}`);
  console.log("══════════════════════════════════════════\n");

  if (errors.length === 0) {
    console.log("🎉 Schema deployed successfully!\n");
    console.log("Next steps:");
    console.log("  1. Make yourself admin by running in Supabase SQL Editor:");
    console.log(`     UPDATE profiles SET role = 'admin' WHERE email = 'jamshaidhassan685@gmail.com';`);
    console.log("  2. Start the dev server: npm run dev");
    console.log("  3. Register an account at http://localhost:3000/register");
    console.log("  4. Then run the admin SQL above in Supabase dashboard\n");
  } else {
    console.log("Some errors occurred. Check above for details.");
  }

  await client.end();
}

run().catch((err) => {
  console.error("Fatal connection error:", err.message);
  process.exit(1);
});
