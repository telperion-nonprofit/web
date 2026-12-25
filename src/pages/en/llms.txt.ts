import type { APIRoute } from "astro";
import { siteOverview } from "../../utils/markdown";

export const GET: APIRoute = async ({ site }) =>
  new Response(await siteOverview("en", site!));
