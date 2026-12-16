import { adminView } from "../views/admin.js";

// GET /admin - only for logged-in users
// There is no login check here: the router does it,
// because the route has "protected: true" in routes.js
export function getAdmin(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(adminView(req.user));
}
