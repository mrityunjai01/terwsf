export type ContentMode = "published" | "dev_unpublished";

const requestedMode = process.env.CONTENT_MODE;

// Unpublished content is never enabled in a production process, even if an
// environment variable is accidentally copied into the deployment.
export const contentMode: ContentMode =
  process.env.NODE_ENV !== "production" && requestedMode === "dev_unpublished"
    ? "dev_unpublished"
    : "published";

export const includeUnpublishedInDevelopment = contentMode === "dev_unpublished";
