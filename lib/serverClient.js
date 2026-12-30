import { createClient } from "@sanity/client";

export const serverClient = createClient({
  projectId: "6kh2dliy",
  dataset: "production",
  apiVersion: "2022-04-23",
  useCdn: true,
  ...(process.env.SANITY_API_TOKEN
    ? { token: process.env.SANITY_API_TOKEN }
    : {}),
});
