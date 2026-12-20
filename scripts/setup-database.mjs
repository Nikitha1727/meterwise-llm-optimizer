// Run from the repository root after saving DATABASE_URL in .env.local.
// The explicit project reference prevents accidental setup of a different database.
import fs from "node:fs";
import postgres from "postgres";

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const projectRef = process.argv[2];
if (!projectRef || !/^[a-z0-9]{20}$/.test(projectRef)) {
  console.error(
    "Pass your Supabase project reference: npm run db:setup -- PROJECT_REF",
  );
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is empty. Add the private Postgres connection string to .env.local first.",
  );
  process.exit(1);
}
let address;
try {
  address = new URL(process.env.DATABASE_URL);
} catch {
  console.error("DATABASE_URL must be a valid Postgres connection string.");
  process.exit(1);
}
const matchesProject =
  address.hostname === `db.${projectRef}.supabase.co` ||
  (address.hostname.endsWith(".pooler.supabase.com") &&
    decodeURIComponent(address.username) === `postgres.${projectRef}`);
if (
  !["postgres:", "postgresql:"].includes(address.protocol) ||
  !matchesProject
) {
  console.error(
    "The connection string does not match the specified Supabase project. No SQL was run.",
  );
  process.exit(1);
}
if (
  !address.password ||
  decodeURIComponent(address.password).includes("[YOUR-PASSWORD]")
) {
  console.error(
    "Replace the password placeholder privately in .env.local. No SQL was run.",
  );
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, {
  max: 1,
  prepare: false,
  connect_timeout: 10,
});
try {
  const schema = fs.readFileSync("db/schema.sql", "utf8");
  await sql.begin(async (transaction) => {
    await transaction.unsafe(schema);
    const rows = await transaction.unsafe(
      "select tablename, rowsecurity from pg_tables where schemaname='public' and tablename in ('reports','leads','rate_limits','llm_reservations') order by tablename",
    );
    if (rows.length !== 4 || rows.some((row) => !row.rowsecurity)) {
      throw new Error("Schema verification failed");
    }
    console.log("Verified four tables with row-level security enabled:");
    for (const row of rows) console.log(`- ${row.tablename}`);
  });
  console.log("Database schema committed. No customer data was inserted.");
} catch {
  // Do not print driver errors: they can contain connection details.
  console.error(
    "Database setup failed and was rolled back. Check the private connection string, TLS settings and database permissions.",
  );
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
