import { db } from "@/app/lib/db";


export async function GET(req, { params }) {
  const code = params.code;

  const result = await db.query(
    "SELECT target_url FROM links WHERE code = $1",
    [code]
  );

  if (result.rowCount === 0) {
    return new Response("Short link not found", { status: 404 });
  }

  const url = result.rows[0].target_url;

  // Track click
  await db.query(
    `UPDATE links 
     SET clicks = clicks + 1, last_clicked = NOW()
     WHERE code = $1`,
    [code]
  );

  return Response.redirect(url, 302);
}
