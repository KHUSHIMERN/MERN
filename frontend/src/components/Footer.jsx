import React from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Mail, Phone, MapPin, Globe } from 'lucide-react';

export function Footer({ setActiveTab }) {
  const { t } = useTranslation();

  return (
    <footer className="global-footer">
      <div className="footer-container">
        <div className="footer-col about-col">
          <div className="footer-brand">
            <span className="brand-logo-icon">✨</span>
            <span className="brand-title">{t('header.brand', 'CommunityConnect')}</span>
          </div>
          <p className="footer-text">
            {t(
              'footer.aboutText',
              'CommunityConnect is a modern platform empowering individuals and local organizations to host, discover, and participate in vibrant community events across India.'
            )}
          </p>
          <div className="footer-tagline">
            <Globe size={15} /> <span>Connecting neighborhoods across Tier 1, 2, 3 & 4 cities.</span>
          </div>
        </div>

        <div className="footer-col links-col">
          <h4 className="footer-heading">{t('footer.quickLinksTitle', 'Quick Links')}</h4>
          <ul className="footer-links-list">
            <li>
              <button type="button" onClick={() => setActiveTab('events')}>
                {t('header.nav.events', 'Discover Events')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => setActiveTab('fallbackDemo')}>
                {t('header.nav.fallbackDemo', 'System Diagnostics')}
              </button>
            </li>
            <li>
              <a href="#events" className="footer-link">
                Popular Categories
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col contact-col">
          <h4 className="footer-heading">{t('footer.contactTitle', 'Contact & Support')}</h4>
          <ul className="footer-contact-list">
            <li>
              <Mail size={15} className="footer-contact-icon" />
              <span>
                <strong>{t('footer.emailLabel', 'Email:')}</strong> support@communityconnect.in
              </span>
            </li>
            <li>
              <Phone size={15} className="footer-contact-icon" />
              <span>
                <strong>{t('footer.phoneLabel', 'Helpline:')}</strong> +91 1800 123 4567
              </span>
            </li>
            <li>
              <MapPin size={15} className="footer-contact-icon" />
              <span>
                <strong>{t('footer.addressLabel', 'Offices:')}</strong> New Delhi, Bengaluru & Jaipur, India
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p className="copyright-text">
          {t('footer.copyright', '© 2026 CommunityConnect Platform. All rights reserved. Made with ')}
          <Heart size={14} style={{ color: '#ef4444', verticalAlign: 'middle', display: 'inline' }} /> for communities across India.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
