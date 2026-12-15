// ===== Integration tests for the calculator API and its Swagger docs =====

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { server } from "../server.js";

function calculate(operation, query) {
  return request(server).get(`/api/calculator/${operation}`).query(query);
}

describe("GET /api/calculator/:operation (calculate)", () => {
  const cases = [
    { operation: "add", result: 15 },
    { operation: "subtract", result: 5 },
    { operation: "multiply", result: 50 },
    { operation: "divide", result: 2 },
  ];

  for (const { operation, result } of cases) {
    it(`${operation}: 10 and 5 gives ${result}`, async () => {
      const res = await calculate(operation, { a: 10, b: 5 });

      assert.equal(res.status, 200);
      assert.deepEqual(res.body, { operation, a: 10, b: 5, result });
    });
  }

  it("works with negative and decimal numbers", async () => {
    const res = await calculate("multiply", { a: -2.5, b: 2 });
    assert.equal(res.body.result, -5);
  });

  it("returns 400 when dividing by zero", async () => {
    const res = await calculate("divide", { a: 1, b: 0 });

    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: "Cannot divide by zero" });
  });

  it("returns 400 when a number is missing, empty or not a number", async () => {
    for (const query of [{ a: 1 }, { a: 1, b: "" }, { a: "abc", b: 1 }]) {
      const res = await calculate("add", query);
      assert.equal(res.status, 400);
    }
  });

  it("returns 400 when the result is too large", async () => {
    const res = await calculate("multiply", { a: 1e308, b: 10 });
    assert.equal(res.status, 400);
  });

  it("returns 404 for an unknown operation", async () => {
    for (const operation of ["power", "toString"]) {
      const res = await calculate(operation, { a: 1, b: 2 });
      assert.equal(res.status, 404);
    }
  });
});

describe("Swagger docs", () => {
  it("describes the calculator in swagger.json", async () => {
    const res = await request(server).get("/api-docs/swagger.json");

    assert.equal(res.status, 200);
    assert.ok(res.body.paths["/api/calculator/{operation}"].get);
  });

  it("serves the UI page and its files", async () => {
    const page = await request(server).get("/api-docs");
    assert.equal(page.status, 200);
    assert.match(page.text, /id="swagger-ui"/);

    for (const file of ["swagger-ui.css", "swagger-ui-bundle.js"]) {
      const res = await request(server).get(`/api-docs/assets/${file}`);
      assert.equal(res.status, 200);
    }
  });

  it("does not serve other files from the package", async () => {
    const res = await request(server).get("/api-docs/assets/package.json");
    assert.equal(res.status, 404);
  });
});
