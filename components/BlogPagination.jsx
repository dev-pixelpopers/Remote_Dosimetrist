import Link from 'next/link'

export function blogPageHref(page) {
  return page <= 1 ? '/blog/' : `/blog/page/${page}/`
}

// Plain links rendered on the server, so search engines can follow every
// listing page (and through them, every post) without running JavaScript.
export default function BlogPagination({ page, totalPages }) {
  if (!totalPages || totalPages < 2) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav className="blog-pagination" aria-label="Blog pages">
      {page > 1 ? (
        <Link href={blogPageHref(page - 1)} className="blog-pagination-link blog-pagination-step">
          <span aria-hidden="true">←</span> Newer posts
        </Link>
      ) : null}

      <ol className="blog-pagination-pages">
        {pages.map((n) => (
          <li key={n}>
            {n === page ? (
              <span className="blog-pagination-link is-current" aria-current="page">
                {n}
              </span>
            ) : (
              <Link href={blogPageHref(n)} className="blog-pagination-link" aria-label={`Blog page ${n}`}>
                {n}
              </Link>
            )}
          </li>
        ))}
      </ol>

      {page < totalPages ? (
        <Link href={blogPageHref(page + 1)} className="blog-pagination-link blog-pagination-step">
          Older posts <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </nav>
  )
}
