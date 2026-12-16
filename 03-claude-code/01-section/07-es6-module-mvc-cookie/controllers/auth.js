import { loginView } from "../views/login.js";
import { setCookie, deleteCookie } from "../utils/cookie.js";
import { findAccount } from "../utils/auth.js";
import { readForm } from "../utils/form.js";
import { HttpError } from "../utils/httpError.js";
import { readJson, sendJson } from "../utils/json.js";

// GET /login - show the form
export function getLogin(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(loginView({ user: req.user }));
}

// POST /login - check login and password
export async function postLogin(req, res) {
  const { username, password } = await readForm(req);

  const account = findAccount(username, password);

  if (!account) {
    res.statusCode = 401;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(loginView({ error: "Wrong login or password" }));
  }

  // Remember the user and send them to the coffee page
  setCookie(res, "username", account.name);
  res.statusCode = 302;
  res.setHeader("Location", "/coffee");
  res.end();
}

// GET /logout - forget the user
export function getLogout(req, res) {
  deleteCookie(res, "username");
  res.statusCode = 302;
  res.setHeader("Location", "/login");
  res.end();
}

// ===== The same login and logout as an API (JSON) =====
// The server sets the login cookie, the browser adds it to every next request

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Log in with a cookie, like the login page does
 *
 * /api/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in
 *     description: The answer sets the login cookie, the browser remembers it
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *                 example: roma
 *               password:
 *                 type: string
 *                 format: password
 *                 example: your password
 *     responses:
 *       200:
 *         description: Logged in
 *         headers:
 *           Set-Cookie:
 *             description: The login cookie
 *             schema:
 *               type: string
 *               example: username=Roma; Path=/
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: logged in
 *                 user:
 *                   type: string
 *                   example: Roma
 *       400:
 *         description: The body is not a JSON object
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Wrong login or password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function loginApi(req, res) {
  const body = await readJson(req);
  if (!body) throw new HttpError(400, "Body must be a JSON object");

  const account = findAccount(body.username, body.password);
  if (!account) throw new HttpError(401, "Wrong login or password");

  setCookie(res, "username", account.name);
  sendJson(res, 200, { status: "logged in", user: account.name });
}

/**
 * @openapi
 * /api/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out
 *     responses:
 *       200:
 *         description: Logged out, the login cookie is deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: logged out
 */
export function logoutApi(req, res) {
  deleteCookie(res, "username");
  sendJson(res, 200, { status: "logged out" });
}
