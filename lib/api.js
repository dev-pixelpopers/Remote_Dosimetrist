const API = process.env.NEXT_PUBLIC_API_URL;

// WordPress data is cached and checked for changes once every 24 hours.
// Pages also declare `export const revalidate = 86400` (Next.js needs that one
// written as a plain number), so keep both in step if this ever changes.
export const WP_REVALIDATE_SECONDS = 60 * 60 * 24;

// Cache tags. WordPress calls /api/revalidate when content is saved, and that
// route refreshes only the tags for what changed, so edits go live right away
// instead of waiting for the 24-hour check. Every page that uses that data
// (e.g. the "home" page also feeds /blog and /faq) is refreshed with it.
export const WP_TAG_ALL = 'wordpress';
export const WP_TAG_POSTS = 'wp-posts';

function normalizeSlug(slug) {
  let value = String(slug ?? '');
  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep the raw value if it isn't valid percent-encoding.
  }
  return value.trim().toLowerCase();
}

export const wpPageTag = (slug) => `wp-page-${normalizeSlug(slug)}`;
export const wpPostTag = (slug) => `wp-post-${normalizeSlug(slug)}`;

// Throws when WordPress can't be reached, times out, or answers with an error.
// That is on purpose: when a 24-hour refresh fails, Next.js keeps serving the
// last good cached page instead of saving an empty one. A slug that simply
// doesn't exist is not an error: it returns null (or an empty list).
async function wpFetch(path, tags = []) {
  const res = await fetch(`${API}${path}`, {
    signal: AbortSignal.timeout(30000),
    next: { revalidate: WP_REVALIDATE_SECONDS, tags: [WP_TAG_ALL, ...tags] },
  });

  if (!res.ok) {
    throw new Error(`WordPress request failed (${res.status}): ${path}`);
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    throw new Error(`WordPress returned an unexpected response: ${path}`);
  }

  return data;
}

export async function fetchPageBySlug(slug) {
  const data = await wpFetch(
    `wp/v2/pages?slug=${slug}&acf_format=standard&_embed&status=publish`,
    [wpPageTag(slug)]
  );
  return data[0] ?? null;
}

// Posts shown on each /blog/ listing page (page 1 is /blog/, then /blog/page/2/ ...).
export const POSTS_PER_PAGE = 12;

// One page of the blog listing plus the totals WordPress reports, so the
// listing can link every page and every post is reachable by a normal link.
// Returns null for a page past the end (WordPress answers that with a 400).
export async function fetchPostsPage(page = 1, perPage = POSTS_PER_PAGE) {
  const path = `wp/v2/posts?page=${page}&per_page=${perPage}&_embed&acf_format=standard&status=publish`;
  const res = await fetch(`${API}${path}`, {
    signal: AbortSignal.timeout(30000),
    next: { revalidate: WP_REVALIDATE_SECONDS, tags: [WP_TAG_ALL, WP_TAG_POSTS] },
  });

  if (res.status === 400 && page > 1) {
    const body = await res.json().catch(() => null);
    if (body?.code === 'rest_post_invalid_page_number') return null;
  }

  if (!res.ok) {
    throw new Error(`WordPress request failed (${res.status}): ${path}`);
  }

  const posts = await res.json();
  if (!Array.isArray(posts)) {
    throw new Error(`WordPress returned an unexpected response: ${path}`);
  }

  return {
    posts,
    page,
    total: Number(res.headers.get('x-wp-total')) || posts.length,
    totalPages: Number(res.headers.get('x-wp-totalpages')) || 1,
  };
}

export async function fetchPostBySlug(slug) {
  const data = await wpFetch(
    `wp/v2/posts?slug=${slug}&_embed&acf_format=standard&status=publish`,
    [wpPostTag(slug)]
  );
  return data[0] ?? null;
}

// Slugs of the latest 100 posts, pre-rendered at build time. Older posts are
// rendered on their first visit and then cached the same way.
export async function fetchPostSlugs() {
  const data = await wpFetch(`wp/v2/posts?per_page=100&_fields=slug&status=publish`, [
    WP_TAG_POSTS,
  ]);
  return data.map((post) => post.slug).filter(Boolean);
}
