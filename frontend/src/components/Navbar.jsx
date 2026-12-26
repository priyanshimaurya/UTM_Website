import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';

const SOLUTIONS_SUBMENU = [
  { path: '/linear-bottle-unscrambler', label: 'Linear Bottle Un-Scramblers', badge: 'UNS Series' },
  { path: '/jar-unscrambler-machine', label: 'Jar Un-Scrambler', badge: 'UNJ-300' },
  { path: '/machine/rotary-bottle-unscrambler', label: 'Rotary Bottle Un-Scrambler', badge: 'Rotary' },
  { path: '/string-folding-machine', label: 'String Folding Solutions', badge: 'SFM Series' },
  { path: '/soap-billeting-machine', label: 'Soap Billeting Solutions', badge: 'SBM Series' },
  { path: '/vision-based-orientation-solutions', label: 'Vision Based Orientation', badge: 'SOR Series' },
];

const CONVEYOR_SUBMENU = [
  { section: 'conveyors', value: 'air-conveyor', label: 'Air Conveyor', badge: 'Linear / Y / U' },
  { section: 'conveyors', value: 'vacuum-conveyor', label: 'Vacuum Conveyor', badge: 'Linear / Twin' },
  { section: 'conveyors', value: 'roller-conveyor', label: 'Roller Conveyor', badge: 'Bend / Traffic' },
  { section: 'conveyors', value: 'slat-conveyor', label: 'Slat Conveyor', badge: 'Custom Line' },
  { section: 'conveyors', value: 'belt-conveyor', label: 'Belt Conveyor', badge: 'Flat / Inclined' },
];

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About Us', href: '#about' },
  { id: 'packaging-solutions', label: 'Packaging Solutions', href: '#packaging-solutions', submenu: SOLUTIONS_SUBMENU },
  { id: 'conveyors', label: 'Conveyor Solutions', href: '#conveyors', submenu: CONVEYOR_SUBMENU },
  { id: 'clients', label: 'Clientele', href: '#clients' },
  { id: 'blogs', label: 'Blogs', href: '/blogs' },
  { id: 'contact', label: 'Contact Us', href: '#contact' },
];

export default function Navbar({
  activeSection,
  onNavigateSection,
  onNavigatePath,
  onSelectConveyor,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileSubId, setOpenMobileSubId] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [hoverPreviewId, setHoverPreviewId] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdownId(null);
        setHoverPreviewId(null);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setOpenDropdownId(null);
        setHoverPreviewId(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSubItemClick = (sub) => {
    if (sub.path && onNavigatePath) {
      onNavigatePath(sub.path);
    } else if (sub.section === 'conveyors') {
      if (onSelectConveyor) onSelectConveyor(sub.value);
      onNavigateSection('conveyors');
    }
    setOpenDropdownId(null);
    setHoverPreviewId(null);
    setMobileOpen(false);
    setOpenMobileSubId(null);
  };

  const handleTriggerClick = (id) => {
    if (openDropdownId === id && hoverPreviewId === id) {
      setHoverPreviewId(null);
      return;
    }
    setHoverPreviewId(null);
    setOpenDropdownId((prev) => (prev === id ? null : id));
  };

  const handleMouseEnter = (id) => {
    if (window.matchMedia('(hover: hover)').matches && openDropdownId !== id) {
      setHoverPreviewId(id);
      setOpenDropdownId(id);
    }
  };

  const handleMouseLeave = (id) => {
    if (hoverPreviewId === id) {
      setOpenDropdownId(null);
      setHoverPreviewId(null);
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          className="site-logo"
          href="/"
          aria-label="Usha Machine Tools Home"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('home');
          }}
        >
          <img
            src="/assets/umt-logo.png"
            alt="Usha Machine Tools — Delivers the Packaging Solution You Need"
          />
        </a>

        <nav className="site-nav" aria-label="Primary" ref={navRef}>
          <ul className="nav-list">
            {NAV_LINKS.map((item) => {
              if (item.submenu) {
                const isOpen = openDropdownId === item.id;
                const isCurrent = activeSection === item.id;

                return (
                  <li
                    key={item.id}
                    className="nav-dropdown"
                    onMouseEnter={() => handleMouseEnter(item.id)}
                    onMouseLeave={() => handleMouseLeave(item.id)}
                    onBlur={(e) => {
                      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
                        setOpenDropdownId((prev) => (prev === item.id ? null : prev));
                        setHoverPreviewId((prev) => (prev === item.id ? null : prev));
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="nav-dropdown-trigger"
                      aria-expanded={isOpen}
                      aria-controls={`${item.id}-submenu`}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => handleTriggerClick(item.id)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>

                    {isOpen && (
                      <ul id={`${item.id}-submenu`} className="nav-submenu">
                        {item.submenu.map((sub, sIdx) => (
                          <li key={`${sub.label}-${sIdx}`}>
                            <a
                              href={sub.path || item.href}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSubItemClick(sub);
                              }}
                            >
                              <span>{sub.label}</span>
                              {sub.badge && (
                                <span className="nav-submenu__badge">{sub.badge}</span>
                              )}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <a
                    href={item.href.startsWith('/') ? item.href : `/${item.href}`}
                    className="nav-link"
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="btn btn--primary btn--sm nav-cta-btn"
            onClick={() => onNavigateSection('contact')}
          >
            Get Quote
          </button>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </nav>
      </div>

      {mobileOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer">
          <div className="container">
            <ul className="mobile-drawer__list">
              {NAV_LINKS.map((item) =>
                item.submenu ? (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="mobile-drawer__dropdown-btn"
                      aria-expanded={openMobileSubId === item.id}
                      aria-controls={`mobile-${item.id}-submenu`}
                      onClick={() =>
                        setOpenMobileSubId((prev) => (prev === item.id ? null : item.id))
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        style={{
                          transform:
                            openMobileSubId === item.id ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>
                    {openMobileSubId === item.id && (
                      <ul id={`mobile-${item.id}-submenu`} className="mobile-drawer__sublist">
                        {item.submenu.map((sub, sIdx) => (
                          <li key={`${sub.label}-${sIdx}`}>
                            <a
                              href={sub.path || item.href}
                              onClick={(e) => {
                                e.preventDefault();
                                handleSubItemClick(sub);
                              }}
                            >
                              {sub.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={item.id}>
                    <a
                      href={item.href.startsWith('/') ? item.href : `/${item.href}`}
                      aria-current={activeSection === item.id ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileOpen(false);
                        onNavigateSection(item.id);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
