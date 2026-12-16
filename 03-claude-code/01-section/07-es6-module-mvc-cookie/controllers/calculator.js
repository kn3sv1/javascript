import { sendJson } from "../utils/json.js";
import { calculatorView } from "../views/calculator.js";

// GET /calculator - the page (its script calls the API below)
export function getCalculatorPage(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(calculatorView(req.user));
}

// Every operation is a small function: name in the URL -> what to calculate
const operations = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => a / b,
};

// Text from the URL -> number. Returns null if it is missing or not a number
function parseNumber(text) {
  // Number("") is 0, so an empty value must be checked separately
  if (text === null || text.trim() === "") return null;

  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

/**
 * @openapi
 * /api/calculator/{operation}:
 *   get:
 *     tags: [Calculator]
 *     summary: Calculate the result of a basic operation on two numbers
 *     parameters:
 *       - name: operation
 *         in: path
 *         required: true
 *         description: What to do with the numbers
 *         schema:
 *           type: string
 *           enum: [add, subtract, multiply, divide]
 *       - name: a
 *         in: query
 *         required: true
 *         description: First number
 *         schema:
 *           type: number
 *         example: 10
 *       - name: b
 *         in: query
 *         required: true
 *         description: Second number (cannot be 0 when dividing)
 *         schema:
 *           type: number
 *         example: 5
 *     responses:
 *       200:
 *         description: The result of the calculation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 operation:
 *                   type: string
 *                   example: add
 *                 a:
 *                   type: number
 *                   example: 10
 *                 b:
 *                   type: number
 *                   example: 5
 *                 result:
 *                   type: number
 *                   example: 15
 *       400:
 *         description: A number is missing or invalid, division by zero, or the result is too large
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Unknown operation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// http://localhost:3000/api/calculator/add?a=10&b=5
export function calculate(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const operation = url.pathname.split("/")[3];
  // this is how I debug code and see what happens on server.
  console.log("SERVER CALCULATE FUNCTION:", operations, operation, Object.hasOwn(operations, operation));

  // hasOwn: only our own keys, not built-in ones like "toString"
  if (!Object.hasOwn(operations, operation)) {
    return sendJson(res, 404, { error: "Unknown operation" });
  }

  const a = parseNumber(url.searchParams.get("a"));
  const b = parseNumber(url.searchParams.get("b"));

  if (a === null || b === null) {
    return sendJson(res, 400, { error: "a and b must be numbers" });
  }

  if (operation === "divide" && b === 0) {
    return sendJson(res, 400, { error: "Cannot divide by zero" });
  }

  const result = operations[operation](a, b);

  // Too big for JavaScript (Infinity), JSON would turn it into null
  if (!Number.isFinite(result)) {
    return sendJson(res, 400, { error: "Result is too large" });
  }

  sendJson(res, 200, { operation, a, b, result });
}
