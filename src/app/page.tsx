"use client";

import { useCallback, useEffect, useState } from "react";

type FleetName = {
  name: string;
  registered: boolean;
  address: string | null;
  texts: Record<string, string>;
  blockNumber: string;
  error?: string;
};

type Fleet = {
  parent: FleetName;
  quote: FleetName;
  treasury: FleetName;
  comps: FleetName;
  identity: { quote: string; treasury: string; comps: string };
  error?: string;
};

const fields = [
  ["dataset", "Dataset", "trade-tape"],
  ["records", "Records", "1000"],
  ["termMonths", "Term (months)", "12"],
] as const;

export default function DeskPage() {
  const [fleet, setFleet] = useState<Fleet | null>(null);
  const [fleetError, setFleetError] = useState("");
  const [quote, setQuote] = useState<unknown>(null);
  const [treasury, setTreasury] = useState<unknown>(null);
  const [ledger, setLedger] = useState<unknown>(null);
  const [markets, setMarkets] = useState<unknown>(null);
  const [form, setForm] = useState({
    dataset: "trade-tape",
    records: "1000",
    termMonths: "12",
    exclusivity: "non-exclusive",
    use: "internal",
    territory: "uk",
    freshness: "static",
  });

  const load = useCallback(async () => {
    const [fleetRes, ledgerRes, marketRes, treasuryRes] = await Promise.all([
      fetch("/api/fleet"),
      fetch("/api/ledger"),
      fetch("/api/markets"),
      fetch("/api/treasury/decide"),
    ]);
    const fleetBody = await fleetRes.json();
    if (!fleetRes.ok) setFleetError(fleetBody.error || "Fleet read failed.");
    else setFleet(fleetBody);
    setLedger(await ledgerRes.json());
    setMarkets(await marketRes.json());
    setTreasury(await treasuryRes.json());
  }, []);

  useEffect(() => {
    load().catch((error: unknown) => setFleetError(error instanceof Error ? error.message : "Load failed."));
  }, [load]);

  async function hire(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams(form);
    const response = await fetch(`/api/quote?${params.toString()}`);
    setQuote({ status: response.status, body: await response.json() });
  }

  return (
    <main>
      <header>
        <h1>LicenceDesk</h1>
        <p>
          A small desk that sells data-licence quotes to other agents, pays for its own comparables,
          and keeps the books. Names are read from ENS on Sepolia. Money and the audit log are on Hedera testnet.
        </p>
        <p className="byline">Sam Desigan, CFO · ETHGlobal Agentic Markets</p>
      </header>

      <section>
        <h2>Fleet</h2>
        {fleetError ? <p className="err">{fleetError}</p> : null}
        {fleet ? (
          <div className="grid">
            {(["parent", "quote", "treasury", "comps"] as const).map((role) => {
              const name = fleet[role];
              return (
                <article className="card" key={role}>
                  <h3>{name.name}</h3>
                  <p className={name.registered ? "ok" : "warn"}>
                    {name.registered ? `Resolving at block ${name.blockNumber}` : "No resolver record on Sepolia yet"}
                  </p>
                  <dl>
                    <dt>Address</dt>
                    <dd>{name.address || "—"}</dd>
                    <dt>agent-context</dt>
                    <dd>{name.texts["agent-context"] || "—"}</dd>
                    <dt>MCP</dt>
                    <dd>{name.texts["agent-endpoint[mcp]"] || "—"}</dd>
                    <dt>A2A</dt>
                    <dd>{name.texts["agent-endpoint[a2a]"] || "—"}</dd>
                    <dt>Web</dt>
                    <dd>{name.texts["agent-endpoint[web]"] || "—"}</dd>
                    {role !== "parent" ? (
                      <>
                        <dt>HCS-14</dt>
                        <dd>{fleet.identity[role]}</dd>
                      </>
                    ) : null}
                  </dl>
                </article>
              );
            })}
          </div>
        ) : (
          <p>Reading Sepolia…</p>
        )}
        <div className="actions">
          <button className="secondary" type="button" onClick={() => load()}>Refresh from chain</button>
        </div>
      </section>

      <section>
        <h2>Hire the quote agent</h2>
        <p className="note">
          With X402_ENABLED unset, this returns an unpaid demo quote and books nothing.
          With it set, the same URL answers 402 and settles in HBAR through Blocky402.
        </p>
        <form className="form" onSubmit={hire}>
          {fields.map(([key, label, _placeholder]) => (
            <label key={key}>
              {label}
              <input
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </label>
          ))}
          <label>
            Exclusivity
            <select value={form.exclusivity} onChange={(event) => setForm({ ...form, exclusivity: event.target.value })}>
              <option>non-exclusive</option>
              <option>sole</option>
              <option>exclusive</option>
            </select>
          </label>
          <label>
            Use
            <select value={form.use} onChange={(event) => setForm({ ...form, use: event.target.value })}>
              <option>internal</option>
              <option>commercial</option>
              <option>sublicensable</option>
            </select>
          </label>
          <label>
            Territory
            <select value={form.territory} onChange={(event) => setForm({ ...form, territory: event.target.value })}>
              <option value="uk">United Kingdom</option>
              <option value="eu">European Union</option>
              <option value="worldwide">Worldwide</option>
            </select>
          </label>
          <label>
            Freshness
            <select value={form.freshness} onChange={(event) => setForm({ ...form, freshness: event.target.value })}>
              <option>static</option>
              <option>monthly</option>
              <option>live</option>
            </select>
          </label>
          <button type="submit">Ask for a quote</button>
        </form>
        {quote ? <pre>{JSON.stringify(quote, null, 2)}</pre> : null}
      </section>

      <section>
        <h2>Treasury</h2>
        <p className="note">
          The decision is the guardrails in specs/economic-model.md, applied to the live balance,
          a SaucerSwap quote, and a Uniswap Sepolia spot. Signing happens only from the act route or npm run treasury:act.
        </p>
        {treasury ? <pre>{JSON.stringify(treasury, null, 2)}</pre> : <p>Reading the treasury…</p>}
      </section>

      <section>
        <h2>Markets</h2>
        {markets ? <pre>{JSON.stringify(markets, null, 2)}</pre> : <p>Quoting…</p>}
      </section>

      <section>
        <h2>Books</h2>
        {ledger ? <pre>{JSON.stringify(ledger, null, 2)}</pre> : <p>No lines yet.</p>}
      </section>
    </main>
  );
}
