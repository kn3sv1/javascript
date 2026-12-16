// ===== The Swagger docs must describe every JSON API route, and no HTML pages =====

import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import SwaggerParser from "@apidevtools/swagger-parser";
import { server } from "../server.js";
import { routes } from "../routes.js";

// The JSON API lives under /api/, everything else is HTML pages and files
const apiRoutes = routes.filter((route) => route.path.startsWith("/api/"));

describe("Swagger docs of the API", () => {
  let docs;

  before(async () => {
    const res = await request(server).get("/api-docs/swagger.json");
    assert.equal(res.status, 200);
    docs = res.body;
  });

  // "GET /api/notes/:id" in routes.js is "get /api/notes/{id}" in the docs
  for (const route of apiRoutes) {
    it(`describes ${route.method} ${route.path}`, () => {
      const path = route.path.replace(/:(\w+)/g, "{$1}");
      const operation = docs.paths[path]?.[route.method.toLowerCase()];

      assert.ok(operation, "add an @openapi comment to the controller");
      // The lock in Swagger must match "protected: true" in routes.js
      assert.equal(Boolean(operation.security), Boolean(route.protected));
    });
  }

  it("doesn't describe HTML pages or routes that don't exist", () => {
    const count = Object.values(docs.paths).flatMap(Object.keys).length;
    assert.equal(count, apiRoutes.length);
  });

  it("is a valid OpenAPI document", async () => {
    await SwaggerParser.validate(docs);
  });
});
