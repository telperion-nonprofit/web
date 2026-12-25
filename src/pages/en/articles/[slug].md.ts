import type { APIRoute } from "astro";
import { articleStaticPaths } from "../../../utils/articles";
import { articleMarkdown } from "../../../utils/markdown";

export const getStaticPaths = () => articleStaticPaths("en");

export const GET: APIRoute = ({ props, site }) =>
  new Response(articleMarkdown(props.article, site!));
