import { readJson, sendJson } from "../utils/json.js";
import { helloView } from "../views/hello.js";

// GET /hello - the page (its script calls the API below)
export function getHelloPage(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(helloView(req.user));
}

// What we say in each language
const HELLO_WORDS = { en: "Hello", es: "Hola", uk: "Привіт" };

// Greetings live in memory: they reset every time the server restarts
let nextId = 2;
const greetings = [{ id: 1, name: "World", language: "en" }];

// ===== Helpers =====

// Stored greeting -> what the client gets (with the ready message)
function toResponse({ id, name, language }) {
  return { id, name, language, message: `${HELLO_WORDS[language]}, ${name}!` };
}

// "/api/hello/5" -> greeting with id 5 (undefined if it doesn't exist)
function findGreeting(req) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = Number(url.pathname.split("/")[3]);
  return greetings.find((item) => item.id === id);
}

function isValidName(name) {
  return typeof name === "string" && name.trim() !== "";
}

function isValidLanguage(language) {
  return typeof language === "string" && Object.hasOwn(HELLO_WORDS, language);
}

const NOT_FOUND = { error: "Greeting not found" };
const BAD_NAME = { error: "name must be a non-empty string" };
const BAD_LANGUAGE = { error: "language must be one of: en, es, uk" };
const BAD_JSON = { error: "Body must be a JSON object" };

// ===== Lesson 0: reusable parts =====
// An annotation doesn't have to describe a URL. This one only describes
// "components": parts we write once and reuse below with $ref.
// The Error schema is not here: it is in controllers/swagger.js

/**
 * @openapi
 * tags:
 *   - name: Hello
 *     description: Greetings in different languages
 *
 * components:
 *   schemas:
 *     Language:
 *       type: string
 *       enum: [en, es, uk]   # becomes a dropdown when used as a parameter
 *       example: en
 *
 *     # What the client sends
 *     GreetingInput:
 *       type: object
 *       required: [name, language]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           example: Angie
 *         language:
 *           $ref: '#/components/schemas/Language'
 *
 *     # What the server returns.
 *     # allOf = everything from GreetingInput + the properties listed here
 *     Greeting:
 *       allOf:
 *         - $ref: '#/components/schemas/GreetingInput'
 *         - type: object
 *           required: [id, message]
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             message:
 *               type: string
 *               example: Hello, Angie!
 *
 *   parameters:
 *     GreetingId:
 *       name: id
 *       in: path
 *       required: true   # path parameters are always required
 *       description: Id of the greeting
 *       schema:
 *         type: integer
 *         minimum: 1
 *       example: 1
 *
 *   responses:
 *     BadRequest:
 *       description: The request body is wrong
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     NotFound:
 *       description: There is no greeting with this id
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 */

// ===== Lesson 1: GET a list =====
// New here: optional query parameter, response that is an array

/**
 * @openapi
 * /api/hello:
 *   get:
 *     tags: [Hello]
 *     summary: Get all greetings
 *     description: |
 *       The longer text under the summary. It supports **Markdown**:
 *       - without `language` you get every greeting
 *       - with `language` you get only greetings in that language
 *     parameters:
 *       - name: language
 *         in: query
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/Language'
 *     responses:
 *       200:
 *         description: List of greetings (can be empty)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Greeting'
 */
export function getGreetings(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const language = url.searchParams.get("language");

  const found = language
    ? greetings.filter((item) => item.language === language)
    : greetings;

  sendJson(res, 200, found.map(toResponse));
}

// ===== Lesson 2: GET one =====
// New here: $ref for a whole parameter and for a whole response

/**
 * @openapi
 * /api/hello/{id}:
 *   get:
 *     tags: [Hello]
 *     summary: Get one greeting
 *     parameters:
 *       - $ref: '#/components/parameters/GreetingId'
 *     responses:
 *       200:
 *         description: The greeting
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Greeting'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export function getGreeting(req, res) {
  const greeting = findGreeting(req);
  if (!greeting) return sendJson(res, 404, NOT_FOUND);

  sendJson(res, 200, toResponse(greeting));
}

// ===== Lesson 3: POST =====
// New here: requestBody, several examples to choose from, response header

/**
 * @openapi
 * /api/hello:
 *   post:
 *     tags: [Hello]
 *     summary: Create a greeting
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GreetingInput'
 *           examples:   # becomes a dropdown above the request body
 *             english:
 *               summary: In English
 *               value: { name: Angie, language: en }
 *             spanish:
 *               summary: In Spanish
 *               value: { name: Roma, language: es }
 *     responses:
 *       201:
 *         description: Created
 *         headers:
 *           Location:
 *             description: URL of the new greeting
 *             schema:
 *               type: string
 *               example: /api/hello/2
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Greeting'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
export async function createGreeting(req, res) {
  const body = await readJson(req);
  if (!body) return sendJson(res, 400, BAD_JSON);
  if (!isValidName(body.name)) return sendJson(res, 400, BAD_NAME);
  if (!isValidLanguage(body.language)) return sendJson(res, 400, BAD_LANGUAGE);

  const greeting = { id: nextId++, name: body.name, language: body.language };
  greetings.push(greeting);

  res.setHeader("Location", `/api/hello/${greeting.id}`);
  sendJson(res, 201, toResponse(greeting));
}

// ===== Lesson 4: PUT =====
// PUT replaces the whole greeting, so the body needs ALL fields.
// New here: nothing! With $ref a new method is mostly reused parts

/**
 * @openapi
 * /api/hello/{id}:
 *   put:
 *     tags: [Hello]
 *     summary: Replace a greeting (all fields are required)
 *     parameters:
 *       - $ref: '#/components/parameters/GreetingId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GreetingInput'
 *     responses:
 *       200:
 *         description: The replaced greeting
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Greeting'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export async function replaceGreeting(req, res) {
  const body = await readJson(req);

  const greeting = findGreeting(req);
  if (!greeting) return sendJson(res, 404, NOT_FOUND);

  if (!body) return sendJson(res, 400, BAD_JSON);
  if (!isValidName(body.name)) return sendJson(res, 400, BAD_NAME);
  if (!isValidLanguage(body.language)) return sendJson(res, 400, BAD_LANGUAGE);

  greeting.name = body.name;
  greeting.language = body.language;
  sendJson(res, 200, toResponse(greeting));
}

// ===== Lesson 5: PATCH =====
// PATCH changes only the fields you send.
// New here: schema written in place (no $ref), optional fields, minProperties

/**
 * @openapi
 * /api/hello/{id}:
 *   patch:
 *     tags: [Hello]
 *     summary: Change some fields of a greeting
 *     parameters:
 *       - $ref: '#/components/parameters/GreetingId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1   # no "required" list, but send at least one
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *               language:
 *                 $ref: '#/components/schemas/Language'
 *           example:   # one example for the whole body
 *             language: uk
 *     responses:
 *       200:
 *         description: The changed greeting
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Greeting'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export async function updateGreeting(req, res) {
  const body = await readJson(req);

  const greeting = findGreeting(req);
  if (!greeting) return sendJson(res, 404, NOT_FOUND);

  if (!body) return sendJson(res, 400, BAD_JSON);

  const { name, language } = body;
  if (name === undefined && language === undefined) {
    return sendJson(res, 400, { error: "Send name, language or both" });
  }

  // Check everything first, so a bad request changes nothing
  if (name !== undefined && !isValidName(name)) {
    return sendJson(res, 400, BAD_NAME);
  }
  if (language !== undefined && !isValidLanguage(language)) {
    return sendJson(res, 400, BAD_LANGUAGE);
  }

  // ?? keeps the old value when the new one was not sent
  greeting.name = name ?? greeting.name;
  greeting.language = language ?? greeting.language;
  sendJson(res, 200, toResponse(greeting));
}

// ===== Lesson 6: DELETE =====
// New here: object inside an object in the response

/**
 * @openapi
 * /api/hello/{id}:
 *   delete:
 *     tags: [Hello]
 *     summary: Delete a greeting
 *     parameters:
 *       - $ref: '#/components/parameters/GreetingId'
 *     responses:
 *       200:
 *         description: Deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: deleted
 *                 greeting:
 *                   $ref: '#/components/schemas/Greeting'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export function deleteGreeting(req, res) {
  const greeting = findGreeting(req);
  if (!greeting) return sendJson(res, 404, NOT_FOUND);

  greetings.splice(greetings.indexOf(greeting), 1);
  sendJson(res, 200, { status: "deleted", greeting: toResponse(greeting) });
}
