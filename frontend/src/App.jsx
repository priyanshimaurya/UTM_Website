import { useCallback, useEffect, useState } from 'react';
import {
  BLOG_POSTS as DEFAULT_BLOG_POSTS,
  COMPANY_INFO,
  CONVEYOR_SOLUTIONS,
  MACHINES,
  PROCESS_STEPS,
  CLIENT_LOGOS,
  UNSCRAMBLER_SECTIONS,
} from './data/catalog.js';
import {
  FAQ_BANK,
  MODEL_SLUG_TO_MACHINE_ID,
  PATH_ALIASES,
  SEO_PAGES,
} from './data/seoData.js';
import {
  applySeoMeta,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
} from './utils/seo.js';
import { apiUrl } from './utils/api.js';
import Navbar from './components/Navbar.jsx';
import HeroSpotlight from './components/HeroSpotlight.jsx';
import BottleUnscramblerSection from './components/BottleUnscramblerSection.jsx';
import ConveyorSolutions from './components/ConveyorSolutions.jsx';
import LineFinderAndMatrix from './components/LineFinderAndMatrix.jsx';
import AboutProcessClients from './components/AboutProcessClients.jsx';
import QuoteContactSection from './components/QuoteContactSection.jsx';
import MachineDetailDialog from './components/MachineDetailDialog.jsx';
import MachineDetailPage from './components/MachineDetailPage.jsx';
import BlogsPage from './components/BlogsPage.jsx';
import SeoHubPage from './components/SeoHubPage.jsx';
import AdminBlogPanel from './components/AdminBlogPanel.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';

function normalizePathname(rawPath) {
  const trimmed = (rawPath || '/').replace(/\/+$/, '') || '/';
  return PATH_ALIASES[trimmed] && !PATH_ALIASES[trimmed].startsWith('/#')
    ? PATH_ALIASES[trimmed]
    : trimmed;
}

function parseMachineIdFromPath(pathname) {
  const norm = normalizePathname(pathname);
  if (MODEL_SLUG_TO_MACHINE_ID[norm]) {
    return MODEL_SLUG_TO_MACHINE_ID[norm];
  }
  const match = norm.match(/^\/machine\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function parseBlogStateFromPath(pathname) {
  const norm = normalizePathname(pathname);
  if (/^\/blogs?$/.test(norm)) {
    return { open: true, slug: null };
  }
  const match = norm.match(/^\/blogs?\/([^/]+)$/);
  if (match) {
    return { open: true, slug: decodeURIComponent(match[1]) };
  }
  return { open: false, slug: null };
}

function parseSeoPageFromPath(pathname) {
  const norm = normalizePathname(pathname);
  return SEO_PAGES[norm] || null;
}

function parseAdminFromPath(pathname) {
  const norm = normalizePathname(pathname);
  return norm === '/admin' || norm === '/admin/blogs';
}

export default function App() {
  const [blogPosts, setBlogPosts] = useState(DEFAULT_BLOG_POSTS);
  const [routeAdmin, setRouteAdmin] = useState(() =>
    parseAdminFromPath(window.location.pathname)
  );
  const [routeMachineId, setRouteMachineId] = useState(() =>
    parseMachineIdFromPath(window.location.pathname)
  );
  const [routeBlog, setRouteBlog] = useState(() =>
    parseBlogStateFromPath(window.location.pathname)
  );
  const [routeSeoPage, setRouteSeoPage] = useState(() =>
    parseSeoPageFromPath(window.location.pathname)
  );
  const [activeSection, setActiveSection] = useState('home');
  const [matrixFilter, setMatrixFilter] = useState('unscramblers');
  const [unscramblerTab, setUnscramblerTab] = useState('linear');
  const [selectedConveyorId, setSelectedConveyorId] = useState('air-conveyor');
  const [inspectedMachine, setInspectedMachine] = useState(null);
  const [quotePrefill, setQuotePrefill] = useState({ machine: '', speed: '' });

  const refreshBlogsFromApi = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/blogs'));
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (data.ok && Array.isArray(data.blogs) && data.blogs.length > 0) {
        setBlogPosts(data.blogs);
      }
    } catch {
      // Keep bundled default blogs if API or MySQL is offline
    }
  }, []);

  useEffect(() => {
    refreshBlogsFromApi();
  }, [refreshBlogsFromApi]);

  useEffect(() => {
    const raw = window.location.pathname.replace(/\/+$/, '') || '/';
    if (raw === '/linear-bottle-un-scrambler') {
      window.history.replaceState({}, '', '/linear-bottle-unscrambler');
      setRouteSeoPage(SEO_PAGES['/linear-bottle-unscrambler']);
    }

    const onPopState = () => {
      const path = window.location.pathname;
      setRouteAdmin(parseAdminFromPath(path));
      setRouteMachineId(parseMachineIdFromPath(path));
      setRouteBlog(parseBlogStateFromPath(path));
      setRouteSeoPage(parseSeoPageFromPath(path));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (routeAdmin || routeMachineId || routeBlog.open || routeSeoPage) return undefined;
    const ids = [
      'home',
      'bottle-unscrambler',
      'conveyors',
      'specifications',
      'about',
      'clients',
      'contact',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [routeAdmin, routeMachineId, routeBlog.open, routeSeoPage]);

  const activePageMachine = routeMachineId
    ? MACHINES.find((m) => m.id === routeMachineId) ?? null
    : null;

  useEffect(() => {
    if (routeAdmin) {
      applySeoMeta({
        title: 'Blog Admin Panel (MySQL) | Usha Machine Tools',
        description: 'Manage, create, edit and upload images for Usha Machine Tools blog posts.',
        canonicalPath: '/admin',
      });
      return;
    }

    if (routeSeoPage) {
      applySeoMeta({
        title: routeSeoPage.title,
        description: routeSeoPage.description,
        keywords: routeSeoPage.keywords,
        canonicalPath: routeSeoPage.route,
        jsonLdGraph: [
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: routeSeoPage.breadcrumbLabel, path: routeSeoPage.route },
          ]),
          buildFaqJsonLd(routeSeoPage.faqs),
        ],
      });
      return;
    }

    if (routeBlog.open) {
      const activePost = routeBlog.slug
        ? blogPosts.find((p) => p.slug === routeBlog.slug) ?? null
        : null;
      if (activePost) {
        applySeoMeta({
          title: activePost.seoTitle || `${activePost.title} | Usha Machine Tools`,
          description: activePost.metaDescription || activePost.excerpt,
          canonicalPath: `/blogs/${activePost.slug}`,
          ogType: 'article',
          imagePath: activePost.image,
          jsonLdGraph: [
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blogs' },
              { name: activePost.title, path: `/blogs/${activePost.slug}` },
            ]),
            buildArticleJsonLd(activePost),
          ],
        });
      } else {
        applySeoMeta({
          title: 'Packaging Automation Blog | Usha Machine Tools',
          description:
            'Guides on linear bottle unscramblers, soap billeting machines, string folding lines, vision orientation and packaging automation by Usha Machine Tools.',
          canonicalPath: '/blogs',
          jsonLdGraph: [
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blogs' },
            ]),
          ],
        });
      }
      return;
    }

    if (activePageMachine) {
      const path = window.location.pathname || `/machine/${activePageMachine.id}`;
      applySeoMeta({
        title: `${activePageMachine.code} ${activePageMachine.categoryLabel} | Usha Machine Tools`,
        description: `${activePageMachine.code} by Usha Machine Tools, Vasai East: ${activePageMachine.tagline} Speed ${activePageMachine.speedBadge}. Request a quote.`,
        keywords: `${activePageMachine.code}, ${activePageMachine.name}, ${activePageMachine.categoryLabel}, Usha Machine Tools`,
        canonicalPath: path,
        imagePath: activePageMachine.image,
        jsonLdGraph: [
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: activePageMachine.categoryLabel, path: '/linear-bottle-unscrambler' },
            { name: activePageMachine.code, path },
          ]),
          buildProductJsonLd(activePageMachine, path),
        ],
      });
      return;
    }

    applySeoMeta({
      title: 'Usha Machine Tools | Packaging Machine Manufacturer in India',
      description:
        'Usha Machine Tools, Vasai East: packaging machine manufacturer since 1984. Bottle unscramblers, vision orientation, soap billeting, string folding machines.',
      canonicalPath: '/',
      jsonLdGraph: [
        buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }]),
        buildFaqJsonLd(FAQ_BANK.slice(0, 6)),
      ],
    });
  }, [routeAdmin, routeSeoPage, routeBlog, activePageMachine, blogPosts]);

  const openAdminPage = () => {
    setInspectedMachine(null);
    setRouteMachineId(null);
    setRouteBlog({ open: false, slug: null });
    setRouteSeoPage(null);
    window.history.pushState({}, '', '/admin');
    setRouteAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBlogsPage = (slug = null) => {
    setInspectedMachine(null);
    setRouteAdmin(false);
    setRouteMachineId(null);
    setRouteSeoPage(null);
    const nextUrl = slug ? `/blogs/${encodeURIComponent(slug)}` : '/blogs';
    window.history.pushState({}, '', nextUrl);
    setRouteBlog({ open: true, slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPath = (path) => {
    const norm = normalizePathname(path);
    if (norm === '/admin' || norm === '/admin/blogs') {
      openAdminPage();
      return;
    }
    if (norm.startsWith('/#')) {
      navigateToSection(norm.slice(2));
      return;
    }
    if (norm === '/') {
      navigateToSection('home');
      return;
    }
    if (SEO_PAGES[norm]) {
      setInspectedMachine(null);
      setRouteAdmin(false);
      setRouteMachineId(null);
      setRouteBlog({ open: false, slug: null });
      window.history.pushState({}, '', norm);
      setRouteSeoPage(SEO_PAGES[norm]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const maybeMachine = parseMachineIdFromPath(norm);
    if (maybeMachine) {
      openMachinePage(maybeMachine);
      return;
    }
    if (norm.startsWith('/blog')) {
      openBlogsPage(null);
    }
  };

  const navigateToSection = (sectionId) => {
    if (sectionId === 'blogs') {
      openBlogsPage(null);
      return;
    }

    if (routeAdmin || routeMachineId || routeBlog.open || routeSeoPage) {
      window.history.pushState({}, '', sectionId === 'home' ? '/' : `/#${sectionId}`);
      setRouteAdmin(false);
      setRouteMachineId(null);
      setRouteBlog({ open: false, slug: null });
      setRouteSeoPage(null);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (sectionId === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
      return;
    }

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openMachinePage = (machineId) => {
    setInspectedMachine(null);
    setRouteAdmin(false);
    setRouteBlog({ open: false, slug: null });
    setRouteSeoPage(null);
    window.history.pushState({}, '', `/machine/${encodeURIComponent(machineId)}`);
    setRouteMachineId(machineId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestQuote = (machineName = '', speed = '') => {
    setQuotePrefill({ machine: machineName, speed });
    navigateToSection('contact');
  };

  const siblingMachines = activePageMachine
    ? activePageMachine.unscramblerGroup
      ? MACHINES.filter((m) => Boolean(m.unscramblerGroup))
      : MACHINES.filter((m) => m.category === activePageMachine.category)
    : MACHINES.filter((m) => Boolean(m.unscramblerGroup));

  return (
    <>
      <Navbar
        activeSection={
          routeAdmin || routeBlog.open
            ? 'blogs'
            : routeSeoPage || activePageMachine
            ? 'bottle-unscrambler'
            : activeSection
        }
        onNavigateSection={navigateToSection}
        onSelectCategory={setMatrixFilter}
        onSelectUnscramblerTab={setUnscramblerTab}
        onSelectConveyor={setSelectedConveyorId}
      />

      {routeAdmin ? (
        <AdminBlogPanel
          machines={MACHINES}
          onBlogsChanged={refreshBlogsFromApi}
          onOpenBlogSlug={(slug) => openBlogsPage(slug)}
          onBackHome={navigateToSection}
        />
      ) : routeSeoPage ? (
        <SeoHubPage
          page={routeSeoPage}
          machines={MACHINES}
          onNavigatePath={navigateToPath}
          onOpenMachinePage={openMachinePage}
          onBackHome={navigateToSection}
          onRequestQuote={handleRequestQuote}
        />
      ) : routeBlog.open ? (
        <BlogsPage
          posts={blogPosts}
          machines={MACHINES}
          activePostSlug={routeBlog.slug}
          onSelectPost={openBlogsPage}
          onBackHome={navigateToSection}
          onOpenMachinePage={openMachinePage}
          onRequestQuote={handleRequestQuote}
          onOpenAdmin={openAdminPage}
        />
      ) : activePageMachine ? (
        <MachineDetailPage
          machine={activePageMachine}
          siblingMachines={siblingMachines}
          onBackHome={navigateToSection}
          onOpenMachinePage={openMachinePage}
          onRequestQuote={handleRequestQuote}
        />
      ) : (
        <main>
          <HeroSpotlight
            machines={MACHINES}
            onInspectMachine={setInspectedMachine}
            onRequestQuote={handleRequestQuote}
          />

          <BottleUnscramblerSection
            sections={UNSCRAMBLER_SECTIONS}
            machines={MACHINES}
            activeTab={unscramblerTab}
            onSelectTab={setUnscramblerTab}
            onOpenMachinePage={openMachinePage}
            onInspectMachine={setInspectedMachine}
            onRequestQuote={handleRequestQuote}
          />

          <ConveyorSolutions
            conveyors={CONVEYOR_SOLUTIONS}
            selectedConveyorId={selectedConveyorId}
            onSelectConveyor={setSelectedConveyorId}
            onRequestQuote={handleRequestQuote}
          />

          <LineFinderAndMatrix
            machines={MACHINES}
            matrixFilter={matrixFilter}
            onSelectMatrixFilter={setMatrixFilter}
            onInspectMachine={setInspectedMachine}
            onRequestQuote={handleRequestQuote}
          />

          <AboutProcessClients
            company={COMPANY_INFO}
            processSteps={PROCESS_STEPS}
            clients={CLIENT_LOGOS}
            onNavigatePath={navigateToPath}
          />

          <QuoteContactSection
            company={COMPANY_INFO}
            machines={MACHINES}
            conveyors={CONVEYOR_SOLUTIONS}
            prefillMachine={quotePrefill.machine}
            prefillSpeed={quotePrefill.speed}
          />
        </main>
      )}

      <Footer
        company={COMPANY_INFO}
        onOpenBlogs={openBlogsPage}
        onNavigatePath={navigateToPath}
      />

      <WhatsAppFloat />

      <MachineDetailDialog
        machine={inspectedMachine}
        onClose={() => setInspectedMachine(null)}
        onRequestQuote={handleRequestQuote}
      />
    </>
  );
}
