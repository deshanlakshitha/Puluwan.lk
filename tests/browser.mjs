import { chromium } from "playwright";
import express from "express";
import { api } from "../api.mjs";
import assert from "node:assert/strict";
const server = express()
  .use("/api/v1", api(":memory:"))
  .use(express.static("dist"))
  .listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const browser = await chromium.launch(
  process.env.EDGE
    ? { channel: "msedge" }
    : process.env.CHROME
      ? { channel: "chrome" }
      : {},
);
try {
  const url = "http://127.0.0.1:" + server.address().port;
  async function register(role, width) {
    const p = await browser.newPage({ viewport: { width, height: 850 } });
    p.setDefaultTimeout(4000);
    p.on("pageerror", console.error);
    await p.goto(url);
    const click = (text) => p.getByText(text, { exact: true }).first().click();
    const fill = (key, value) => p.locator("[name=" + key + "]").fill(value);
    await click("Register");
    if (role !== "Buyer") await click("Provider");
    await click(role);
    await fill("name", role);
    await fill("email", role.split(" ")[0] + "@example.org");
    await fill("password", "only-tests");
    await click("Create account");
    await p.waitForURL("**/" + (role === "Buyer" ? "buyer" : "provider"));
    return { p, click, fill };
  }
  const seller = await register("Product provider", 1280);
  await seller.p.goto(url);
  await seller.p.locator("header .post").click();
  await seller.p.selectOption("[name=subcategory]", "Fruit");
  for (const [k, v] of Object.entries({
    title: "Bananas",
    description: "Fresh",
    unit: "kg",
    stock: "1",
    price: "450",
  }))
    await seller.fill(k, v);
  await seller.click("Preview");
  await seller.click("Publish for free");
  await seller.p.waitForSelector(".grid article");
  const buyer = await register("Buyer", 390);
  await buyer.p.goto(url);
  await buyer.click("View all");
  await buyer.p.getByLabel("Search categories").fill("fruit");
  await buyer.click("Fruit");
  await buyer.p.locator(".card").waitFor();
  await buyer.click("Filters");
  await buyer.p.getByLabel("Max price").fill("400");
  await buyer.click("Apply filters");
  await buyer.click("No matches in this area");
  await buyer.click("Clear all");
  await buyer.p.locator('input[aria-label="Search"]').fill("bana");
  await buyer.p.locator(".suggestions button").first().click();
  await buyer.p.locator("dialog").getByText("Bananas").waitFor();
  await buyer.p.getByLabel("Close", { exact: true }).click();
  await buyer.click("Clear all");
  await buyer.click("Kelaniya");
  await buyer.click("Use my location");
  await buyer.p.getByText(/Location unavailable/).waitFor();
  await buyer.click("Apply location");
  await buyer.click("Bananas");
  await buyer.click("Message provider");
  await buyer.p.getByLabel("Message", { exact: true }).fill("Available today?");
  await buyer.click("Send");
  await buyer.p.getByText(/Available today/).waitFor();
  await buyer.p.getByLabel("Close", { exact: true }).click();
  await seller.p.goto(url);
  await seller.p.getByLabel("Inbox", { exact: true }).click();
  await seller.p.locator("dialog .choice").click();
  await seller.p.getByText(/Available today/).waitFor();
  await buyer.click("Bananas");
  await buyer.click("Request order");
  await buyer.p.waitForURL("**/buyer");
  await seller.p.goto(url);
  await seller.click("Dashboard");
  await seller.click("Accept");
  await seller.click("Ready for pickup");
  await buyer.p.goto(url);
  await buyer.click("Dashboard");
  await buyer.click("Confirm receipt");
  await buyer.fill("feedback", "Very fresh");
  await buyer.click("Submit review");
  await buyer.p.getByText(/Very fresh/).waitFor();
  assert.ok(
    await buyer.p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log("Desktop seller and mobile buyer flow passed");
  const provider = await register("Service provider", 1280);
  await provider.click("+ Add service");
  for (const [k, v] of Object.entries({
    title: "Plumbing",
    description: "Repair taps",
    unit: "visit",
    price: "0",
    experience: "24",
    hours: "Weekdays",
    duration: "1 hour",
    phone: "0000000000",
  }))
    await provider.fill(k, v);
  await provider.click("Preview");
  await provider.click("Publish for free");
  await provider.p.waitForSelector(".grid article");
  await buyer.p.goto(url);
  await buyer.click("Plumbing");
  await buyer.click("Call provider");
  await buyer.p.getByText("Request and call", { exact: true }).waitFor();
  // Exercise the same request without opening the operating system dialler.
  const client = buyer.p.request;
  const { offers } = await (await client.get(url + "/api/v1/state")).json();
  const service = offers.find((x) => x.title === "Plumbing");
  assert.ok(
    (
      await client.post(url + "/api/v1/request", {
        data: { id: service.id, town: "Kelaniya", price: 0 },
      })
    ).ok(),
  );
  async function dashboard(actor) {
    await actor.p.goto(url);
    await actor.click("Dashboard");
  }
  await dashboard(provider);
  await provider.fill("scope", "Replace tap");
  await provider.click("Accept");
  await provider.click("Mark finished");
  await provider.p.getByText(/Plumbing · finished/).waitFor();
  await dashboard(buyer);
  await buyer.click("Confirm completion");
  await buyer.p.getByText(/Plumbing · confirmed/).waitFor();
  await dashboard(provider);
  await provider.p.locator("input[type=file]").setInputFiles("public/0.webp");
  await provider.p.getByText(/Photo · pending/).waitFor();
  await dashboard(buyer);
  await buyer.click("Approve public display");
  await buyer.p.getByText(/Photo · public/).waitFor();
  await buyer.click("Withdraw");
  await buyer.p.getByText(/Photo · withdrawn/).waitFor();
  console.log("Service agreement, confirmation and photo consent passed");
} finally {
  await browser.close();
  server.close();
}
