// ===== Integration tests for the hello API and its Swagger docs =====

import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import SwaggerParser from "@apidevtools/swagger-parser";
import { server } from "../server.js";

describe("/api/hello", () => {
  let url; // a fresh greeting for every test

  beforeEach(async () => {
    const res = await request(server)
      .post("/api/hello")
      .send({ name: "Angie", language: "en" });
    assert.equal(res.status, 201);
    assert.equal(res.body.message, "Hello, Angie!");
    url = res.headers.location;
  });

  it("GET returns one greeting", async () => {
    const res = await request(server).get(url);
    assert.equal(res.status, 200);
    assert.equal(res.body.name, "Angie");
  });

  it("GET list can be filtered by language", async () => {
    await request(server).patch(url).send({ language: "es" });

    const all = await request(server).get("/api/hello");
    const spanish = await request(server).get("/api/hello?language=es");

    assert.ok(all.body.length > spanish.body.length);
    assert.ok(spanish.body.length > 0);
    assert.ok(spanish.body.every((item) => item.language === "es"));
  });

  it("PUT replaces everything and needs all fields", async () => {
    const ok = await request(server)
      .put(url)
      .send({ name: "Roma", language: "es" });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.message, "Hola, Roma!");

    const bad = await request(server).put(url).send({ name: "Roma" });
    assert.equal(bad.status, 400);
  });

  it("PATCH changes only the sent field", async () => {
    const res = await request(server).patch(url).send({ language: "uk" });
    assert.equal(res.status, 200);
    assert.equal(res.body.message, "Привіт, Angie!");

    const empty = await request(server).patch(url).send({});
    assert.equal(empty.status, 400);
  });

  it("DELETE removes the greeting", async () => {
    const res = await request(server).delete(url);
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "deleted");
    assert.equal(res.body.greeting.name, "Angie");

    assert.equal((await request(server).get(url)).status, 404);
  });

  it("returns 400 for a wrong body", async () => {
    const bodies = [
      "{broken",
      "null",
      "[]",
      '{"name":"","language":"en"}',
      '{"name":"A","language":"toString"}',
    ];
    for (const body of bodies) {
      const res = await request(server)
        .post("/api/hello")
        .set("Content-Type", "application/json")
        .send(body);
      assert.equal(res.status, 400, body);
      assert.equal(typeof res.body.error, "string");
    }
  });

  it("returns 404 for an unknown id", async () => {
    for (const method of ["get", "put", "patch", "delete"]) {
      const res = await request(server)[method]("/api/hello/999999");
      assert.equal(res.status, 404, method);
    }
  });
});

describe("Swagger docs of hello", () => {
  it("is a valid OpenAPI document with all five methods", async () => {
    const { body } = await request(server).get("/api-docs/swagger.json");

    assert.deepEqual(Object.keys(body.paths["/api/hello"]).sort(), [
      "get",
      "post",
    ]);
    assert.deepEqual(Object.keys(body.paths["/api/hello/{id}"]).sort(), [
      "delete",
      "get",
      "patch",
      "put",
    ]);

    // Throws if the document breaks OpenAPI rules or a $ref leads nowhere
    await SwaggerParser.validate(body);
  });
});
