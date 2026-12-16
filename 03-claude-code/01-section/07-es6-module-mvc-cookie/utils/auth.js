import { accounts } from "../data/accounts.js";
import { getCookie } from "./cookie.js";

// Find the account where both login and password match
// (undefined if there is no such account)
export function findAccount(username, password) {
  return accounts.find(
    (item) => item.username === username && item.password === password,
  );
}

// Name of the logged-in user (null if not logged in). Two ways to log in:
// 1. "Authorization" header: the Authorize button in Swagger, Postman
// 2. "username" cookie: the login page
export function getLoggedInUser(req) {
  const header = req.headers.authorization;

  // If there is a header, only the header counts:
  // a wrong password must not be hidden by an old cookie
  if (header) return getUserFromHeader(header);

  return getCookie(req, "username");
}

// HTTP Basic: "Basic cm9tYToxMjM0", where the second part is
// "username:password" in base64. This is not encryption, anyone can decode it,
// so real sites use Basic only with https
function getUserFromHeader(header) {
  const [type, encoded = ""] = header.split(" ");
  if (type.toLowerCase() !== "basic") return null;

  const text = Buffer.from(encoded, "base64").toString();

  // Split only at the first ":", because a password can contain ":" too
  const [username, ...rest] = text.split(":");
  const account = findAccount(username, rest.join(":"));
  return account ? account.name : null;
}
