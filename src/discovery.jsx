import React, { useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { categories, groups } from "./catalog";

export function SearchBar({ q, Q, town, show, results, open, jump }) {
  const [focused, setFocused] = useState(false);
  return (
    <form
      role="search"
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setFocused(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        setFocused(false);
        e.currentTarget.querySelector("input").blur();
        jump();
      }}
    >
      <Search className="glass" />
      <input
        aria-label="Search"
        type="search"
        value={q}
        placeholder="Search cars, phones, houses and more…"
        onFocus={() => setFocused(true)}
        onChange={(e) => {
          Q(e.target.value);
          setFocused(true);
        }}
      />
      <button type="button" className="location" onClick={() => show("town")}>
        <MapPin />
        {town}
        <ChevronDown />
      </button>
      <button aria-label="Search listings" className="primary">
        Search
      </button>
      {focused && q.trim() && (
        <div className="suggestions">
          {results.slice(0, 4).map((o) => (
            <button
              type="button"
              key={o.id}
              onClick={() => {
                setFocused(false);
                open(o);
              }}
            >
              {o.images[0] && <img src={o.images[0]} alt="" />}
              <span>
                {o.title}
                <small>
                  {o.town} · {o.category}
                </small>
              </span>
            </button>
          ))}
          <button>
            {results.length
              ? "See all " + results.length + " matches"
              : "No matches · review filters"}
            <ArrowRight />
          </button>
        </div>
      )}
    </form>
  );
}
export function Directory({ pick, icons }) {
  const [term, setTerm] = useState("");
  const matched = categories.filter((c) =>
    [c, ...groups[c]].some((s) =>
      s.toLowerCase().includes(term.trim().toLowerCase()),
    ),
  );
  return (
    <>
      <h2>All categories</h2>
      <input
        type="search"
        autoFocus
        aria-label="Search categories"
        placeholder="Try plumbing or phones"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <div className="directory">
        <button onClick={() => pick("")}>
          Browse everything <ArrowRight />
        </button>
        {matched.map((c) => {
          const Icon = icons[categories.indexOf(c)] || icons.at(-1);
          return (
            <div key={c}>
              <button onClick={() => pick(c)}>
                <Icon />
                {c}
                <ChevronRight />
              </button>
              <div className="row">
                {groups[c].map((s) => (
                  <button key={s} onClick={() => pick(c, s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {!matched.length && (
          <p>No categories match. Try a different keyword.</p>
        )}
      </div>
    </>
  );
}
export function FilterPanel({ values, apply, kind, town }) {
  const [draft, set] = useState(values);
  const update = (key) => (e) => set({ ...draft, [key]: e.target.value });
  const invalid = draft.min && draft.max && +draft.min > +draft.max;
  return (
    <>
      <h2>Filter listings</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!invalid) apply(draft);
        }}
      >
        <label>
          Availability in {town}
          <select
            value={draft.method || ""}
            onChange={(e) =>
              set({ ...draft, method: e.target.value, min: "", max: "" })
            }
          >
            <option value="">Any method</option>
            {kind !== "service" && (
              <>
                <option>Pickup</option>
                <option>Delivery</option>
              </>
            )}
            {kind !== "product" && <option>Request a quote</option>}
          </select>
        </label>
        {draft.method !== "Request a quote" && (
          <>
            <div className="range">
              {["min", "max"].map((k) => (
                <label key={k}>
                  {k === "min" ? "Min price (LKR)" : "Max price (LKR)"}
                  <input
                    type="number"
                    min="0"
                    placeholder={k === "min" ? "0" : "No limit"}
                    value={draft[k] || ""}
                    onChange={update(k)}
                  />
                </label>
              ))}
            </div>
            {invalid ? (
              <p role="alert">Maximum price must be at least the minimum.</p>
            ) : (
              <p>A price range excludes quotes.</p>
            )}
          </>
        )}
        <div className="row">
          <button className="primary" disabled={!!invalid}>
            Apply filters
          </button>
          <button type="button" onClick={() => apply({ sub: values.sub })}>
            Reset filters
          </button>
        </div>
      </form>
    </>
  );
}
