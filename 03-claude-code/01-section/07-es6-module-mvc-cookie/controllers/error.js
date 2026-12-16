import { errorView } from "../views/error.js";
import { HttpError } from "../utils/httpError.js";
import { sendJson } from "../utils/json.js";

// Show the error page, or send JSON for the API. The router calls this for every error it catches
export function showError(error, req, res) {
  let statusCode = 500;
  let message = "Something went wrong";

  if (error instanceof HttpError) {
    // We threw it ourselves, so the message is written for the visitor
    statusCode = error.statusCode;
    message = error.message;
  } else {
    // A bug in our code: details go to the console, not to the visitor
    console.error(error);
  }

  // Part of the answer was already sent, so it's too late for an error page
  if (res.headersSent) return res.destroy();

  // API clients expect JSON, not an HTML page
  if (req.url.startsWith("/api/")) {
    return sendJson(res, statusCode, { error: message });
  }

  res.statusCode = statusCode;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(errorView({ statusCode, message, user: req.user }));
}
