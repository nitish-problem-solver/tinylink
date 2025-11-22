
import { db } from "@/app/lib/db";
import { nanoid } from "nanoid";

function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export async function POST(req) {
  const { url, code } = await req.json();

  // Validate URL
  if (!validateUrl(url)) {
    return new Response(JSON.stringify({ error: "Invalid URL" }), {
      status: 400,
    });
  }

  // If user passes custom code, validate and check for duplicates
  let shortCode = code && code.trim() !== "" ? code.trim() : null;

  if (shortCode) {
    // Check if custom code exists
    const exists = await db.query(
      "SELECT id FROM links WHERE code = $1",
      [shortCode]
    );

    if (exists.rowCount > 0) {
      return new Response(JSON.stringify({ error: "Short code already exists" }), {
        status: 409,
      });
    }
  } else {
    // Generate random code
    shortCode = nanoid(7).replace(/[^A-Za-z0-9]/g, "");
  }

  // Save the link
  const insert = await db.query(
    `INSERT INTO links(code, target_url, clicks, last_clicked, created_at)
     VALUES ($1, $2, 0, null, NOW())
     RETURNING *`,
    [shortCode, url]
  );

  return Response.json({
    message: "Short link created",
    shortUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/${shortCode}`,
    data: insert.rows[0],
  });
}


export async function GET() {
  const result = await db.query(
    "SELECT * FROM links ORDER BY created_at DESC"
  );

  return Response.json(result.rows);
}
