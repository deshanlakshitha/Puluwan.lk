import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import sharp from "sharp";
import { api } from "../api.mjs";
import { nearby, matchesFilters } from "../src/catalog.js";
const server = express().use(api(":memory:")).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
test.after(() => server.close());
const base = "http://127.0.0.1:" + server.address().port + "/";
async function account(role, name = role) {
  let cookie = "";
  const call = async (action, data) => {
    const r = await fetch(base + action, {
      method: data ? "POST" : "GET",
      headers: { cookie, "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    const value = await r.json();
    if (!r.ok) throw Error(value.error);
    return value;
  };
  const info = {
    name,
    role,
    email: name + "@example.org",
    password: "testing-only",
  };
  await call("register", info);
  await call("logout", {});
  assert.equal((await call("login", info)).role, role);
  return call;
}
const buyer = await account("buyer"),
  other = await account("buyer", "second"),
  seller = await account("product"),
  pro = await account("service");
const common = {
  files: [],
  title: "Example",
  category: "Other",
  description: "Local",
  price: 100,
  unit: "each",
  stock: 1,
  town: "Kelaniya",
  areas: ["Kelaniya"],
  pickup: true,
};
const request = { town: common.town, price: 100, method: "pickup", qty: 1 };
test("Category, fulfilment and price filters preserve eligibility", async () => {
  const item = {
    ...common,
    kind: "product",
    delivery: true,
    subcategory: "Vegetables",
  };
  assert.equal(
    matchesFilters(
      item,
      { min: "100", max: "100", method: "Delivery" },
      "Kelaniya",
    ),
    true,
  );
  assert.equal(matchesFilters(item, { method: "Delivery" }, "Galle"), false);
  assert.equal(matchesFilters(item, { sub: "Fruit" }, "Kelaniya"), false);
  const quote = { ...item, kind: "service", price: 0 };
  assert.equal(matchesFilters(quote, { max: "150" }, "Kelaniya"), false);
  assert.equal(
    matchesFilters(quote, { method: "Request a quote" }, "Kelaniya"),
    true,
  );
  await assert.rejects(
    seller("offer", { ...common, category: "Garden", subcategory: "Phones" }),
    /Invalid subcategory/,
  );
});
test("T01 role and account isolation", async () => {
  await assert.rejects(buyer("offer", common));
  assert.equal((await pro("state")).user.role, "service");
  assert.equal((await seller("state")).user.role, "product");
  assert.equal((await buyer("state")).user.role, "buyer");
});
test("T02 coverage before distance, with manual town", () => {
  const list = ["Kadawatha", "Peliyagoda", "Kelaniya"].map((town, i) => ({
    ...common,
    town,
    kind: "service",
    reviews: [],
    areas: i === 2 ? ["Colombo"] : ["Kelaniya"],
  }));
  assert.deepEqual(
    nearby(list, "Kelaniya").map((x) => Math.round(x.km)),
    [2, 6],
  );
});
test("T03 competing requests, release, receipt and ownership", async () => {
  const x = await seller("offer", common);
  const payload = { ...request, id: x.id };
  await assert.rejects(buyer("request", { ...payload, qty: 2 }));
  const a = await buyer("request", payload),
    b = await other("request", payload);
  await seller("accept", a);
  await assert.rejects(seller("accept", b));
  await buyer("cancel", a);
  await seller("accept", b);
  await assert.rejects(buyer("request", payload));
  await seller("finish", b);
  await assert.rejects(buyer("confirm", b));
  await other("confirm", b);
  const review = { id: b.id, stars: 5, text: "Great" };
  await assert.rejects(buyer("review", review));
  await other("review", review);
  await assert.rejects(other("review", review));
});
test("T04 and T05 service lifecycle, consent, disputes and reputation", async () => {
  const x = await pro("offer", {
    ...common,
    experience: 20,
    duration: "2 hours",
    hours: "Mondays",
    phone: "0000000000",
  });
  const make = () => buyer("request", { ...request, id: x.id });
  const first = await make();
  assert.equal((await make()).id, first.id);
  await assert.rejects(pro("accept", { id: first.id, scope: " " }));
  const data =
    "data:image/png;base64," +
    (
      await sharp({
        create: { width: 2, height: 2, channels: 3, background: "red" },
      })
        .png()
        .toBuffer()
    ).toString("base64");
  await assert.rejects(pro("photo", { id: first.id, files: [data] }));
  await buyer("cancel", first);
  for (const stars of [5, 3, 0]) {
    const { id } = await make();
    await pro("accept", { id, scope: "Replace tap" });
    await pro("finish", { id });
    if (!stars) {
      await buyer("dispute", { id, issue: "Leak" });
      await assert.rejects(buyer("confirm", { id }));
      break;
    }
    await buyer("confirm", { id });
    await assert.rejects(buyer("confirm", { id }));
    const review = { id, stars, text: "Feedback" };
    await buyer("review", review);
    await assert.rejects(buyer("review", review));
    const {
      photos: [{ url }],
    } = await pro("photo", { id, files: [data] });
    const status = async () =>
      (await fetch(base + url.split("/").slice(-2).join("/"))).status;
    assert.equal(await status(), 404);
    await buyer("approve", { id, url });
    assert.equal(await status(), 200);
    await pro("withdraw", { id, url });
    assert.equal(await status(), 404);
  }
  const profile = (await other("state")).offers.find((v) => v.id === x.id);
  assert.equal(profile.completed, 2);
  assert.equal(profile.reviews.length, 2);
  assert.equal(
    (profile.reviews.reduce((n, r) => n + r.stars, 0) / 2).toFixed(1),
    "4.0",
  );
  assert.equal(profile.phone, undefined);
});
test("Messages stay between the buyer and the listing owner", async () => {
  const item = await seller("offer", { ...common, title: "Chat item" });
  await buyer("message", { offer: item.id, body: "Still available?" });
  const { messages } = await seller("state");
  const first = messages.at(-1);
  assert.equal(first.body, "Still available?");
  await seller("message", { offer: item.id, to: first.sender, body: "Yes" });
  assert.equal((await buyer("state")).messages.at(-1).body, "Yes");
  assert.deepEqual((await other("state")).messages, []);
  await assert.rejects(
    seller("message", {
      offer: item.id,
      to: (await other("state")).user.id,
      body: "Hello",
    }),
  );
  await assert.rejects(pro("message", { offer: item.id, body: "Hello" }));
});
