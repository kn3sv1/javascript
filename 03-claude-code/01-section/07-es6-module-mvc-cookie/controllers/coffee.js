import {
  getAll,
  getById,
  getByCategory,
} from "../repositories/coffeeRepository.js";
import { coffeeView } from "../views/coffee.js";
import { coffeeDetailView } from "../views/coffeeDetail.js";
import {
  getCoffeeWithSpecialOffer,
  getCoffeeOnlyWithSpecialOffer,
  getCoffeeWithOverTenPercent,
} from "../services/coffeeSpecialOffer.js";
import { setCookie, getCookie } from "../utils/cookie.js";

export async function getCoffee(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const category = url.searchParams.get("category");
  // 2. Get coffees: filtered or all
  let coffee;
  if (category) {
    coffee = await getByCategory(category);
  } else {
    coffee = await getAll();
  }

  // we create new array with special
  // we can comment this out and disable discount and nothing will break
  // on the website becaus in view we check if property exists.
  //coffee = getCoffeeWithSpecialOffer(coffee);

  const specialOffer = url.searchParams.get("special_offer");
  if (specialOffer) {
    // if in URL we passed: special_offer
    coffee = getCoffeeOnlyWithSpecialOffer(coffee);
  } else {
    // by default
    coffee = getCoffeeWithSpecialOffer(coffee);
  }

  coffee = getCoffeeWithOverTenPercent(coffee);

  // Visit counter: cookie is a string ("3") or null on the first visit
  const visits = Number(getCookie(req, "coffee_visits") || 0) + 1;

  // Time of the previous visit (null on the first visit)
  const lastVisit = getCookie(req, "coffee_last_visit");

  const cookieValue = getCookie(req, "last_coffee");
  let lastCoffee = null;

  if (cookieValue) {
    lastCoffee = await getById(Number(cookieValue));
  }

  // Save the new values for next time
  setCookie(res, "coffee_visits", visits);
  setCookie(res, "coffee_last_visit", new Date().toLocaleString());

  // const coffee = await getAll();

  //   res.statusCode = 200;
  //   res.setHeader("Content-Type", "application/json; charset=utf-8");
  //   // always convert to string
  //   res.end(JSON.stringify(coffee));

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(coffeeView(coffee, visits, lastVisit, req.user, lastCoffee));
}

export async function getCoffeeDetail(req, res) {
  // http://localhost:3000/coffee/1
  const url = new URL(req.url, `http://${req.headers.host}`);
  const routeParts = url.pathname.split("/");
  const id = Number(routeParts[2]);
  //console.log(routeParts, id);
  const coffee = await getById(id);

  if (!coffee) {
    res.statusCode = 404;
    // homework make your own not found template.
    return res.end("Coffee not found");
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  setCookie(res, "last_coffee", coffee.id);
  res.end(coffeeDetailView(coffee, req.user));
}

// GET /api/last-coffee - returns the last viewed coffee as JSON
// http://localhost:3000/api/last-coffee
/**
 * @openapi
 * components:
 *   schemas:
 *     Coffee:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Espresso
 *         size_ml:
 *           type: number
 *           example: 30
 *         caffeine_mg:
 *           type: number
 *           example: 63
 *         slug:
 *           type: string
 *           example: espresso
 *         photo:
 *           type: string
 *           example: /images/coffee/espresso.jpg
 *         description:
 *           type: string
 *         category:
 *           type: string
 *           example: espresso
 *         price:
 *           type: number
 *           example: 2.5
 *         discount_percent:
 *           type: number
 *           example: 0
 *         is_popular:
 *           type: boolean
 *         is_available:
 *           type: boolean
 *         calories:
 *           type: number
 *           example: 3
 *         rating:
 *           type: number
 *           example: 4.7
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         photo_credit:
 *           type: object
 *           properties:
 *             author:
 *               type: string
 *             license:
 *               type: string
 *             source:
 *               type: string
 *
 * /api/last-coffee:
 *   get:
 *     tags: [Coffee]
 *     summary: Get the last coffee you looked at
 *     description: |
 *       The id comes from the `last_coffee` cookie, which the browser sends by itself.
 *       To get 200, first open any coffee page, for example GET /coffee/{id}
 *     responses:
 *       200:
 *         description: The last viewed coffee
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Coffee'
 *       404:
 *         description: No coffee viewed yet, or it doesn't exist
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function getLastCoffeeApi(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const cookieValue = getCookie(req, "last_coffee");
  const coffee = cookieValue ? await getById(Number(cookieValue)) : null;

  if (!coffee) {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: "No last viewed coffee" }));
  }

  res.statusCode = 200;
  res.end(JSON.stringify(coffee));
}
