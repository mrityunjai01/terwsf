CREATE TABLE "market_instruments" (
	"symbol" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"exchange" text NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"cadence_seconds" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"synthetic" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_quotes" (
	"symbol" text PRIMARY KEY NOT NULL,
	"price" numeric(20, 8) NOT NULL,
	"previous_close" numeric(20, 8),
	"change" numeric(20, 8),
	"change_percent" numeric(12, 6),
	"as_of" timestamp with time zone NOT NULL,
	"source" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_quote_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"symbol" text NOT NULL,
	"price" numeric(20, 8) NOT NULL,
	"previous_close" numeric(20, 8),
	"change" numeric(20, 8),
	"change_percent" numeric(12, 6),
	"as_of" timestamp with time zone NOT NULL,
	"source" text NOT NULL,
	"captured_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "market_quotes" ADD CONSTRAINT "market_quotes_symbol_market_instruments_symbol_fk" FOREIGN KEY ("symbol") REFERENCES "public"."market_instruments"("symbol") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "market_quote_snapshots" ADD CONSTRAINT "market_quote_snapshots_symbol_market_instruments_symbol_fk" FOREIGN KEY ("symbol") REFERENCES "public"."market_instruments"("symbol") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "market_quotes_as_of_idx" ON "market_quotes" USING btree ("as_of");
--> statement-breakpoint
CREATE INDEX "market_quote_snapshots_symbol_captured_idx" ON "market_quote_snapshots" USING btree ("symbol", "captured_at");
--> statement-breakpoint
INSERT INTO "market_instruments" ("symbol", "name", "exchange", "cadence_seconds", "synthetic") VALUES
	('RELIANCE', 'Reliance Industries Limited', 'NSE', 5, true),
	('HDFCBANK', 'HDFC Bank Limited', 'NSE', 5, true),
	('ICICIBANK', 'ICICI Bank Limited', 'NSE', 5, true),
	('INFY', 'Infosys Limited', 'NSE', 5, true),
	('TCS', 'Tata Consultancy Services Limited', 'NSE', 5, true),
	('BHARTIARTL', 'Bharti Airtel Limited', 'NSE', 5, true),
	('ITC', 'ITC Limited', 'NSE', 5, true),
	('SBIN', 'State Bank of India', 'NSE', 5, true),
	('JSWSTEEL', 'JSW Steel Limited', 'NSE', 5, true),
	('AXISBANK', 'Axis Bank Limited', 'NSE', 30, true),
	('SUNPHARMA', 'Sun Pharmaceutical Industries Limited', 'NSE', 30, true),
	('TITAN', 'Titan Company Limited', 'NSE', 30, true),
	('COALINDIA', 'Coal India Limited', 'NSE', 30, true),
	('POWERGRID', 'Power Grid Corporation of India Limited', 'NSE', 30, true),
	('ONGC', 'Oil and Natural Gas Corporation Limited', 'NSE', 30, true),
	('JIOFIN', 'Jio Financial Services Limited', 'NSE', 30, true),
	('INDIGO', 'InterGlobe Aviation Limited', 'NSE', 30, true)
ON CONFLICT ("symbol") DO NOTHING;
