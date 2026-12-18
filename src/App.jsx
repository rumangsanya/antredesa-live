import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import * as Sentry from "@sentry/react";
import { api } from "../convex/_generated/api";

const SERVICES = ["KTP / ID card", "Family card (KK)", "Land letter", "Social aid (bansos)", "Other"];

export default function App() {
  const tickets = useQuery(api.tickets.list);
  const takeNumber = useMutation(api.tickets.takeNumber);
  const callNext = useMutation(api.tickets.callNext);
  const resetDay = useMutation(api.tickets.resetDay);
  const [name, setName] = useState("");
  const [service, setService] = useState(SERVICES[0]);
  const [mine, setMine] = useState(null);

  const serving = tickets?.find((t) => t.status === "serving");
  const waiting = tickets?.filter((t) => t.status === "waiting") ?? [];
  const done = tickets?.filter((t) => t.status === "done") ?? [];

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const r = await takeNumber({ name: name.trim(), service });
    setMine(r.number);
    setName("");
  }

  return (
    <main>
      <header>
        <h1>AntreDesa <span>Live</span></h1>
        <p>Real-time village service queue — take a number from your phone, watch the board move live. Built on Convex, errors watched by Sentry.</p>
      </header>

      <section className="board">
        <div className="now">
          <small>NOW SERVING</small>
          <strong>{serving ? `#${serving.number}` : "—"}</strong>
          <em>{serving ? `${serving.name} · ${serving.service}` : "No one at the counter yet"}</em>
        </div>
        <div className="stats">
          <div><strong>{waiting.length}</strong><small>waiting</small></div>
          <div><strong>{done.length}</strong><small>served today</small></div>
          <div><strong>{tickets?.length ?? 0}</strong><small>tickets</small></div>
        </div>
      </section>

      {mine && (
        <p className="mine">
          Your number is <strong>#{mine}</strong>
          {serving?.number === mine
            ? " — you're up! Head to the counter."
            : ` — ${Math.max(0, waiting.findIndex((t) => t.number === mine))} people ahead of you.`}
        </p>
      )}

      <form onSubmit={submit} className="card">
        <h2>Take a number</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={60} />
        <select value={service} onChange={(e) => setService(e.target.value)}>
          {SERVICES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="submit">Get my number</button>
      </form>

      <section className="card">
        <h2>Queue board <span className="live">● LIVE</span></h2>
        {tickets === undefined && <p>Connecting to Convex…</p>}
        {tickets?.length === 0 && <p>No tickets yet today. Be the first.</p>}
        <ul>
          {tickets?.map((t) => (
            <li key={t._id} className={t.status}>
              <b>#{t.number}</b> {t.name} <span>{t.service}</span>
              <em>{t.status}</em>
            </li>
          ))}
        </ul>
      </section>

      <section className="card officer">
        <h2>Officer desk</h2>
        <div className="row">
          <button onClick={() => callNext()}>Call next number</button>
          <button className="ghost" onClick={() => { if (confirm("Reset today's queue?")) resetDay(); }}>Reset day</button>
          <button className="ghost" onClick={() => { Sentry.captureMessage("AntreDesa test event from officer desk"); alert("Test event sent to Sentry (if DSN configured)."); }}>
            Send Sentry test event
          </button>
        </div>
      </section>

      <footer>AntreDesa Live · Convex real-time backend · Sentry error monitoring · Made in Ponorogo, Indonesia</footer>
    </main>
  );
}
