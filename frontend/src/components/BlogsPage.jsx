import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  ListOrdered,
  Mail,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { resolveMediaUrl } from '../utils/api.js';

function toSectionId(heading) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function BlogsPage({
  posts,
  machines,
  activePostSlug,
  onSelectPost,
  onBackHome,
  onOpenMachinePage,
  onRequestQuote,
  onOpenAdmin,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...new Set(posts.map((p) => p.category))];
  const activePost = activePostSlug
    ? posts.find((p) => p.slug === activePostSlug) ?? null
    : null;

  if (activePost) {
    const relatedMachine = machines.find((m) => m.id === activePost.relatedMachineId) ?? null;
    const nextPosts = posts.filter((p) => p.slug !== activePost.slug).slice(0, 2);

    return (
      <main className="subpage blog-page">
        <div className="blog-article-topbar">
          <div className="container blog-article-topbar__inner">
            <button
              type="button"
              className="blog-back-link"
              onClick={() => onSelectPost(null)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>All Articles</span>
            </button>
            <div className="blog-article-topbar__meta">
              <span className="blog-cat-badge">{activePost.category}</span>
              <span>{activePost.date}</span>
              <span>·</span>
              <span>{activePost.readTime}</span>
              {onOpenAdmin && (
                <button
                  type="button"
                  className="btn btn--outline btn--xs"
                  onClick={onOpenAdmin}
                  style={{ marginLeft: '0.4rem' }}
                >
                  Edit Blog
                </button>
              )}
            </div>
          </div>
        </div>

        <article className="section" style={{ paddingTop: '2.25rem' }}>
          <div className="container">
            <header className="blog-editorial-header">
              <h1 className="blog-editorial-title">{activePost.title}</h1>
              <p className="blog-editorial-lead">{activePost.excerpt}</p>
              <div className="blog-editorial-byline">
                <span>
                  <User size={14} aria-hidden="true" />
                  <span>{activePost.author}</span>
                </span>
                <span>
                  <Calendar size={14} aria-hidden="true" />
                  <span>{activePost.date}</span>
                </span>
                <span>
                  <Clock size={14} aria-hidden="true" />
                  <span>{activePost.readTime}</span>
                </span>
              </div>
            </header>

            <div className="blog-reader-grid">
              <aside className="blog-toc-sidebar">
                <div className="blog-toc-box">
                  <div className="blog-toc-box__title">
                    <ListOrdered size={15} aria-hidden="true" />
                    <span>In This Guide</span>
                  </div>
                  <nav aria-label="Article sections">
                    <ol className="blog-toc-list">
                      {activePost.sections.map((sec) => {
                        const sid = toSectionId(sec.heading);
                        return (
                          <li key={sid}>
                            <a href={`#${sid}`}>{sec.heading}</a>
                          </li>
                        );
                      })}
                    </ol>
                  </nav>

                  {relatedMachine && relatedMachine.id !== 'conveyors' && (
                    <div className="blog-toc-machine">
                      <span className="blog-toc-machine__label">Referenced Machine</span>
                      <button
                        type="button"
                        className="btn btn--outline btn--xs"
                        onClick={() => onOpenMachinePage(relatedMachine.id)}
                      >
                        <span>{relatedMachine.code} Specifications</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </aside>

              <div className="blog-article-content">
                <figure className="blog-hero-figure">
                  <img src={resolveMediaUrl(activePost.image)} alt={activePost.title} />
                </figure>

                <div className="blog-sections-stack">
                  {activePost.sections.map((sec) => {
                    const sid = toSectionId(sec.heading);
                    return (
                      <section key={sid} id={sid} className="blog-prose-block">
                        <h2>{sec.heading}</h2>
                        {sec.body && <p className="blog-prose-para">{sec.body}</p>}
                        {sec.paragraphs?.map((para) => (
                          <p key={para} className="blog-prose-para">
                            {para}
                          </p>
                        ))}

                        {sec.table && (
                          <div className="blog-table-wrap">
                            <table className="blog-spec-table">
                              <thead>
                                <tr>
                                  {sec.table.headers.map((h) => (
                                    <th key={h} scope="col">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {sec.table.rows.map((row) => (
                                  <tr key={row[0]}>
                                    <td>{row[0]}</td>
                                    <td className="blog-spec-table__model">{row[1]}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {sec.subHeading && (
                          <h3 className="blog-prose-subhead">{sec.subHeading}</h3>
                        )}

                        {sec.bullets && (
                          <ul className="blog-prose-list">
                            {sec.bullets.map((b, idx) => (
                              <li key={b.label || b.text || idx}>
                                <CheckCircle2 size={15} aria-hidden="true" />
                                <span>
                                  {b.label ? (
                                    <>
                                      <strong>{b.label}:</strong> {b.text}
                                    </>
                                  ) : (
                                    b.text
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    );
                  })}
                </div>

                <div className="blog-author-box">
                  <div className="blog-author-box__text">
                    <strong>Reviewed by Tanmay Nayak</strong> — Operations &amp; Packaging
                    Automation, Usha Machine Tools (Vasai East, Mumbai).
                  </div>
                  <a
                    href="https://www.linkedin.com/company/usha-machine-tools-packaging"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline btn--xs"
                  >
                    LinkedIn Profile
                  </a>
                </div>

                <div className="blog-upgrade-cta">
                  <div className="blog-upgrade-cta__top">
                    <div>
                      <h3>
                        {activePost.ctaBox?.heading || 'Ready to Upgrade Your Packaging Line?'}
                      </h3>
                      <p>
                        {activePost.ctaBox?.text ||
                          'Talk to our engineering team for container trials, CAD layouts, and speed recommendations.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onRequestQuote(relatedMachine?.name || '')}
                    >
                      <span>Contact Usha Machine Tools</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="blog-upgrade-cta__contacts">
                    <a href="tel:+919930931031">
                      <Phone size={14} aria-hidden="true" />
                      <span>+91 99309 31031</span>
                    </a>
                    <a href="mailto:sales@umtpackaging.com">
                      <Mail size={14} aria-hidden="true" />
                      <span>sales@umtpackaging.com</span>
                    </a>
                    <a
                      href="https://wa.me/918380096690"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={14} aria-hidden="true" />
                      <span>WhatsApp: +91 83800 96690</span>
                    </a>
                  </div>
                </div>

                {nextPosts.length > 0 && (
                  <div className="blog-next-strip">
                    <div className="blog-next-strip__label">Continue Reading</div>
                    <div className="blog-next-strip__grid">
                      {nextPosts.map((post) => (
                        <button
                          key={post.slug}
                          type="button"
                          className="blog-next-link-card"
                          onClick={() => onSelectPost(post.slug)}
                        >
                          <span className="blog-next-link-card__cat">{post.category}</span>
                          <strong>{post.title}</strong>
                          <span className="blog-next-link-card__cta">
                            Read guide <ArrowRight size={13} aria-hidden="true" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      </main>
    );
  }

  const filteredPosts =
    selectedCategory === 'All'
      ? posts
      : posts.filter((p) => p.category === selectedCategory);

  const featuredPost = selectedCategory === 'All' ? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  return (
    <main className="subpage blog-page">
      <div className="blog-listing-header">
        <div className="container">
          <div className="blog-listing-header__top">
            <button
              type="button"
              className="blog-back-link"
              onClick={() => onBackHome('home')}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Home</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span className="blog-listing-count">{posts.length} Engineering Articles</span>
              {onOpenAdmin && (
                <button
                  type="button"
                  className="btn btn--outline-light btn--xs"
                  onClick={onOpenAdmin}
                >
                  Manage Blogs (Admin)
                </button>
              )}
            </div>
          </div>

          <div className="blog-listing-header__main">
            <div>
              <span className="eyebrow">UMT Packaging Knowledge Base</span>
              <h1 className="blog-listing-title">Insights &amp; Packaging Line Guides</h1>
            </div>
            <p className="blog-listing-desc">
              Practical articles on bottle unscrambling, pouch string folding, soap billeting, and
              vision orientation from the Vasai East engineering desk.
            </p>
          </div>

          <div className="blog-filter-bar" role="tablist" aria-label="Blog categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                className={`blog-filter-pill ${
                  selectedCategory === cat ? 'blog-filter-pill--active' : ''
                }`}
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          {featuredPost && (
            <article
              className="blog-featured-card"
              onClick={() => onSelectPost(featuredPost.slug)}
            >
              <div className="blog-featured-card__media">
                <img src={resolveMediaUrl(featuredPost.image)} alt={featuredPost.title} />
              </div>
              <div className="blog-featured-card__body">
                <div className="blog-card__meta" style={{ marginBottom: '0.65rem' }}>
                  <span className="blog-cat-badge">{featuredPost.category}</span>
                  <span>{featuredPost.date}</span>
                  <span>·</span>
                  <span>{featuredPost.readTime}</span>
                </div>
                <h2 className="blog-featured-card__title">{featuredPost.title}</h2>
                <p className="blog-featured-card__excerpt">{featuredPost.excerpt}</p>
                <span className="blog-read-arrow">
                  <span>Read Complete Guide</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </article>
          )}

          <div className="blog-grid">
            {gridPosts.map((post) => (
              <article
                key={post.slug}
                className="blog-card"
                onClick={() => onSelectPost(post.slug)}
              >
                <div className="blog-card__media">
                  <img src={resolveMediaUrl(post.image)} alt={post.title} loading="lazy" />
                </div>
                <div className="blog-card__body">
                  <div className="blog-card__meta">
                    <span className="blog-card__cat-text">{post.category}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="blog-card__title">{post.title}</h3>
                  <p className="blog-card__excerpt">{post.excerpt}</p>
                  <span className="blog-read-arrow">
                    <span>Read Guide</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
