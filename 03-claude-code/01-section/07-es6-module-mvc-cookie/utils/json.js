// Send any data as a JSON response
export function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

// Read the JSON object sent in the request body (POST, PUT, PATCH)
// Returns null if the body is not a valid JSON object
export async function readJson(req) {
  // The body arrives in pieces (chunks), so we collect them
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  try {
    const data = JSON.parse(Buffer.concat(chunks).toString());

    // "5", "null" and "[]" are valid JSON too, but we only want objects
    const isObject =
      typeof data === "object" && data !== null && !Array.isArray(data);
    return isObject ? data : null;
  } catch {
    return null;
  }
}
