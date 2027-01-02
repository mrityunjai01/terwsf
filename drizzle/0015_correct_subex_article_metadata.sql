-- Correct metadata for the published Subex article without changing its
-- canonical URL, source document, authors, dates, or article schema.
UPDATE "articles"
SET
  "source_name" = 'BSE India corporate filing',
  "hero_image_alt" = 'Smartphone displaying analytics charts beside stacked coins against a city skyline.'
WHERE "slug" = 'subex-renews-ai-analytics-deal-with-african-mobile-money-platform-worth-1-02-million-ee4d6d70'
  AND "source_url" = 'https://www.bseindia.com/xml-data/corpfiling/AttachLive/2e3d220a-e39b-4801-9b1b-1e0259ef2879.pdf';
