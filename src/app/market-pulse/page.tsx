import type { Metadata } from "next";
import { getMarketPulseQuotes } from "@/src/lib/market-pulse";
import { MarketPulseRefresh } from "@/src/app/market-pulse/market-pulse-refresh";

export const revalidate = 5;

export const metadata: Metadata = {
  title: "Market Pulse",
  description: "A live view of the market instruments tracked by WealthScape Finance.",
  alternates: { canonical: "/market-pulse" },
};

function formatPrice(value: string) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatChange(value: string | null, percent: string | null) {
  if (value === null || percent === null) return "—";
  const sign = Number(value) >= 0 ? "+" : "";
  return `${sign}${formatPrice(value)} (${sign}${Number(percent).toFixed(2)}%)`;
}

function isStale(asOf: Date, cadenceSeconds: number) {
  return Date.now() - asOf.getTime() > Math.max(cadenceSeconds * 3, 60) * 1000;
}

export default async function MarketPulsePage() {
  const quotes = await getMarketPulseQuotes();

  return (
    <main className="page">
      <div className="container">
        <header className="market-pulse-header">
          <div className="eyebrow">Live market data</div>
          <h1>Market Pulse</h1>
          <p className="dek">
            A database-backed view of the instruments currently tracked by WealthScape Finance.
            Values are refreshed by the market-data worker and should not be treated as investment
            advice.
          </p>
          <MarketPulseRefresh />
        </header>

        {quotes.some((quote) => quote.synthetic) && (
          <p className="market-pulse-notice" role="note">
            Development data: synthetic prices are being used until a licensed market-data provider
            is connected.
          </p>
        )}

        {quotes.length === 0 ? (
          <section className="market-pulse-empty">
            <h2>Waiting for the first market snapshot</h2>
            <p>
              The worker has not written a current quote yet. Once the configured market instruments
              are populated, this page will show their latest database snapshots.
            </p>
          </section>
        ) : (
          <section className="market-pulse-grid" aria-label="Market instruments">
            {quotes.map((quote) => {
              const stale = isStale(quote.asOf, quote.cadenceSeconds);
              const positive = quote.change !== null && Number(quote.change) >= 0;
              return (
                <article className="market-pulse-card" key={quote.symbol}>
                  <div className="market-pulse-card-topline">
                    <div>
                      <div className="market-pulse-symbol">{quote.symbol}</div>
                      <div className="market-pulse-name">{quote.name}</div>
                    </div>
                    <span className={stale ? "market-pulse-status stale" : "market-pulse-status"}>
                      {stale ? "Stale" : `${quote.cadenceSeconds}s updates`}
                    </span>
                  </div>
                  <div className="market-pulse-price">
                    {quote.currency === "INR" ? "₹" : quote.currency} {formatPrice(quote.price)}
                  </div>
                  <div
                    className={
                      positive ? "market-pulse-change positive" : "market-pulse-change negative"
                    }
                  >
                    {formatChange(quote.change, quote.changePercent)}
                  </div>
                  <div className="market-pulse-meta">
                    <span>{quote.exchange}</span>
                    <span>As of {quote.asOf.toLocaleTimeString("en-US")}</span>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
