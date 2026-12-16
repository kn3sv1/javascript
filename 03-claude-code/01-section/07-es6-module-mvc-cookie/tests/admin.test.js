// ===== Integration tests for the protected admin page and the error page =====

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { server } from "../server.js";
import { accounts } from "../data/accounts.js";
import { showError } from "../controllers/error.js";

describe("GET /admin (protected)", () => {
  it("shows the error page when the user is not logged in", async () => {
    const res = await request(server).get("/admin");

    assert.equal(res.status, 401);
    assert.match(res.headers["content-type"], /text\/html/);
    assert.match(res.text, /Error 401/);
    assert.match(res.text, /<a href="\/login">Log in<\/a>/);
    assert.doesNotMatch(res.text, /Admin Page/);
  });

  it("doesn't accept an empty username cookie", async () => {
    const res = await request(server).get("/admin").set("Cookie", "username=");
    assert.equal(res.status, 401);
  });

  it("shows the page after login", async () => {
    const { username, password, name } = accounts[0];
    const login = await request(server)
      .post("/login")
      .type("form")
      .send({ username, password });
    assert.equal(login.status, 302);

    const res = await request(server)
      .get("/admin")
      .set("Cookie", login.headers["set-cookie"][0].split(";")[0]);

    assert.equal(res.status, 200);
    assert.match(res.text, /Admin Page/);
    assert.ok(res.text.includes(`Welcome, <b>${name}</b>`));
  });

  it("leaves other pages open for everyone", async () => {
    const res = await request(server).get("/");
    assert.equal(res.status, 200);
  });
});

describe("showError", () => {
  it("hides the details of an unexpected error", (t) => {
    t.mock.method(console, "error", () => {}); // keep the test output clean

    // A fake response that only remembers what was sent
    const res = {
      setHeader() {},
      end(html) {
        this.html = html;
      },
    };
    showError(new Error("secret details"), { url: "/", user: null }, res);

    assert.equal(res.statusCode, 500);
    assert.match(res.html, /Something went wrong/);
    assert.doesNotMatch(res.html, /secret details/);
    assert.equal(console.error.mock.callCount(), 1);
  });
});
