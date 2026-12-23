import { ArrowUp, ChevronRight, Clock, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer({ company, onOpenBlogs, onNavigatePath }) {
  const handlePathClick = (e, path) => {
    if (onNavigatePath) {
      e.preventDefault();
      onNavigatePath(path);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logos">
              <img
                src="/assets/umt-logo.png"
                alt="Usha Machine Tools"
                style={{ height: '38px', width: 'auto' }}
              />
              <span className="footer-logos__divider" aria-hidden="true" />
              <img
                src="/assets/fagu-logo.png"
                alt="FAGU Packaging India Pvt. Ltd."
                style={{ height: '32px', width: 'auto' }}
              />
            </div>

            <p className="footer-brand__desc">
              Usha Machine Tools — packaging machine manufacturer in Vasai East, Mumbai since 1984.{' '}
              450+ bottle unscramblers, soap billeting, string folding &amp; conveyor lines installed.
            </p>

            <div className="footer-badges">
              <span className="footer-badge">Est. {company.foundedUMT}</span>
              <span className="footer-badge">{company.machinesInstalled || '450+'} Machines</span>
              <span className="footer-badge">{company.experienceYears} Yrs Heritage</span>
            </div>

            <div className="footer-social-links">
              <a
                href={company.linkedinUrl || 'https://www.linkedin.com/company/usha-machine-tools-packaging'}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={company.youtubeUrl || 'https://www.youtube.com/@USHA_MACHINE_TOOLS'}
                target="_blank"
                rel="noreferrer"
              >
                YouTube
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={company.mapUrl || 'https://maps.google.com/maps?cid=5008944211206604803'}
                target="_blank"
                rel="noreferrer"
              >
                Google Maps
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-col__title">Solutions &amp; Hubs</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="/linear-bottle-unscrambler"
                  onClick={(e) => handlePathClick(e, '/linear-bottle-unscrambler')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Linear Bottle Unscramblers</span>
                </a>
              </li>
              <li>
                <a
                  href="/jar-unscrambler-machine"
                  onClick={(e) => handlePathClick(e, '/jar-unscrambler-machine')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Jar Unscrambler (UNJ-300)</span>
                </a>
              </li>
              <li>
                <a
                  href="/string-folding-machine"
                  onClick={(e) => handlePathClick(e, '/string-folding-machine')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>String Folding (SFM Series)</span>
                </a>
              </li>
              <li>
                <a
                  href="/soap-billeting-machine"
                  onClick={(e) => handlePathClick(e, '/soap-billeting-machine')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Soap Billeting (SBM Series)</span>
                </a>
              </li>
              <li>
                <a
                  href="/vision-based-orientation-solutions"
                  onClick={(e) => handlePathClick(e, '/vision-based-orientation-solutions')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Vision Orientation (SOR-1)</span>
                </a>
              </li>
              <li>
                <a
                  href="/conveyor-solutions"
                  onClick={(e) => handlePathClick(e, '/conveyor-solutions')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Packaging Conveyor Systems</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col__title">Company &amp; Locations</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="/packaging-machine-manufacturer-mumbai"
                  onClick={(e) => handlePathClick(e, '/packaging-machine-manufacturer-mumbai')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Manufacturer in Mumbai</span>
                </a>
              </li>
              <li>
                <a
                  href="/packaging-machine-manufacturer-vasai"
                  onClick={(e) => handlePathClick(e, '/packaging-machine-manufacturer-vasai')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Vasai East Factory &amp; Demo</span>
                </a>
              </li>
              <li>
                <a
                  href="/industries/pharma"
                  onClick={(e) => handlePathClick(e, '/industries/pharma')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Pharma &amp; FMCG Industries</span>
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handlePathClick(e, '/faq')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>FAQs (25 Answers)</span>
                </a>
              </li>
              <li>
                <a
                  href="/blogs"
                  onClick={(e) => {
                    if (onOpenBlogs) {
                      e.preventDefault();
                      onOpenBlogs(null);
                    }
                  }}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Blogs</span>
                </a>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => handlePathClick(e, '/privacy-policy')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Privacy Policy</span>
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => handlePathClick(e, '/admin')}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>Blog Admin Panel</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col__title">Manufacturing HQ</h4>
            <ul className="footer-contact-list">
              <li>
                <span className="footer-contact-icon" aria-hidden="true">
                  <Phone size={14} />
                </span>
                <div>
                  <a href="tel:+918380096690">+91 83800 96690</a>
                  <span>Tanmay Nayak (Also WhatsApp)</span>
                </div>
              </li>
              <li>
                <span className="footer-contact-icon" aria-hidden="true">
                  <Phone size={14} />
                </span>
                <div>
                  <a href="tel:+919930931031">+91 99309 31031</a>
                  <span>Mr. Gurudas Nayak</span>
                </div>
              </li>
              <li>
                <span className="footer-contact-icon" aria-hidden="true">
                  <Mail size={14} />
                </span>
                <div>
                  <a href={`mailto:${company.salesEmail}`}>{company.salesEmail}</a>
                  <span>Sales &amp; Engineering Desk</span>
                </div>
              </li>
              <li>
                <span className="footer-contact-icon" aria-hidden="true">
                  <MapPin size={14} />
                </span>
                <div>
                  <span>{company.address}</span>
                </div>
              </li>
              <li>
                <span className="footer-contact-icon" aria-hidden="true">
                  <Clock size={14} />
                </span>
                <div>
                  <span>{company.hours || 'Monday–Saturday, 8:30 AM–7:00 PM; Sunday closed'}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} {company.brandName} · {company.subBrand}. All rights
            reserved.
          </span>
          <div className="footer-bottom__right">
            <span>Packaging Machine Manufacturer Since {company.foundedUMT}</span>
            <a href="/#home" className="footer-top-link" aria-label="Back to top">
              <ArrowUp size={14} aria-hidden="true" />
              <span>Top</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
