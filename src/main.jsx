import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  MapPin,
  Store,
  Heart,
  X,
  Navigation,
  Package,
  Wrench,
  ShoppingBag,
  Carrot,
  CakeSlice,
  Armchair,
  Shirt,
  Leaf,
  Zap,
  Palette,
  LayoutGrid,
  Ellipsis,
  ArrowUpDown,
  Phone,
  Copy,
  Car,
  Monitor,
  House,
  BookOpen,
  Sparkles,
  Plus,
  ChevronRight,
  SlidersHorizontal,
  UserRound,
  Moon,
  Sun,
  Search,
  MessageCircle,
  Megaphone,
  Menu,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import "./emerald.css";
import { Inbox, CategoryStrip } from "./market";
import {
  groups,
  matchesFilters,
  towns,
  categories,
  distance,
  nearby,
} from "./catalog";
import { SearchBar, Directory, FilterPanel } from "./discovery";
const names = Object.keys(towns),
  icons = [
    Carrot,
    Wrench,
    CakeSlice,
    Armchair,
    Shirt,
    Leaf,
    Zap,
    Palette,
    Monitor,
    Car,
    House,
    BookOpen,
    Sparkles,
    ...Array(categories.length - 13).fill(Ellipsis),
  ];
const price = (x) =>
  x ? "Rs. " + x.toLocaleString("en-US") : "Request a quote";
const read = (file) =>
  new Promise((resolve, reject) => {
    let reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
async function api(path, data) {
  const res = await fetch(
    "/api/v1/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const json = await res.json();
  if (!res.ok) throw Error(json.error);
  return json;
}
function Field({ label, options, ...p }) {
  return (
    <label>
      {label}
      {options ? (
        <select required {...p}>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : (
        <input required {...p} />
      )}
    </label>
  );
}
function Popup({ close, children }) {
  useEffect(() => {
    const d = document.querySelector("dialog");
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <button className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}
function Travel({ town, choose }) {
  const [district, D] = state(towns[town][0]),
    [msg, M] = state("");
  return (
    <>
      <h2>Choose your location</h2>
      <p>
        Distances use approximate town centres. Your coordinates stay on this
        device.
      </p>
      <button
        className="outline"
        onClick={() => {
          M("Locating…");
          navigator.geolocation?.getCurrentPosition(
            ({ coords: c }) => {
              const km = (t) =>
                distance([0, c.latitude, c.longitude], towns[t]);
              const t = names.slice().sort((a, b) => km(a) - km(b))[0];
              if (km(t) > 25) M("No pilot town nearby. Choose a town below.");
              else choose(t);
            },
            () => M("Location unavailable. Choose your town below."),
            { timeout: 8000 },
          );
        }}
      >
        <Navigation /> Use my location
      </button>
      {msg}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          choose(e.target.town.value);
        }}
      >
        <Field
          label="District"
          options={[...new Set(names.map((n) => towns[n][0]))]}
          value={district}
          onChange={(e) => D(e.target.value)}
        />
        <Field
          label="Town"
          key={district}
          options={names.filter((n) => towns[n][0] === district)}
          defaultValue={town}
          name="town"
        />
        <button className="primary">Apply location</button>
      </form>
    </>
  );
}
function Contact({ phone }) {
  return (
    <div className="row">
      <a href={"tel:" + phone}>
        <Phone /> {phone}
      </a>
      <button onClick={() => navigator.clipboard.writeText(phone)}>
        <Copy /> Copy
      </button>
    </div>
  );
}
function Picture({ x }) {
  return x.images.length ? (
    <img className="cover" src={x.images[0]} alt={x.title} />
  ) : (
    <div className="placeholder">
      <Store size={52} />
    </div>
  );
}
function Detail({ x, u, run, town, show, go, orders }) {
  const [qty, Q] = state(1),
    [method, F] = state(x.pickup ? "pickup" : "delivery"),
    [call, C] = state(false);
  const service = x.kind === "service",
    covered = x.areas.includes(town),
    open = orders.find(
      (o) =>
        o.offer === x.id &&
        !["confirmed", "cancelled", "declined"].includes(o.status),
    );
  return (
    <>
      <Picture x={x} />
      <div className="row">
        {x.images.slice(1).map((url) => (
          <a href={url} key={url} target="_blank">
            <img src={url} width="95" />
          </a>
        ))}
      </div>
      <h2>{x.title}</h2>
      <strong>
        {price(x.price)} {x.price ? " / " + x.unit : ""}
      </strong>
      <p>{x.description}</p>
      <h3>
        {x.name} · {x.town}
      </h3>
      <p>
        {x.reviews.length
          ? "★ " +
            (
              x.reviews.reduce((n, r) => n + r.stars, 0) / x.reviews.length
            ).toFixed(1) +
            " (" +
            x.reviews.length +
            " reviews)"
          : "New provider"}{" "}
        · {x.completed} confirmed {service ? "jobs" : "orders"}
      </p>
      {service ? (
        <p>
          {x.experience} months of experience (self-reported)
          <br />
          {x.hours} · Usually {x.duration}
          <br />
          Serves {x.areas.join(", ")}
        </p>
      ) : (
        <p>
          {x.stock} available · {x.pickup ? "Pickup in " + x.town : ""}{" "}
          {x.delivery ? " · Delivery to " + x.areas.join(", ") : ""}
        </p>
      )}
      {x.sample ? (
        <p className="notice">
          Sample listing for browsing only. Register as a provider to publish a
          live offer for free.
        </p>
      ) : !u ? (
        <button className="primary" onClick={() => show("login")}>
          Sign in to {service ? "call provider" : "order"}
        </button>
      ) : u.role !== "buyer" ? (
        <button className="outline" onClick={() => go("/provider")}>
          Provider dashboard
        </button>
      ) : service ? (
        open ? (
          <Contact phone={open.phone} />
        ) : !covered ? (
          <p>Outside service area</p>
        ) : !call ? (
          <button className="primary" onClick={() => C(true)}>
            <Phone /> Call provider
          </button>
        ) : (
          <>
            <p>
              We’ll send a job request to {x.name} with your name and email,
              then open your dialler. You can also copy the number here.
            </p>
            <button
              className="primary"
              onClick={() =>
                run("request", { id: x.id, price: x.price, town }, (o) => {
                  location.href = "tel:" + o.phone;
                })
              }
            >
              Request and call
            </button>
          </>
        )
      ) : (
        <>
          <Field
            label="Quantity"
            type="number"
            min="1"
            max={x.stock}
            value={qty}
            onChange={(e) => Q(e.target.value)}
          />
          <Field
            label="Fulfilment"
            options={[
              x.pickup && "pickup",
              x.delivery && covered && "delivery",
            ].filter(Boolean)}
            value={method}
            onChange={(e) => F(e.target.value)}
          />
          <p>
            Pay {price(x.price * qty)} directly to the seller. Your name and
            email will be shared.
          </p>
          <button
            disabled={!covered && !x.pickup}
            className="primary"
            onClick={() =>
              run(
                "request",
                { id: x.id, qty: +qty, method, town, price: x.price },
                () => go("/buyer"),
              )
            }
          >
            Request order
          </button>
        </>
      )}
      {x.portfolio.map((p) => (
        <section key={p.url}>
          <img className="cover" src={p.url} />
          <button onClick={() => run("portfolio/report", p)}>
            Report photo
          </button>
        </section>
      ))}
      {x.reviews.map((r) => (
        <p key={r.id}>
          ★ {r.stars} · {r.offer}
          <br />
          {r.text}
        </p>
      ))}
    </>
  );
}
function Editor({ x = {}, u, run, close, town }) {
  const service = u.role === "service",
    [draft, set] = state(null),
    [group, G] = state(x.category || categories[0]);
  const fields = (label, key, props = {}) => (
    <Field label={label} name={key} defaultValue={x[key]} {...props} />
  );
  return (
    <>
      <h2>
        {draft ? "Preview" : x.id ? "Edit" : "New"} {u.role}
      </h2>
      <form
        hidden={!!draft}
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.target),
            v = Object.fromEntries(data),
            files = data.getAll("files").filter((f) => f.size);
          if (
            files.length > 3 ||
            files.reduce((t, f) => t + f.size, 0) > 6000000
          )
            return alert("Choose up to 3 photos totalling 6 MB or less.");
          set({
            ...v,
            id: x.id,
            files: await Promise.all(files.map(read)),
            areas: data.getAll("areas"),
            price: +v.price || 0,
            stock: +v.stock,
            experience: +v.experience,
            pickup: !!v.pickup,
            delivery: !!v.delivery,
          });
        }}
      >
        {fields("Title", "title")}
        {fields("Category", "category", {
          options: categories,
          onChange: (e) => G(e.target.value),
        })}
        {groups[group].length > 0 && (
          <label>
            Subcategory
            <select
              key={group}
              name="subcategory"
              defaultValue={group === x.category ? x.subcategory : ""}
            >
              <option value="">General</option>
              {groups[group].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        {fields("Description", "description", { maxLength: 1200 })}
        {fields(
          service ? "Fee in LKR (0 for quote)" : "Price in LKR",
          "price",
          { type: "number", min: service ? 0 : 1 },
        )}
        {fields("Unit", "unit", { placeholder: service ? "visit" : "kg" })}
        {fields(service ? "Work base" : "Town", "town", {
          options: names,
          defaultValue: x.town || town,
        })}
        {service ? (
          <>
            {fields("Experience in months", "experience", {
              type: "number",
              min: 0,
            })}
            {fields("Availability", "hours")}
            {fields("Typical duration", "duration")}
            {fields("Contact number", "phone", { type: "tel" })}
          </>
        ) : (
          <>
            {fields("Available quantity (0 for sold out)", "stock", {
              type: "number",
              min: 0,
            })}
            <label>
              <input
                name="pickup"
                type="checkbox"
                defaultChecked={x.pickup ?? true}
              />{" "}
              Pickup
            </label>
            <label>
              <input
                name="delivery"
                type="checkbox"
                defaultChecked={x.delivery}
              />{" "}
              Delivery
            </label>
          </>
        )}
        <details>
          <summary>
            {service ? "Areas served" : "Delivery areas"} · choose towns
          </summary>
          {names.map((n) => (
            <label key={n}>
              <input
                value={n}
                type="checkbox"
                name="areas"
                defaultChecked={(x.areas || [town]).includes(n)}
              />{" "}
              {n}
            </label>
          ))}
        </details>
        <Field
          label="Replace photos (up to 3, total 6 MB)"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          name="files"
          multiple
          required={false}
        />
        <button className="primary">Preview</button>
      </form>
      {draft && (
        <>
          <Picture
            x={{
              ...draft,
              images: draft.files.length ? draft.files : x.images || [],
            }}
          />
          <h3>{draft.title}</h3>
          <p>{draft.description}</p>
          <p>
            {price(draft.price)} / {draft.unit} · {draft.town} ·{" "}
            {draft.category}
          </p>
          <p>
            {service
              ? draft.hours + " · " + draft.duration
              : draft.stock + " available"}{" "}
            {service || draft.delivery ? draft.areas.join(", ") : ""}
          </p>
          <div className="row">
            <button onClick={() => set(null)}>Edit</button>
            <button
              className="primary"
              onClick={() => run("offer", draft, close)}
            >
              {x.id ? "Save changes" : "Publish for free"}
            </button>
          </div>
        </>
      )}
    </>
  );
}
function Order({ o, u, run }) {
  const service = o.kind === "service",
    buyer = u.role === "buyer",
    s = o.status;
  const action = (a, label, data = {}) => (
    <button
      type="button"
      className="outline"
      onClick={() => run(a, { id: o.id, ...data })}
    >
      {label}
    </button>
  );
  const submit = (a, transform) => (e) => {
    e.preventDefault();
    run(a, { id: o.id, ...transform(e.target) });
  };
  return (
    <article>
      <small>{o.id}</small>
      <h3>
        {o.title} · {s}
      </h3>
      <p>
        {buyer ? o.provider : o.customer + " · " + o.contact} · {o.town}
      </p>
      {service ? (
        <>
          <Contact phone={o.phone} />
          <p>
            {o.scope || o.hours} {o.issue}
          </p>
        </>
      ) : (
        <p>
          {o.qty} × {o.method} · {price(o.total)}
        </p>
      )}
      {!buyer && s === "pending" && (
        <form onSubmit={submit("accept", (f) => ({ scope: f.scope?.value }))}>
          {service && <Field name="scope" label="Agreed work" />}
          <div className="row">
            <button className="primary">Accept</button>
            {action("decline", "Decline")}
          </div>
        </form>
      )}
      <div className="row">
        {((buyer && s === "pending") || (s === "accepted" && !service)) &&
          action("cancel", "Cancel")}
        {!buyer &&
          s === "accepted" &&
          action(
            "finish",
            service
              ? "Mark finished"
              : o.method === "pickup"
                ? "Ready for pickup"
                : "Dispatched",
          )}
        {buyer &&
          ["ready", "finished", "dispatched"].includes(s) &&
          action("confirm", service ? "Confirm completion" : "Confirm receipt")}
      </div>
      {buyer && s === "finished" && (
        <form onSubmit={submit("dispute", (f) => ({ issue: f.issue.value }))}>
          <Field label="Describe an issue" name="issue" />
          <button>Raise issue</button>
        </form>
      )}
      {o.review ? (
        <>
          <p>
            ★ {o.review.stars} · {o.review.text}
          </p>
          {!buyer &&
            (o.reported ? "Reported" : action("report", "Report review"))}
        </>
      ) : (
        buyer &&
        s === "confirmed" && (
          <form
            onSubmit={submit("review", (f) => ({
              stars: +f.stars.value,
              text: f.feedback.value,
            }))}
          >
            <Field label="Stars" name="stars" options={[5, 4, 3, 2, 1]} />
            <Field name="feedback" label="Your review" />
            <button className="primary">Submit review</button>
          </form>
        )
      )}
      {service && s === "confirmed" && (
        <>
          {!buyer && (
            <Field
              label="Add work photos without faces, addresses or private details"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file && file.size <= 6000000)
                  run("photo", { id: o.id, files: [await read(file)] });
                else alert("Select a photo under 6 MB");
              }}
            />
          )}
          {o.photos.map((p) => (
            <section key={p.url}>
              <p>Photo · {p.state}</p>
              {["pending", "public"].includes(p.state) && (
                <>
                  <img className="cover" src={p.url} />
                  {buyer &&
                    p.state === "pending" &&
                    action("approve", "Approve public display", p)}
                  {action("withdraw", "Withdraw", p)}
                </>
              )}
            </section>
          ))}
        </>
      )}
    </article>
  );
}

function App() {
  const [dark, setDark] = state(localStorage.theme === "dark"),
    [notice, setNotice] = state(!sessionStorage.dismiss),
    [thread, setThread] = state(null);
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);
  const [db, update] = state({ offers: [], orders: [] }),
    { user: u, offers, orders } = db;
  const [path, P] = state(location.pathname),
    [modal, M] = state(""),
    [item, I] = state(null),
    [town, T] = state(localStorage.town || "Kelaniya"),
    [kind, K] = state(""),
    [cat, A] = state(""),
    [q, Q] = state(""),
    [wide, W] = state(false),
    [sort, S] = state("Nearest first"),
    [error, E] = state(""),
    [saved, H] = state(JSON.parse(localStorage.saved || "[]")),
    [likes, L] = state(false),
    [filters, F] = state({}),
    [busy, B] = state(false);
  const x = offers.find((o) => o.id === item),
    buyer = u?.role === "buyer",
    dash = buyer ? "/buyer" : "/provider",
    home = path === "/",
    mine = offers.filter((o) => u && o.owner === u.id);
  const refresh = () => api("state").then(update);
  useEffect(() => {
    refresh().catch((e) => E(e.message));
    window.onpopstate = () => {
      P(location.pathname);
      M("");
    };
    window.addEventListener("focus", () => refresh().catch(() => {}));
  }, []);
  useEffect(() => {
    if (modal !== "inbox") return;
    const timer = setInterval(() => refresh().catch(() => {}), 5000);
    return () => clearInterval(timer);
  }, [modal]);
  function inbox(t = null) {
    if (!u) return show("login");
    setThread(t);
    show("inbox");
    refresh().catch((e) => E(e.message));
  }
  function show(m) {
    E("");
    M(m);
  }
  function close() {
    show("");
    I(null);
  }
  function go(p) {
    close();
    history.pushState({}, "", p);
    P(p);
    window.scrollTo(0, 0);
  }
  async function run(a, data = {}, after = () => {}) {
    if (busy) return;
    B(true);
    E("");
    try {
      const res = await api(a, data);
      await refresh();
      after(res);
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  function filter(k) {
    K(k);
    F({});
    S("Nearest first");
    A("");
    Q("");
    W(false);
    L(false);
    go("/");
  }
  const results = nearby(offers, town, q, cat, kind, wide).filter(
    (o) => (!likes || saved.includes(o.id)) && matchesFilters(o, filters, town),
  );
  if (sort === "Price: low to high")
    results.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  if (sort === "Price: high to low") results.sort((a, b) => b.price - a.price);
  if (sort === "Most reviewed")
    results.sort((a, b) => b.reviews.length - a.reviews.length);
  const jump = () =>
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });

  const open = (o) => {
    I(o.id);
    show("detail");
  };
  function pick(c, sub = "") {
    if (!home) go("/");
    A(c);
    Q("");
    F({ sub });
    W(false);
    L(false);
    K("");
    close();
    requestAnimationFrame(jump);
  }
  function shortcut(i) {
    const names = [
      "Vehicles",
      "Property",
      "Phones",
      "Women's",
      "Services",
      "Computers",
      "Jobs",
      "Men's",
      "Beauty",
      "Luxury",
      "Food & drinks",
      "Photography",
      "Furniture",
      "Accessories",
      "Appliances",
      "Car Services",
      "Kids",
      "Health",
      "Sports",
      "Audio",
      "Tickets",
      "Education",
      "Hobbies",
      "Lifestyle",
      "Business",
      "Toys",
      "Agriculture",
    ];
    if (i === 4) return browse("service");
    const sub = names[i],
      parent = categories.find((c) => groups[c].includes(sub));
    pick(parent || sub, parent ? sub : "");
  }
  function list() {
    if (!u) return show("provider");
    if (buyer) return show("switch");
    go("/provider");
    show("edit");
  }
  function favorites() {
    filter("");
    W(true);
    L(true);
    requestAnimationFrame(jump);
  }
  function browse(kind = "") {
    filter(kind);
    requestAnimationFrame(jump);
  }
  function search() {
    filter("");
    requestAnimationFrame(() =>
      document.querySelector(".search input")?.focus(),
    );
  }
  const nav = ["", "product", "service"].map((k, i) => (
    <button
      key={k}
      aria-pressed={kind === k}
      onClick={() => {
        K(k);
        F({ ...filters, method: "" });
        close();
      }}
    >
      {["All", "Products", "Services"][i]}
    </button>
  ));
  const applied = [
    filters.sub || cat,
    filters.method,
    filters.min && "From Rs. " + filters.min,
    filters.max && "Up to Rs. " + filters.max,
    q.trim() && "“" + q.trim() + "”",
    wide && "All towns",
    likes && "Saved",
  ].filter(Boolean);
  const choice = (label, m, Icon) => (
    <button className="choice" onClick={() => show(m)}>
      <Icon />
      {label}
      <ArrowRight />
    </button>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="logo" onClick={() => filter("")}>
            <img src="/mark.svg" />
            Puluwan<span>.LK</span>
          </button>

          <nav className="links">
            <button onClick={() => browse()}>All Ads</button>
            <button onClick={favorites}>
              <Heart />
              Saved
            </button>
            {["Vehicles", "Property", "Fashion", "Electronics", "Luxury"].map(
              (c) => (
                <button key={c} onClick={() => pick(c)}>
                  {c}
                </button>
              ),
            )}
            <button onClick={() => browse("service")}>Services</button>
          </nav>
          <div className="row account">
            <button aria-label="Search ads" onClick={search}>
              <Search />
            </button>
            <button aria-label="Switch theme" onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            {u && (
              <button aria-label="Inbox" onClick={() => inbox()}>
                <MessageCircle />
              </button>
            )}
            {u ? (
              <>
                <button className="primary" onClick={() => go(dash)}>
                  Dashboard
                </button>
                <button
                  className="signout"
                  onClick={() => run("logout", {}, () => filter(""))}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => show("login")}>Login</button>
                <button className="register" onClick={() => show("register")}>
                  Register
                </button>
              </>
            )}
            <button className="primary post" onClick={list}>
              <Plus />
              Post Ads
            </button>
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => show("menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && !modal && <p role="alert">{error}</p>}
        {home ? (
          <>
            {notice && (
              <div id="notice">
                <Megaphone />
                <b>Post your ads for free!</b>
                <span>Reach buyers across Sri Lanka with Puluwan.LK.</span>
                <button onClick={list}>
                  Post now <ArrowRight />
                </button>
                <button
                  aria-label="Dismiss"
                  onClick={() => {
                    sessionStorage.dismiss = "1";
                    setNotice(false);
                  }}
                >
                  <X />
                </button>
              </div>
            )}
            <div className="sky">
              <h1>
                Sri Lanka’s Marketplace.
                <br />
                <span>Buy, Sell, Rent &amp; Find.</span>
              </h1>
              <p>
                Anything near you — cars, property, phones, jobs and services
                from real people and trusted dealers.
              </p>
              <SearchBar {...{ q, Q, town, show, results, open, jump }} />
              <div className="popular">
                <b>Popular:</b>
                {[
                  "Vehicles",
                  "Property",
                  "Phones",
                  "Women's",
                  "Services",
                  "Computers",
                ].map((c, i) => (
                  <button key={c} onClick={() => shortcut(i)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <CategoryStrip
              shortcut={shortcut}
              directory={() => show("directory")}
            />
            <div className="section" id="results">
              <h2>
                {likes
                  ? "Saved listings"
                  : q.trim()
                    ? "Search results"
                    : wide
                      ? "All towns"
                      : "Nearby listings"}
              </h2>
              <div className="tabs">{nav}</div>
              <button
                className="outline filter"
                onClick={() => show("filters")}
              >
                <SlidersHorizontal />
                Filters
              </button>
              <label className="sort">
                <ArrowUpDown />
                <select
                  aria-label="Sort"
                  value={sort}
                  onChange={(e) => S(e.target.value)}
                >
                  {[
                    "Nearest first",
                    "Price: low to high",
                    "Price: high to low",
                    "Most reviewed",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            {!!applied.length && (
              <div className="row chips">
                {applied.map((v, i) => (
                  <span key={i}>{v}</span>
                ))}
                <button onClick={() => filter("")}>
                  Clear all <X />
                </button>
              </div>
            )}
            <div className="grid">
              {results.map((o) => (
                <article className="card" key={o.id}>
                  <button className="open" onClick={() => open(o)}>
                    <Picture x={o} />
                    <span className={"tag " + o.kind}>
                      {o.kind === "product" ? <Package /> : <Wrench />}
                      {o.kind}
                    </span>
                    <h3>{o.title}</h3>
                    <small>
                      <MapPin />
                      {o.town} · approx. {o.km.toFixed(1)} km
                    </small>
                    <strong>
                      {price(o.price)}{" "}
                      {o.price > 0 && <small>/ {o.unit}</small>}
                    </strong>
                  </button>
                  <button
                    aria-label={"Save " + o.title}
                    className="heart"
                    onClick={() => {
                      const next = saved.includes(o.id)
                        ? saved.filter((v) => v !== o.id)
                        : [...saved, o.id];
                      H(next);
                      localStorage.saved = JSON.stringify(next);
                    }}
                  >
                    <Heart fill={saved.includes(o.id) ? "#008760" : "none"} />
                  </button>
                </article>
              ))}
            </div>
            {!results.length && (
              <section>
                <h3>
                  {likes ? "No saved matches" : "No matches in this area"}
                </h3>
                <div className="row">
                  {!wide && !likes && (
                    <button className="outline" onClick={() => W(true)}>
                      Search all towns
                    </button>
                  )}
                  <button className="primary" onClick={() => filter("")}>
                    Clear filters
                  </button>
                </div>
              </section>
            )}
          </>
        ) : !u || dash !== path ? (
          <section>
            <h2>
              {path === "/provider" ? "Provider portal" : "Buyer dashboard"}
            </h2>
            {u ? (
              <>
                <p>This area requires a different account.</p>
                <button className="primary" onClick={() => go(dash)}>
                  My dashboard
                </button>
              </>
            ) : (
              <>
                <p>
                  Sign in to access your workspace or create a free account.
                </p>
                <div className="row">
                  <button className="primary" onClick={() => show("login")}>
                    Sign in
                  </button>
                  <button
                    onClick={() =>
                      show(path === "/provider" ? "provider" : "buyer")
                    }
                  >
                    Register
                  </button>
                </div>
              </>
            )}
          </section>
        ) : (
          <>
            <h2>
              {buyer
                ? "Buyer"
                : u.role === "service"
                  ? "Service provider"
                  : "Product provider"}{" "}
              dashboard
            </h2>
            <p>
              {u.name} · {u.email}
            </p>
            {!buyer && (
              <>
                <button className="primary" onClick={() => show("edit")}>
                  + Add {u.role}
                </button>
                <div className="grid">
                  {mine.map((o) => (
                    <article key={o.id}>
                      <Picture x={o} />
                      <h3>{o.title}</h3>
                      <p>
                        {o.paused
                          ? "Paused"
                          : !o.stock
                            ? "Sold out"
                            : "Published"}{" "}
                        · {o.completed} confirmed
                      </p>
                      <div className="row">
                        <button
                          onClick={() => {
                            I(o.id);
                            show("edit");
                          }}
                        >
                          Edit
                        </button>
                        <button onClick={() => run("toggle", { id: o.id })}>
                          {o.paused ? "Resume" : "Pause"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
            {(buyer ? ["product", "service"] : [u.role]).map((k) => (
              <section key={k}>
                <h2>
                  {k === "product" ? "Product orders" : "Service requests"}
                </h2>
                {!orders.some((o) => o.kind === k) && <p>No requests yet.</p>}
                <div className="transactions">
                  {orders
                    .filter((o) => o.kind === k)
                    .map((o) => (
                      <Order key={o.id} {...{ o, u, run }} />
                    ))}
                </div>
              </section>
            ))}
          </>
        )}
      </main>
      <footer className="wrap">
        <button className="logo" onClick={() => filter("")}>
          <img src="/mark.svg" />
          Puluwan<span>.LK</span>
        </button>
        <button onClick={() => browse()}>All Ads</button>
        <button onClick={list}>Post Ads</button>
        <button onClick={() => inbox()}>Inbox &amp; Chat</button>
        <button onClick={() => go("/provider")}>Provider portal</button>
      </footer>
      <nav className="dock" aria-label="Mobile shortcuts">
        <button onClick={() => filter("")}>
          <House />
          Home
        </button>
        <button
          onClick={() => {
            if (!home) go("/");
            show("directory");
          }}
        >
          <LayoutGrid />
          Categories
        </button>
        <button onClick={list}>
          <Plus />
          Free
        </button>
        <button onClick={favorites}>
          <Heart />
          Saved
        </button>
        <button onClick={() => (u ? go(dash) : show("login"))}>
          <UserRound />
          Account
        </button>
      </nav>
      {modal && (
        <Popup close={close} key={modal}>
          {modal === "inbox" && u ? (
            <Inbox
              {...{ u, thread, setThread, run, busy }}
              messages={db.messages || []}
            />
          ) : modal === "directory" ? (
            <Directory {...{ icons, pick }} />
          ) : modal === "filters" ? (
            <FilterPanel
              values={filters}
              kind={kind}
              town={town}
              apply={(v) => {
                F(v);
                close();
                requestAnimationFrame(jump);
              }}
            />
          ) : modal === "switch" ? (
            <>
              <h2>List as a provider</h2>
              <p>
                You're signed in as a buyer. Sign out to use a provider account
                or register a new one.
              </p>
              <button
                className="primary"
                onClick={() => run("logout", {}, () => show("provider"))}
              >
                Sign out and continue
              </button>
            </>
          ) : modal === "town" ? (
            <Travel
              town={town}
              choose={(v) => {
                T(v);
                localStorage.town = v;
                W(false);
                close();
              }}
            />
          ) : modal === "menu" ? (
            <>
              <h2>Menu</h2>
              <button onClick={() => browse()}>All Ads</button>
              <button onClick={() => show("directory")}>All categories</button>
              <button onClick={favorites}>Saved ads</button>
              <button onClick={() => inbox()}>Inbox &amp; Chat</button>
              {u ? (
                <button onClick={() => run("logout", {}, () => filter(""))}>
                  Sign out
                </button>
              ) : (
                <button onClick={() => show("register")}>Create account</button>
              )}
              <button onClick={list}>Post Ads</button>
              <button onClick={() => go("/provider")}>Provider portal</button>
            </>
          ) : modal === "edit" ? (
            <Editor {...{ x, u, town, run, close }} />
          ) : modal === "detail" ? (
            x ? (
              <>
                <Detail {...{ x, u, town, run, show, go, orders }} />
                {buyer && !x.sample && (
                  <button
                    className="outline"
                    onClick={() =>
                      inbox({
                        offer: x.id,
                        to: x.owner,
                        name: x.name,
                        title: x.title,
                      })
                    }
                  >
                    <MessageCircle />
                    Message provider
                  </button>
                )}
              </>
            ) : (
              "Listing unavailable"
            )
          ) : modal === "register" ? (
            <>
              <h2>Register for free</h2>
              {choice("Buyer", "buyer", ShoppingBag)}
              {choice("Provider", "provider", Store)}
            </>
          ) : modal === "provider" ? (
            <>
              <h2>What do you offer?</h2>
              {choice("Product provider", "product", Package)}
              {choice("Service provider", "service", BriefcaseBusiness)}
              <button onClick={() => show("login")}>
                Already a provider? Sign in
              </button>
            </>
          ) : (
            <>
              <h2>
                {modal === "login"
                  ? "Sign in"
                  : modal === "buyer"
                    ? "Buyer registration"
                    : modal === "product"
                      ? "Product provider"
                      : "Service provider"}
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(
                    modal === "login" ? "login" : "register",
                    {
                      ...Object.fromEntries(new FormData(e.target)),
                      role: modal,
                    },
                    (r) =>
                      r.role === "buyer"
                        ? x
                          ? show("detail")
                          : go("/buyer")
                        : go("/provider"),
                  );
                }}
              >
                {modal !== "login" && (
                  <Field
                    label={
                      modal === "buyer"
                        ? "Name"
                        : "Public business or provider name"
                    }
                    name="name"
                  />
                )}
                <Field label="Email" type="email" name="email" />
                <Field
                  label="Password (8+ characters)"
                  name="password"
                  type="password"
                  minLength={8}
                />
                <button className="primary" disabled={busy}>
                  {modal === "login" ? "Sign in" : "Create account"}
                </button>
              </form>
              <button
                onClick={() => show(modal === "login" ? "register" : "login")}
              >
                {modal === "login" ? "Register for free" : "Sign in instead"}
              </button>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </Popup>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
