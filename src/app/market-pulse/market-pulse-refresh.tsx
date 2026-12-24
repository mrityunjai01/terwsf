"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function MarketPulseRefresh() {
  const router = useRouter();

  useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 5_000);
    return () => window.clearInterval(interval);
  }, [router]);

  return <span className="market-pulse-live-indicator">Auto-refreshing every 5 seconds</span>;
}
