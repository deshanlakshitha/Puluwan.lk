import React, { useState, useRef, useEffect } from "react";
export function CategoryStrip({ shortcut, directory }) {
  const [page, setPage] = useState(0),
    rail = useRef(null);
  const labels =
    "Vehicles|Property|Phones|Women's|Services|Computers|Jobs|Men's|Beauty|Luxury|Food|Photography|Home Living|Accessories|Appliances|Car Services|Kids|Health|Sports|Audio|Tickets|Education|Hobbies|Lifestyle|Business|Toys|Agriculture".split(
      "|",
    );
  return (
    <>
      <div
        id="categories"
        ref={rail}
        onScroll={() =>
          setPage(
            Math.round(rail.current.scrollLeft / rail.current.clientWidth),
          )
        }
      >
        {[0, 12, 24].map((start) => (
          <div key={start}>
            {labels.slice(start, start + 12).map((name, j) => (
              <button key={name} onClick={() => shortcut(start + j)}>
                <img alt="" src={"/" + (start + j) + ".png"} />
                {name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="pages">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            className={page === i ? "current" : ""}
            aria-label={"Category page " + (i + 1)}
            onClick={() =>
              rail.current.scrollTo({
                left: rail.current.clientWidth * i,
                behavior: "smooth",
              })
            }
          />
        ))}
        <button onClick={directory}>View all</button>
      </div>
    </>
  );
}
export function Inbox({ messages, u, thread, setThread, run, busy }) {
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, thread]);
  const conversations = new Map();
  for (const m of messages) {
    const to = m.sender === u.id ? m.recipient : m.sender;
    conversations.set(m.offer + to, { ...m, to });
  }
  if (!thread)
    return (
      <>
        <h2>Inbox &amp; Chat</h2>
        {!messages.length && <p>No conversations yet.</p>}
        {[...conversations.values()]
          .sort((a, b) => b.id - a.id)
          .map((t) => (
            <button className="choice" key={t.id} onClick={() => setThread(t)}>
              {t.title} · {t.name}
            </button>
          ))}
      </>
    );
  return (
    <>
      <button onClick={() => setThread(null)}>← Inbox</button>
      <h2>{thread.title}</h2>
      <b>{thread.name}</b>
      <div className="messages">
        {messages
          .filter(
            (m) =>
              m.offer === thread.offer &&
              [m.sender, m.recipient].includes(thread.to),
          )
          .map((m) => (
            <p key={m.id}>
              <b>{m.sender === u.id ? "You" : m.name}</b> {m.body}
            </p>
          ))}
        <div ref={end} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          run(
            "message",
            {
              offer: thread.offer,
              to: thread.to,
              body: form.elements.body.value,
            },
            () => form.reset(),
          );
        }}
      >
        <input
          aria-label="Message"
          name="body"
          placeholder="Write a message"
          required
          maxLength={1000}
        />
        <button disabled={busy} className="primary">
          Send
        </button>
      </form>
    </>
  );
}
