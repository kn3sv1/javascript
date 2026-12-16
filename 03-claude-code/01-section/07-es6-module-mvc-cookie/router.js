import { routes } from "./routes.js";
import { serveStatic } from "./controllers/static.js";
import { showError } from "./controllers/error.js";
import { getLoggedInUser } from "./utils/auth.js";
import { HttpError } from "./utils/httpError.js";

function findRoute(method, pathname) {
  return routes.find((route) => {
    if (route.method !== method) return false;

    const routeParts = route.path.split("/");
    const pathParts = pathname.split("/");

    //console.log("routeParts:", routeParts, "pathParts:", pathParts);

    if (routeParts.length !== pathParts.length) {
      return false;
    }

    return routeParts.every(
      (part, i) => part.startsWith(":") || part === pathParts[i],
    );
  });
}

function findRouteSimple(method, pathname) {
  return routes.find((route) => {
    if (route.method !== method) return false;

    if (route.path === pathname) {
      return true;
    }
    return false;
  });
}

export async function handleRequest(req, res) {
  try {
    // we want to parse the URL to extract the path name.
    const url = new URL(req.url, `http://${req.headers.host}`);
    // 1. Try static files from /public first
    if (serveStatic(req, res, url.pathname)) return;

    // 2. Then dynamic routes
    const route = findRoute(req.method, url.pathname);
    // if we didn't find router from our config that matches URL in browser
    if (!route) {
      res.statusCode = 404;
      return res.end("Not Found");
    }

    // Logged-in user's name (null if not logged in)
    // Every controller can now use req.user
    req.user = getLoggedInUser(req);

    // 3. Routes with "protected: true" are only for logged-in users
    // Only for learning: anyone can create the login cookie in the browser,
    // real sites keep a random session id in it instead
    if (route.protected && !req.user) {
      throw new HttpError(401, "Please log in to see this page");
    }

    // here we are sure that it exists.
    // await: without it, errors from async controllers would not be caught
    await route.handler(req, res);
  } catch (error) {
    showError(error, req, res);
  }
}
