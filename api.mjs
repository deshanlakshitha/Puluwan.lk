import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  randomUUID as id,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import express from "express";
import sharp from "sharp";
import samples from "./sample.mjs";
import { categories, towns, groups } from "./src/catalog.js";
function check(cond, msg = "Action unavailable", status = 400) {
  if (!cond) throw Object.assign(new Error(msg), { status });
}
function str(s, max = 120) {
  check(
    typeof s === "string" && s.trim() && s.length <= max,
    "Check required fields and text length",
  );
  return s.trim();
}
function num(n, min = 0, max = 100000000) {
  check(Number.isSafeInteger(n) && n >= min && n <= max, "Invalid amount");
  return n;
}
async function photo(value) {
  check(
    typeof value === "string" &&
      /^data:image\/(jpeg|png|webp);base64,/.test(value),
    "Choose a JPG, PNG or WebP",
  );
  try {
    return await sharp(Buffer.from(value.split(",")[1], "base64"), {
      limitInputPixels: 24000000,
    })
      .rotate()
      .resize(1100, 1100, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
  } catch {
    check(false, "Invalid or oversized photo");
  }
}
export function api(path, examples = false) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,role TEXT,salt TEXT,hash BLOB);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,type TEXT,data TEXT);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,offer TEXT,sender TEXT,recipient TEXT,body TEXT);
CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,bytes BLOB);`);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (type) =>
    db
      .prepare("SELECT data FROM records WHERE type=?")
      .all(type)
      .map((x) => JSON.parse(x.data));
  const save = (type, x) => {
    run(
      "INSERT OR REPLACE INTO records VALUES(?,?,?)",
      x.id,
      type,
      JSON.stringify(x),
    );
    return x;
  };
  const find = (type, key) => {
    const row = get(
      "SELECT data FROM records WHERE type=? AND id=?",
      type,
      str(key),
    );
    check(row, "Record not found", 404);
    return JSON.parse(row.data);
  };
  const image = (buf) => {
    const key = id();
    run("INSERT INTO photos VALUES(?,?)", key, buf);
    return "/api/v1/image/" + key;
  };
  const app = express.Router();
  app.use(express.json({ limit: "9mb" }));
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    req.token = req.headers.cookie?.match(/(?:^|; )sid=([0-9a-f]+)/)?.[1] || "";
    req.user = get(
      "SELECT users.id,name,email,role FROM sessions JOIN users ON users.id=uid WHERE token=? AND expires>?",
      req.token,
      Date.now(),
    );
    next();
  });
  app.get("/image/:key", (req, res) => {
    const url = req.path.replace("/image/", "/api/v1/image/");
    const row = get("SELECT bytes FROM photos WHERE id=?", req.params.key);
    check(
      row &&
        (all("offer").some((x) => x.images.includes(url)) ||
          all("order").some((x) =>
            x.photos.some(
              (p) =>
                p.url === url &&
                (p.state === "public" ||
                  (p.state === "pending" &&
                    [x.owner, x.buyer].includes(req.user?.id))),
            ),
          )),
      "Unavailable",
      404,
    );
    res.type("webp").send(Buffer.from(row.bytes));
  });
  app.get("/state", (req, res) => {
    const user = req.user || null,
      orders = all("order");
    const offers = all("offer")
      .filter((x) => user?.id === x.owner || (!x.paused && x.stock))
      .map(({ phone, ...x }) => {
        const done = orders.filter(
          (o) => o.owner === x.owner && o.status === "confirmed",
        );
        return {
          ...x,
          phone: user?.id === x.owner ? phone : undefined,
          completed: done.length,
          reviews: done
            .filter((o) => o.review)
            .map((o) => ({ ...o.review, offer: o.title, id: o.id })),
          portfolio: done.flatMap((o) =>
            o.photos.filter((p) => p.state === "public"),
          ),
        };
      });
    res.json({
      user,
      messages: user
        ? db
            .prepare(
              `SELECT m.*,u.name,r.data ->> 'title' AS title
        FROM messages m JOIN users u ON u.id=CASE WHEN sender=? THEN recipient ELSE sender END
        JOIN records r ON r.id=m.offer WHERE sender=? OR recipient=? ORDER BY m.id`,
            )
            .all(user.id, user.id, user.id)
        : [],
      offers: examples ? [...offers, ...samples] : offers,
      orders: orders
        .filter((x) => [x.owner, x.buyer].includes(user?.id))
        .reverse(),
    });
  });
  app.post("/:action", async (req, res) => {
    check(
      req.is("application/json") &&
        (!req.headers.origin ||
          new URL(req.headers.origin).host === req.headers.host),
      "Invalid origin",
      403,
    );
    const b = req.body,
      a = req.params.action,
      u = req.user;
    check(b && typeof b === "object");
    if (a === "register" || a === "login") {
      const email = str(b.email).toLowerCase();
      check(
        /^\S+@\S+\.\S+$/.test(email) &&
          typeof b.password === "string" &&
          b.password.length >= 8 &&
          b.password.length <= 128,
        "Enter an email and 8–128 character password",
      );
      let account = get("SELECT * FROM users WHERE email=?", email);
      if (a === "register") {
        check(!account, "Email already registered");
        check(["buyer", "product", "service"].includes(b.role));
        const salt = id();
        run(
          "INSERT INTO users VALUES(?,?,?,?,?,?)",
          id(),
          email,
          str(b.name, 60),
          b.role,
          salt,
          scryptSync(b.password, salt, 64),
        );
        account = get("SELECT * FROM users WHERE email=?", email);
      } else
        check(
          account &&
            timingSafeEqual(
              account.hash,
              scryptSync(b.password, account.salt, 64),
            ),
          "Incorrect email or password",
          401,
        );
      const token = randomBytes(32).toString("hex");
      run(
        "DELETE FROM sessions WHERE token=? OR expires<=?",
        req.token,
        Date.now(),
      );
      run(
        "INSERT INTO sessions VALUES(?,?,?)",
        token,
        account.id,
        Date.now() + 604800000,
      );
      res.cookie("sid", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: req.secure,
        maxAge: 604800000,
      });
      return res.json({ role: account.role });
    }
    check(u, "Sign in first", 401);
    if (a === "logout") {
      run("DELETE FROM sessions WHERE token=?", req.token);
      res.clearCookie("sid");
      return res.json({});
    }
    if (a === "message") {
      const offer = find("offer", b.offer);
      const recipient = offer.owner === u.id ? str(b.to) : offer.owner;
      if (offer.owner === u.id) {
        check(
          get(
            "SELECT id FROM messages WHERE sender=? AND recipient=? AND offer=?",
            recipient,
            u.id,
            offer.id,
          ),
          "No conversation",
          403,
        );
      } else {
        check(
          u.role === "buyer" && !offer.paused && offer.stock > 0,
          "Listing unavailable",
          403,
        );
      }
      run(
        "INSERT INTO messages(offer,sender,recipient,body) VALUES(?,?,?,?)",
        offer.id,
        u.id,
        recipient,
        str(b.body, 1000),
      );
      return res.json({});
    }
    const buffers = [];
    if (a === "offer" || a === "photo") {
      check(u.role !== "buyer", "Provider access only", 403);
      check(
        Array.isArray(b.files) && b.files.length <= (a === "photo" ? 1 : 3),
      );
      for (const f of b.files) buffers.push(await photo(f));
    }
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = act();
      db.exec("COMMIT");
      res.json(result || {});
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
    function act() {
      if (a === "offer" || a === "toggle") {
        check(u.role !== "buyer", "Provider access only", 403);
        const prior = b.id ? find("offer", b.id) : null;
        check(!prior || prior.owner === u.id, "Not your listing", 403);
        if (a === "toggle") {
          check(prior);
          prior.paused = !prior.paused;
          return save("offer", prior);
        }
        check(categories.includes(b.category) && Object.hasOwn(towns, b.town));
        check(
          b.subcategory == null ||
            b.subcategory === "" ||
            groups[b.category].includes(b.subcategory),
          "Invalid subcategory",
        );
        const service = u.role === "service";
        const areas = service || b.delivery ? b.areas : [];
        check(
          Array.isArray(areas) &&
            areas.every((t) => Object.hasOwn(towns, t)) &&
            (areas.length || (!service && b.pickup === true)),
          "Choose coverage or pickup",
        );
        const x = {
          id: prior?.id || id(),
          owner: u.id,
          name: u.name,
          kind: u.role,
          title: str(b.title),
          description: str(b.description, 1200),
          category: b.category,
          subcategory: b.subcategory || "",
          town: b.town,
          areas,
          price: num(b.price, service ? 0 : 1),
          unit: str(b.unit, 30),
          images: buffers.length ? buffers.map(image) : prior?.images || [],
          paused: prior?.paused || false,
          stock: service ? 1 : num(b.stock, 0, 100000),
        };
        if (service) {
          check(
            /^\+?[0-9]{9,15}$/.test(b.phone),
            "Use 9–15 digits for the phone number",
          );
          Object.assign(x, {
            phone: str(b.phone),
            experience: num(b.experience, 0, 960),
            duration: str(b.duration),
            hours: str(b.hours),
          });
        } else
          Object.assign(x, {
            pickup: b.pickup === true,
            delivery: b.delivery === true,
          });
        return save("offer", x);
      }
      if (a === "request") {
        check(u.role === "buyer", "Buyer account required", 403);
        const x = find("offer", b.id),
          service = x.kind === "service";
        check(!x.paused && x.owner !== u.id);
        if (service) {
          const existing = all("order").find(
            (o) =>
              o.offer === x.id &&
              o.buyer === u.id &&
              !["confirmed", "cancelled", "declined"].includes(o.status),
          );
          if (existing) return existing;
        }
        const qty = service ? 1 : num(b.qty, 1, x.stock);
        const method = service ? "service" : b.method;
        check(
          method === "pickup" && !service
            ? x.pickup
            : (service || (method === "delivery" && x.delivery)) &&
                x.areas.includes(b.town),
          "Outside coverage",
        );
        check(b.price === x.price, "Price changed. Refresh and try again.");
        return save("order", {
          id: id(),
          offer: x.id,
          title: x.title,
          kind: x.kind,
          owner: x.owner,
          buyer: u.id,
          provider: x.name,
          customer: u.name,
          contact: u.email,
          phone: x.phone,
          qty,
          method,
          town: method === "pickup" ? x.town : b.town,
          total: x.price * qty,
          status: "pending",
          photos: [],
        });
      }
      const o = find("order", b.id),
        owner = o.owner === u.id,
        buyer = o.buyer === u.id,
        service = o.kind === "service",
        s = o.status;
      check(owner || buyer, "Private transaction", 403);
      if (a === "accept" && owner && s === "pending") {
        if (service) o.scope = str(b.scope, 500);
        else {
          const x = find("offer", o.offer);
          check(
            !x.paused && x.stock >= o.qty,
            "Insufficient stock or paused listing",
          );
          x.stock -= o.qty;
          save("offer", x);
        }
        o.status = "accepted";
      } else if (a === "decline" && owner && s === "pending")
        o.status = "declined";
      else if (
        a === "cancel" &&
        (s === "pending" || (s === "accepted" && !service))
      ) {
        if (s === "accepted") {
          const x = find("offer", o.offer);
          x.stock += o.qty;
          save("offer", x);
        }
        o.status = "cancelled";
      } else if (a === "finish" && owner && s === "accepted")
        o.status = service
          ? "finished"
          : o.method === "pickup"
            ? "ready"
            : "dispatched";
      else if (
        buyer &&
        ["finished", "ready", "dispatched"].includes(s) &&
        a === "confirm"
      )
        o.status = "confirmed";
      else if (a === "dispute" && buyer && s === "finished") {
        o.issue = str(b.issue, 500);
        o.status = "disputed";
      } else if (a === "review" && buyer && s === "confirmed" && !o.review)
        o.review = { stars: num(b.stars, 1, 5), text: str(b.text, 600) };
      else if (a === "report" && owner && o.review) o.reported = true;
      else if (
        a === "photo" &&
        owner &&
        service &&
        s === "confirmed" &&
        buffers.length &&
        o.photos.length < 10
      )
        o.photos.push({ url: image(buffers[0]), state: "pending" });
      else if (["approve", "withdraw"].includes(a)) {
        const p = o.photos.find((p) => p.url === b.url);
        check(p && (a === "withdraw" || (buyer && p.state === "pending")));
        p.state = a === "approve" ? "public" : "withdrawn";
      } else check(false, "Action unavailable for this account or status", 409);
      return save("order", o);
    }
  });
  app.post("/portfolio/report", (req, res) => {
    check(req.is("application/json"));
    const o = all("order").find((o) =>
      o.photos.some((p) => p.url === req.body.url && p.state === "public"),
    );
    check(o);
    o.photos.find((p) => p.url === req.body.url).state = "reported";
    save("order", o);
    res.json({});
  });
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
      error:
        err.status === 413
          ? "Photo files too large"
          : err.status && err.status < 500
            ? err.message
            : "Server error",
    });
  });
  return app;
}
