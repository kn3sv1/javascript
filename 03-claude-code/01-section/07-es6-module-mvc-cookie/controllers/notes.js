import { HttpError } from "../utils/httpError.js";
import { readJson, sendJson } from "../utils/json.js";
import { notesView } from "../views/notes.js";

// All routes of this controller have "protected: true" in routes.js,
// so here req.user is always a logged-in user

// GET /notes - the page (its script calls the API below)
export function getNotesPage(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(notesView(req.user));
}

// Notes live in memory: they disappear when the server restarts
let nextId = 1;
const notes = []; // { id: 1, owner: "Roma", text: "Buy coffee" }

// ===== Helpers =====

// "/api/notes/5" -> note with id 5
// Somebody else's note gives the same 404 as a note that doesn't exist
function findMyNote(req) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = Number(url.pathname.split("/")[3]);

  const note = notes.find((item) => item.id === id && item.owner === req.user);
  if (!note) throw new HttpError(404, "Note not found");
  return note;
}

// Read the text of the note from the request body
async function readText(req) {
  const body = await readJson(req);
  if (typeof body?.text !== "string" || body.text.trim() === "") {
    throw new HttpError(400, "text must be a non-empty string");
  }
  return body.text;
}

/**
 * @openapi
 * tags:
 *   - name: Notes
 *     description: Your own notes. Click Authorize and log in first
 *
 * components:
 *   securitySchemes:
 *     basicAuth:   # the Authorize button shows a login and password form
 *       type: http
 *       scheme: basic
 *       description: |
 *         Your login and password are checked when you send a request, not in this window.
 *         If they are wrong, the request returns 401.
 *   schemas:
 *     NoteInput:
 *       type: object
 *       required: [text]
 *       properties:
 *         text:
 *           type: string
 *           minLength: 1
 *           example: Buy coffee
 *     Note:
 *       allOf:
 *         - $ref: '#/components/schemas/NoteInput'
 *         - type: object
 *           required: [id, owner]
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             owner:
 *               type: string
 *               example: Roma
 *   parameters:
 *     NoteId:
 *       name: id
 *       in: path
 *       required: true
 *       description: Id of the note
 *       schema:
 *         type: integer
 *         minimum: 1
 *       example: 1
 *   responses:
 *     NotLoggedIn:
 *       description: You are not logged in
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     BadNote:
 *       description: text is missing or empty
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     NoteNotFound:
 *       description: You don't have a note with this id
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 */

// ===== Read =====

/**
 * @openapi
 * /api/notes:
 *   get:
 *     tags: [Notes]
 *     summary: Get all my notes
 *     security:
 *       - basicAuth: []
 *     responses:
 *       200:
 *         description: List of notes (can be empty)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Note'
 *       401:
 *         $ref: '#/components/responses/NotLoggedIn'
 */
export function getNotes(req, res) {
  sendJson(res, 200, notes.filter((item) => item.owner === req.user));
}

/**
 * @openapi
 * /api/notes/{id}:
 *   get:
 *     tags: [Notes]
 *     summary: Get one of my notes
 *     security:
 *       - basicAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
 *     responses:
 *       200:
 *         description: The note
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       401:
 *         $ref: '#/components/responses/NotLoggedIn'
 *       404:
 *         $ref: '#/components/responses/NoteNotFound'
 */
export function getNote(req, res) {
  sendJson(res, 200, findMyNote(req));
}

// ===== Create =====

/**
 * @openapi
 * /api/notes:
 *   post:
 *     tags: [Notes]
 *     summary: Create a note
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NoteInput'
 *     responses:
 *       201:
 *         description: Created
 *         headers:
 *           Location:
 *             description: URL of the new note
 *             schema:
 *               type: string
 *               example: /api/notes/1
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       400:
 *         $ref: '#/components/responses/BadNote'
 *       401:
 *         $ref: '#/components/responses/NotLoggedIn'
 */
export async function createNote(req, res) {
  const text = await readText(req);

  // The owner comes from the login, never from the request body
  const note = { id: nextId++, owner: req.user, text };
  notes.push(note);

  res.setHeader("Location", `/api/notes/${note.id}`);
  sendJson(res, 201, note);
}

// ===== Update =====

/**
 * @openapi
 * /api/notes/{id}:
 *   put:
 *     tags: [Notes]
 *     summary: Change the text of my note
 *     security:
 *       - basicAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NoteInput'
 *     responses:
 *       200:
 *         description: The changed note
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       400:
 *         $ref: '#/components/responses/BadNote'
 *       401:
 *         $ref: '#/components/responses/NotLoggedIn'
 *       404:
 *         $ref: '#/components/responses/NoteNotFound'
 */
export async function updateNote(req, res) {
  const text = await readText(req);
  const note = findMyNote(req);

  note.text = text;
  sendJson(res, 200, note);
}

// ===== Delete =====

/**
 * @openapi
 * /api/notes/{id}:
 *   delete:
 *     tags: [Notes]
 *     summary: Delete my note
 *     security:
 *       - basicAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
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
 *                 note:
 *                   $ref: '#/components/schemas/Note'
 *       401:
 *         $ref: '#/components/responses/NotLoggedIn'
 *       404:
 *         $ref: '#/components/responses/NoteNotFound'
 */
export function deleteNote(req, res) {
  const note = findMyNote(req);

  notes.splice(notes.indexOf(note), 1);
  sendJson(res, 200, { status: "deleted", note });
}
