export const site = {
  name: "WealthScape Finance",
  description: "Independent, concise reporting on markets, companies, and technology.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://wealthscapefinance.fyi"
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3006"),
};
