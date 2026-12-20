import postgres from "postgres";
let client: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!process.env.DATABASE_URL)
    throw new Error(
      "Storage is not configured yet. You can still calculate locally.",
    );
  return (client ??= postgres(process.env.DATABASE_URL, {
    max: 1,
    prepare: false,
    ssl: "require",
    connect_timeout: 10,
  }));
}
export async function loadReport(id: string) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    return null;
  const rows = await db()`select report from reports where id=${id}`;
  return rows[0]?.report ?? null;
}
