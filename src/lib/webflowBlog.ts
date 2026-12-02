// Blog cards and templates in the live Webflow site's markup (src/webflow/blog-*.html).
import type { CollectionEntry } from "astro:content";
import { getImage } from "astro:assets";
import { postHref } from "./data/blog";
import indexTemplate from "../webflow/blog-index.html?raw";
import postTemplate from "../webflow/blog-post.html?raw";

export { indexTemplate, postTemplate };

/** Webflow's "MMMM D, YYYY" date, in UTC (posts are dated T00:00Z). */
export const wfDate = (d: Date) => d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

/** www.sandbridge.vet: the post header shows the Date field in an unclassed .author-wrapper > div (empty bind when the post has none). */
export const wfPostDate = (post: CollectionEntry<"blog">) => (post.data.webflowNoDate ? `<div class="w-dyn-bind-empty"></div>` : `<div>${wfDate(post.data.pubDate)}</div>`);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function thumbUrl(post: CollectionEntry<"blog">, width = 1080) {
  const t = post.data.postThumbnail;
  if (!t) return "";
  return (await getImage({ src: t, width: Math.min(width, t.width) })).src;
}

/** One Blogs card as www.wellswoodah.com renders it (/blog grid and the posts' "Our Latest Stories"; only the
 *  IX2 data-w-id differs between the two lists). */
export const WID_LIST = "13a3cbd0-a6c0-0233-f934-54ecbcda38ed";
export const WID_RELATED = "1fab8a73-f2fe-730d-b043-f27c53da2104";
export async function card(post: CollectionEntry<"blog">, href: string = postHref(post), wid: string = WID_LIST) {
  const img = await thumbUrl(post, Number.MAX_SAFE_INTEGER);
  const summary = post.data.postSummary ?? "";
  return (
    `<div data-w-id="${wid}" role="listitem" class="card blog-post w-dyn-item"><a href="${href}" class="blog-post-wrapper w-inline-block">` +
    (img ? `<img alt="" src="${img}" class="blog-post-image">` : `<img alt="" src="" class="blog-post-image w-dyn-bind-empty">`) +
    `<div class="card-content">` + (post.data.webflowNoDate ? `<div class="blog-post-date w-dyn-bind-empty"></div>` : `<div class="blog-post-date">${wfDate(post.data.pubDate)}</div>`) +
    `<h3 class="blog-post-title">${esc(post.data.name)}</h3>` +
    (summary ? `<p>${esc(summary)}</p>` : `<p class="w-dyn-bind-empty"></p>`) +
    `<div class="read-more-wrap"><div class="read-more-link">Read More</div><img src="/images/site/5ee7d5c5a1d2993cb2e41db7_large-arrow-icon.svg" alt="" class="arrow-large"></div></div></a></div>`
  );
}

/** The live /blog list (www.wellswoodah.com): every post, one page, no pagination. */
export const BLOG_LIMIT = 1000;
export const BLOG_PER_PAGE = 1000;
export const blogPageHref = (n: number) => (n <= 1 ? "/blog" : `/blog/page/${n}`);

/** Webflow's pagination block (Previous / Next buttons) for page n of total. */
export function pager(n: number, total: number) {
  const prev = n > 1
    ? `<a href="${blogPageHref(n - 1)}" aria-label="Previous Page" class="w-pagination-previous button button-color"><svg class="w-pagination-previous-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M8 10L4 6l4-4"></path></svg><div class="w-inline-block">Previous</div></a>`
    : "";
  const next = n < total
    ? `<a href="${blogPageHref(n + 1)}" aria-label="Next Page" class="w-pagination-next button button-color"><div class="w-inline-block">Next</div><svg class="w-pagination-next-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M4 2l4 4-4 4"></path></svg></a>`
    : "";
  // Webflow also prerenders the next page from inside the wrapper
  const prerender = n < total ? `<link rel="prerender" href="${blogPageHref(n + 1)}">` : "";
  return `<div role="navigation" aria-label="List" class="w-pagination-wrapper mt-4">${prev}${next}${prerender}</div>`;
}
