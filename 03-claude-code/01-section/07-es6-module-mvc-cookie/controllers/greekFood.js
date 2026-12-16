import {
  getAll,
  getById,
  getByCategory,
} from "../repositories/greekFoodRepository.js";
import { greekFoodView } from "../views/greekFood.js";
import { foodDetailView } from "../views/greekFoodDetail.js";
import {
  getFoodWithSpecialOffer,
  getFoodOnlyWithSpecialOffer,
  getFoodWithOverTenPercent
} from "../services/greekFoodSpecialOffer.js";

export async function getGreekFood(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const category = url.searchParams.get("category");
  // 2. Get food: filtered or all
  let food;
  if (category) {
    food = await getByCategory(category);
  } else {
    food = await getAll();
  }

  const specialOffer = url.searchParams.get("special_offer");
  if (specialOffer) {
    // if in URL we passed: special_offer
    food = getFoodOnlyWithSpecialOffer(food);
  } else {
    // by default
    food = getFoodWithSpecialOffer(food);
  }

  food = getFoodWithOverTenPercent(food);

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(greekFoodView(food, req.user));
}

export async function getFoodDetail(req, res) {
  // http://localhost:3000/coffee/1
  const url = new URL(req.url, `http://${req.headers.host}`);
  const routeParts = url.pathname.split("/");
  const id = Number(routeParts[2]);
  //console.log(routeParts, id);
  const food = await getById(id);

  if (!food) {
    res.statusCode = 404;
    // homework make your own not found template.
    return res.end("Food not found");
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(foodDetailView(food, req.user));
}

/**
 * @openapi
 * components:
 *   schemas:
 *     GreekFood:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Moussaka
 *         greek_name:
 *           type: string
 *           example: Μουσακάς
 *         is_vegetarian:
 *           type: boolean
 *         weight_g:
 *           type: number
 *           example: 400
 *         slug:
 *           type: string
 *           example: moussaka
 *         photo:
 *           type: string
 *           example: /images/greek_food/moussaka.jpg
 *         description:
 *           type: string
 *         category:
 *           type: string
 *           example: main
 *         price:
 *           type: number
 *           example: 13.5
 *         discount_percent:
 *           type: number
 *           example: 10
 *         is_popular:
 *           type: boolean
 *         is_available:
 *           type: boolean
 *         calories:
 *           type: number
 *           example: 650
 *         rating:
 *           type: number
 *           example: 4.8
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
 * /api/main-dishes:
 *   get:
 *     tags: [Greek food]
 *     summary: Get all dishes of the "main" category
 *     responses:
 *       200:
 *         description: List of main dishes (can be empty)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/GreekFood'
 */
export async function getMainDishesApi(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const mainDishes = await getByCategory("main");

  if (!mainDishes) {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: "No food found by this category." }));
  }

  res.statusCode = 200;
  res.end(JSON.stringify(mainDishes));
}
