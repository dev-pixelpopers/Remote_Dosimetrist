import { fetchPageBySlug } from '@/lib/api'
import { canonicalFor } from '@/lib/metadata'
import PageHero from '@/components/PageHero'
import BlogListClient from '@/components/BlogListClient'
import BlogPagination from '@/components/BlogPagination'

function blogPath(page) {
  return page > 1 ? `/blog/page/${page}/` : '/blog/'
}

// Metadata for /blog/ and /blog/page/N/. Each listing page is its own
// canonical (not /blog/), so Google keeps crawling the posts it links to.
export async function blogListingMetadata(page = 1) {
  const data = await fetchPageBySlug('home')
  const yoastTitle = data?.yoast_head_json?.title || ''
  const shortSiteName = yoastTitle.includes('|') ? yoastTitle.split('|').pop().trim() : yoastTitle || 'Remote Dosimetrist'

  return {
    title: page > 1 ? `Blog – Page ${page} | ${shortSiteName}` : `Blog | ${shortSiteName}`,
    description:
      data?.yoast_head_json?.description ||
      'Read the latest insights, tips, and updates on remote dosimetry services.',
    alternates: {
      canonical: canonicalFor(blogPath(page)),
    },
  }
}

// Shared body of /blog/ and /blog/page/N/.
export default function BlogListing({ posts, page, totalPages }) {
  return (
    <section className="ip-page-enter ip-grain bg-white">
      <PageHero
        title={page > 1 ? `Blog – Page ${page}` : 'Blog'}
        subtitle="Insights, updates, and expert perspectives on remote dosimetry"
        breadcrumb="Blog"
      />

      <div className="ip-section ip-section-white py-12 md:py-24 relative">
        <div className="ip-ambient ip-ambient-1" />
        <div className="ip-ambient ip-ambient-2" />
        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <BlogListClient posts={posts} />
          <BlogPagination page={page} totalPages={totalPages} />
        </div>
      </div>
    </section>
  )
}
