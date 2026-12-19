import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight } from 'lucide-react'
import { SEO_PAGES } from '../data/seoPages'
import { BLOG_POSTS } from '../data/blogPosts'
import { trackEvent } from '../utils/seo'

const imageUrl = file => `${import.meta.env.BASE_URL}images/${file}`

function Breadcrumbs({ items, navigate }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
      {items.map((item, i) => (
        <span key={item.path} className="inline-flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={14} className="text-slate-400" aria-hidden="true" />}
          {i < items.length - 1 ? (
            <a
              href={item.path}
              onClick={event => {
                event.preventDefault()
                navigate(item.path)
              }}
              className="hover:text-blue-700 hover:underline"
            >
              {item.name}
            </a>
          ) : (
            <span aria-current="page" className="font-semibold text-slate-900">
              {item.name}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function SeoLandingView({ page, navigate, openDemo }) {
  const related = (page.relatedPaths || [])
    .map(path => {
      if (SEO_PAGES[path]) return { path, label: SEO_PAGES[path].h1 }
      if (path === '/blog') return { path: '/blog', label: 'Hotel Management & Hospitality Blog' }
      const post = BLOG_POSTS.find(item => item.path === path)
      return post ? { path: post.path, label: post.headline } : null
    })
    .filter(Boolean)

  return (
    <div className="pt-28 sm:pt-28">
      <section className="border-b border-slate-200 bg-[#f7f4ef] py-12 sm:py-16">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <Breadcrumbs
              items={[
                { name: 'Home', path: '/' },
                { name: page.h1, path: page.path },
              ]}
              navigate={navigate}
            />
            <p className="eyebrow">
              <span className="size-1.5 rounded-full bg-blue-600" />
              {page.eyebrow}
            </p>
            <h1 className="mt-3 text-3xl leading-[1.1] font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {page.h1}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">{page.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  trackEvent('demo_cta_click', { location: page.path })
                  openDemo(page.h1)
                }}
                className="btn primary"
              >
                Book Free Demo <ArrowRight size={16} />
              </button>
              <a
                href="/pricing"
                onClick={event => {
                  event.preventDefault()
                  trackEvent('pricing_navigation_click', { from: page.path })
                  navigate('/pricing')
                }}
                className="btn secondary"
              >
                View Pricing
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={imageUrl(page.image)}
              alt={page.imageAlt}
              className="block aspect-[16/10] h-auto w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Key Capabilities
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {page.highlights.map(item => (
              <article key={item.title} className="rounded-xl border border-slate-200 bg-[#f7f4ef] p-6">
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.copy}</p>
              </article>
            ))}
          </div>

          {page.comparisonTable && (
            <div className="mt-10">
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-blue-50 text-slate-900">
                      {page.comparisonTable.columns.map(col => (
                        <th key={col} scope="col" className="px-5 py-3.5 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {page.comparisonTable.rows.map(([feature, ...values]) => (
                      <tr key={feature} className="odd:bg-white even:bg-slate-50/60">
                        <th scope="row" className="px-5 py-3 font-semibold text-slate-900">
                          {feature}
                        </th>
                        {values.map((val, idx) => (
                          <td
                            key={`${feature}-${idx}`}
                            className={`px-5 py-3 ${idx === 1 ? 'font-medium text-slate-900' : 'text-slate-700'}`}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {page.comparisonTable.note && (
                <p className="mt-4 text-center text-sm text-slate-600">{page.comparisonTable.note}</p>
              )}
            </div>
          )}

          <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">What Is Included</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {page.checklist.map(item => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                  <Check size={18} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {page.faqs?.length > 0 && (
        <section className="section border-t border-slate-200 bg-[#f7f4ef]">
          <div className="wrap max-w-[960px]">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 grid gap-3">
              {page.faqs.map(([question, answer]) => (
                <article key={question} className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-base font-bold text-slate-900">{question}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12">
          <div className="wrap">
            <h2 className="text-xl font-bold text-slate-900">Explore Related Solutions</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {related.map(item => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={event => {
                    event.preventDefault()
                    navigate(item.path)
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f7f4ef] px-4 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <span>{item.label}</span>
                  <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export function BlogIndexView({ navigate, openDemo }) {
  return (
    <div className="pt-28 sm:pt-28">
      <section className="border-b border-slate-200 bg-[#f7f4ef] py-12 sm:py-16">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blog' },
            ]}
            navigate={navigate}
          />
          <p className="eyebrow">
            <span className="size-1.5 rounded-full bg-blue-600" />
            Hospitality Insights
          </p>
          <h1 className="mt-3 text-3xl leading-[1.1] font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Hotel Management &amp; Hospitality Software Blog
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Practical guides on choosing cloud hotel PMS software, preventing OTA double bookings, managing GST billing, and automating daily hotel operations in India.
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="wrap grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map(post => (
            <article
              key={post.slug}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#f7f4ef] p-6 transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-700">
                  <span className="uppercase tracking-wider">{post.category}</span>
                  <span className="text-slate-600">{post.readTime}</span>
                </div>
                <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
                  <a
                    href={post.path}
                    onClick={event => {
                      event.preventDefault()
                      navigate(post.path)
                    }}
                    className="hover:text-blue-700"
                  >
                    {post.headline}
                  </a>
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-600">{post.excerpt}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs text-slate-600">{post.publishedAt}</span>
                <a
                  href={post.path}
                  onClick={event => {
                    event.preventDefault()
                    navigate(post.path)
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
                >
                  Read guide <ArrowRight size={15} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="wrap mt-12 rounded-2xl border border-slate-200 bg-[#f2eee8] p-6 text-center sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">Want to see Asthastay in action?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Book a free live walkthrough tailored to your hotel’s room count, OTA channels, and GST billing needs.
          </p>
          <button
            type="button"
            onClick={() => {
              trackEvent('demo_cta_click', { location: '/blog' })
              openDemo('Blog')
            }}
            className="btn primary mt-5"
          >
            Book Free Demo <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  )
}

export function BlogPostView({ post, navigate, openDemo }) {
  const related = (post.relatedPaths || [])
    .map(path => (SEO_PAGES[path] ? { path, label: SEO_PAGES[path].h1 } : null))
    .filter(Boolean)

  return (
    <div className="pt-28 sm:pt-28">
      <article className="bg-white pb-16 pt-10 sm:pt-14">
        <div className="wrap max-w-[820px]">
          <Breadcrumbs
            items={[
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blog' },
              { name: post.headline, path: post.path },
            ]}
            navigate={navigate}
          />
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-blue-700">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 uppercase tracking-wider">
              <BookOpen size={13} aria-hidden="true" />
              {post.category}
            </span>
            <span className="text-slate-600">{post.readTime}</span>
            <span className="text-slate-600">Published {post.publishedAt}</span>
          </div>
          <h1 className="mt-4 text-3xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {post.headline}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">{post.description}</p>

          <div className="mt-8 space-y-8 border-t border-slate-200 pt-8">
            {post.sections.map(section => (
              <section key={section.heading}>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">{section.heading}</h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map(text => (
                    <p key={text} className="text-base leading-7 text-slate-700">
                      {text}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-slate-200 bg-[#f7f4ef] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">See Asthastay Cloud PMS for Your Property</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Schedule a free demo to see how reservations, front desk, housekeeping, OTA channel sync, and GST billing work together.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  trackEvent('demo_cta_click', { location: post.path })
                  openDemo(post.headline)
                }}
                className="btn primary"
              >
                Book Free Demo <ArrowRight size={16} />
              </button>
              <a
                href="/blog"
                onClick={event => {
                  event.preventDefault()
                  navigate('/blog')
                }}
                className="btn secondary"
              >
                <ArrowLeft size={16} /> All Articles
              </a>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="text-lg font-bold text-slate-900">Related Asthastay Pages</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {related.map(item => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={event => {
                      event.preventDefault()
                      navigate(item.path)
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  )
}
