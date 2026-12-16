// ===== Integration tests for the login API =====

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import SwaggerParser from "@apidevtools/swagger-parser";
import { server } from "../server.js";
import { accounts } from "../data/accounts.js";

const { username, password, name } = accounts[0];

describe("Authorization header (Authorize button in Swagger)", () => {
  it("opens the protected API with the right login and password", async () => {
    const res = await request(server).get("/api/notes").auth(username, password);
    assert.equal(res.status, 200);
  });

  it("returns 401 for a wrong header, even with a login cookie", async () => {
    const wrong = Buffer.from(`${username}:wrong`).toString("base64");

    for (const header of [`Basic ${wrong}`, "Basic", "Basic ???", "Bearer abc"]) {
      const res = await request(server)
        .get("/api/notes")
        .set("Cookie", `username=${name}`)
        .set("Authorization", header);
      assert.equal(res.status, 401, header);
    }
  });

  it("is the login method in the Swagger docs", async () => {
    const { body } = await request(server).get("/api-docs/swagger.json");
    assert.deepEqual(Object.keys(body.components.securitySchemes), ["basicAuth"]);
    assert.deepEqual(body.paths["/api/notes"].get.security, [{ basicAuth: [] }]);
  });
});

describe("/api/login and /api/logout", () => {
  it("opens the protected API after login and closes it after logout", async () => {
    // agent = a client that remembers cookies, like a browser
    const agent = request.agent(server);
    assert.equal((await agent.get("/api/notes")).status, 401);

    const login = await agent.post("/api/login").send({ username, password });
    assert.equal(login.status, 200);
    assert.deepEqual(login.body, { status: "logged in", user: name });
    assert.equal((await agent.get("/api/notes")).status, 200);

    assert.equal((await agent.post("/api/logout")).status, 200);
    assert.equal((await agent.get("/api/notes")).status, 401);
  });

  it("returns 401 and no cookie for wrong data", async () => {
    for (const body of [{ username, password: "wrong" }, { username }, {}]) {
      const res = await request(server).post("/api/login").send(body);
      assert.equal(res.status, 401);
      assert.equal(res.body.error, "Wrong login or password");
      assert.equal(res.headers["set-cookie"], undefined);
    }
  });

  it("returns 400 when the body is not a JSON object", async () => {
    const res = await request(server)
      .post("/api/login")
      .set("Content-Type", "application/json")
      .send("{broken");
    assert.equal(res.status, 400);
  });

  it("is described in valid Swagger docs", async () => {
    const { body } = await request(server).get("/api-docs/swagger.json");
    assert.ok(body.paths["/api/login"].post);
    assert.ok(body.paths["/api/logout"].post);
    await SwaggerParser.validate(body);
  });
});
