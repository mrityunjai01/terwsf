import { asc } from "drizzle-orm";
import { db } from "@/src/db/client";
import { marketPulseCurrentQuotes } from "@/src/db/schema";

export type MarketPulseQuote = {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  cadenceSeconds: number;
  synthetic: boolean;
  price: string;
  previousClose: string | null;
  change: string | null;
  changePercent: string | null;
  asOf: Date;
  source: string;
};

export async function getMarketPulseQuotes(): Promise<MarketPulseQuote[]> {
  if (!db) return [];

  const rows = await db
    .select()
    .from(marketPulseCurrentQuotes)
    .orderBy(asc(marketPulseCurrentQuotes.cadenceSeconds), asc(marketPulseCurrentQuotes.symbol));

  return rows.map((quote) => ({
    symbol: quote.symbol,
    name: quote.displayName,
    exchange: quote.exchange,
    currency: quote.currency,
    cadenceSeconds: quote.cadenceSeconds,
    synthetic: quote.dataMode.toLowerCase() === "synthetic",
    price: quote.price,
    previousClose: quote.previousClose,
    change: quote.change,
    changePercent: quote.changePercent,
    asOf: quote.quoteTimestamp,
    source: quote.provider,
  }));
}
