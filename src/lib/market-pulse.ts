import { asc, eq } from "drizzle-orm";
import { db } from "@/src/db/client";
import { marketInstruments, marketQuotes } from "@/src/db/schema";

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
    .select({ instrument: marketInstruments, quote: marketQuotes })
    .from(marketInstruments)
    .leftJoin(marketQuotes, eq(marketQuotes.symbol, marketInstruments.symbol))
    .where(eq(marketInstruments.active, true))
    .orderBy(asc(marketInstruments.cadenceSeconds), asc(marketInstruments.symbol));

  return rows.flatMap(({ instrument, quote }) =>
    quote
      ? [
          {
            symbol: instrument.symbol,
            name: instrument.name,
            exchange: instrument.exchange,
            currency: instrument.currency,
            cadenceSeconds: instrument.cadenceSeconds,
            synthetic: instrument.synthetic,
            price: quote.price,
            previousClose: quote.previousClose,
            change: quote.change,
            changePercent: quote.changePercent,
            asOf: quote.asOf,
            source: quote.source,
          },
        ]
      : [],
  );
}
