// ===== Integration tests for the protected notes API =====

import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import SwaggerParser from "@apidevtools/swagger-parser";
import { server } from "../server.js";

const ROMA = "username=Roma";
const ANGIE = "username=Angie";

// Send a request as a logged-in user
function send(method, url, cookie, body) {
  return request(server)[method](url).set("Cookie", cookie).send(body);
}

describe("/api/notes", () => {
  let url; // a fresh note of Roma for every test

  beforeEach(async () => {
    const res = await send("post", "/api/notes", ROMA, { text: "Buy coffee" });
    assert.equal(res.status, 201);
    assert.equal(res.body.owner, "Roma");
    url = res.headers.location;
  });

  it("returns 401 as JSON for every method without login", async () => {
    const calls = [
      ["get", "/api/notes"],
      ["post", "/api/notes"],
      ["get", url],
      ["put", url],
      ["delete", url],
    ];
    for (const [method, path] of calls) {
      const res = await request(server)[method](path);
      assert.equal(res.status, 401, `${method} ${path}`);
      assert.equal(typeof res.body.error, "string");
    }

    // The note was not deleted or changed
    assert.equal((await send("get", url, ROMA)).body.text, "Buy coffee");
  });

  it("shows the notes page only after login", async () => {
    assert.equal((await request(server).get("/notes")).status, 401);

    const page = await send("get", "/notes", ROMA);
    assert.equal(page.status, 200);
    assert.match(page.text, /id="notes-form"/);
  });

  it("reads, changes and deletes a note", async () => {
    const changed = await send("put", url, ROMA, { text: "Buy tea" });
    assert.equal(changed.status, 200);
    assert.equal((await send("get", url, ROMA)).body.text, "Buy tea");

    const deleted = await send("delete", url, ROMA);
    assert.equal(deleted.body.status, "deleted");
    assert.equal((await send("get", url, ROMA)).status, 404);
  });

  it("hides notes from other users", async () => {
    for (const method of ["get", "put", "delete"]) {
      const res = await send(method, url, ANGIE, { text: "Hacked" });
      assert.equal(res.status, 404, method);
    }

    assert.deepEqual((await send("get", "/api/notes", ANGIE)).body, []);
    assert.equal((await send("get", url, ROMA)).body.text, "Buy coffee");
  });

  it("ignores an owner sent in the body", async () => {
    const body = { text: "Hi", owner: "Angie" };
    const res = await send("post", "/api/notes", ROMA, body);
    assert.equal(res.body.owner, "Roma");
  });

  it("returns 400 for a wrong body", async () => {
    for (const body of [{}, { text: "  " }, { text: 5 }, []]) {
      const res = await send("post", "/api/notes", ROMA, body);
      assert.equal(res.status, 400);
      assert.equal(typeof res.body.error, "string");
    }
  });

  it("is described in valid Swagger docs", async () => {
    const { body } = await request(server).get("/api-docs/swagger.json");
    assert.ok(body.paths["/api/notes"]);
    assert.ok(body.paths["/api/notes/{id}"]);
    await SwaggerParser.validate(body);
  });
});
