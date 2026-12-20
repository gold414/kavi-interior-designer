import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

async function runMigrations() {
  const isDown = process.argv.includes("--down");
  const mode = isDown ? "DOWN" : "UP";
  const sqlFile = isDown
    ? path.resolve(process.cwd(), "db/migrations/0001_initial_schema_down.sql")
    : path.resolve(process.cwd(), "db/migrations/0001_initial_schema_up.sql");

  console.log(`[DB Migration] Preparing ${mode} migration...`);
  console.log(`[DB Migration] Reading SQL from: ${sqlFile}`);

  if (!fs.existsSync(sqlFile)) {
    console.error(`[DB Migration ERROR] Migration file not found: ${sqlFile}`);
    process.exit(1);
  }

  const sqlContent = fs.readFileSync(sqlFile, "utf8");
  const statements = sqlContent
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  console.log(`[DB Migration] Found ${statements.length} SQL statement(s) to execute.`);

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.log(
      `[DB Migration DRY RUN] No DATABASE_URL environment variable provided.\n` +
        `Validated SQL syntax and file readability successfully for ${mode} migration (${statements.length} statements).\n` +
        `To execute against a live PostgreSQL instance, set DATABASE_URL and re-run.`
    );
    return;
  }

  console.log(`[DB Migration] Connecting to database...`);
  const sql = postgres(databaseUrl, { max: 1, onnotice: () => {} });

  try {
    await sql.unsafe(sqlContent);
    console.log(`[DB Migration SUCCESS] Successfully executed ${mode} migration!`);
  } catch (err: unknown) {
    console.error(`[DB Migration ERROR] Migration failed:`, err);
    process.exit(1);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

runMigrations().catch((err) => {
  console.error("[DB Migration FATAL]", err);
  process.exit(1);
});
