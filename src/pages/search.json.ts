import type { APIRoute } from 'astro';
import { buildSearchIndex } from '@/lib/search';

/** Static JSON index consumed by the ⌘K palette. */
export const GET: APIRoute = async () => {
  const docs = await buildSearchIndex();
  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json' },
  });
};
