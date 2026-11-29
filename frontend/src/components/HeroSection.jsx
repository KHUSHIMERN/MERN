import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Search, MapPin, Tag, Sparkles, Briefcase, Wrench, Heart, Palette, Users, PlusCircle, Mic 
} from 'lucide-react';
import { INDIAN_CITIES, POPULAR_CITIES, EVENT_CATEGORIES } from '../constants/locations';

const CATEGORY_ICONS = {
  Sparkles: Sparkles,
  Briefcase: Briefcase,
  Wrench: Wrench,
  Heart: Heart,
  Palette: Palette,
  Users: Users,
};

export function HeroSection({ onExplore, onRegister, onSearch, onSelectCity, onSelectCategory, onOpenVoiceSearch, stats = {} }) {
  const { t } = useTranslation();
  const [keyword, setKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    onSearch?.({
      search: keyword.trim(),
      location: selectedCity === 'All Locations' ? '' : selectedCity,
      category: selectedCategory,
    });
  };

  const handleCityClick = (city) => {
    const loc = city === 'All India' ? '' : city;
    setSelectedCity(loc);
    onSelectCity?.(loc);
  };

  const handleCategoryClick = (categoryKey) => {
    setSelectedCategory(categoryKey);
    onSelectCategory?.(categoryKey);
  };

  // Real DB statistics with graceful display
  const activeEventsCount = stats.totalEvents !== undefined ? stats.totalEvents : '...';
  const attendeesCount = stats.totalAttendees !== undefined ? stats.totalAttendees : '...';
  const citiesCount = stats.citiesCovered !== undefined ? stats.citiesCovered : '...';

  return (
    <section className="hero-section">
      <div className="hero-background-glow"></div>
      <div className="hero-content">
        <span className="hero-badge">{t('hero.badge', '✨ Connecting Communities Across India')}</span>
        <h1 className="hero-title">{t('hero.title', 'Discover Events. Connect with Your Community.')}</h1>
        <p className="hero-subtitle">
          {t('hero.subtitle', 'Join workshops, cultural festivals, tech meetups, and charity drives happening in your city.')}
        </p>

        {/* Modern Search & Location Selector Bar */}
        <div className="hero-search-card">
          <form className="hero-search-form" onSubmit={handleHeroSearchSubmit} role="search">
            <div className="hero-search-field hero-keyword-field">
              <Search size={18} className="hero-field-icon" aria-hidden="true" />
              <input
                type="text"
                className="hero-input"
                placeholder={t('hero.searchPlaceholder', 'Event name or keywords...')}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                aria-label="Event name or keywords"
              />
              {onOpenVoiceSearch && (
                <button
                  type="button"
                  className="hero-voice-search-btn"
                  onClick={onOpenVoiceSearch}
                  title={t('voice.openVoiceSearch', 'Search events using Voice Assistant (English / हिन्दी)')}
                  aria-label="Voice Search Assistant"
                >
                  <Mic size={18} />
                </button>
              )}
            </div>

            <div className="hero-search-divider"></div>

            <div className="hero-search-field hero-location-field">
              <MapPin size={18} className="hero-field-icon" aria-hidden="true" />
              <select
                className="hero-select"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filter by Indian City or State"
              >
                <option value="">{t('hero.allLocations', 'All Indian Cities')}</option>
                {INDIAN_CITIES.map((loc) => (
                  <option key={`${loc.state}-${loc.city}`} value={loc.city === 'All Locations' ? '' : loc.city}>
                    {loc.city === 'All Locations' ? 'All Locations' : `${loc.city}, ${loc.state}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="hero-search-divider"></div>

            <div className="hero-search-field hero-category-field">
              <Tag size={18} className="hero-field-icon" aria-hidden="true" />
              <select
                className="hero-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by Event Category"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary hero-search-submit-btn" aria-label="Search events">
              <Search size={18} />
              <span>{t('hero.searchBtn', 'Find Events')}</span>
            </button>
          </form>

          {/* Popular Cities Quick Pills */}
          <div className="hero-popular-cities">
            <span className="popular-cities-label">{t('hero.popularCities', 'Popular Cities:')}</span>
            <div className="popular-cities-list">
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  className={`city-pill ${selectedCity === (city === 'All India' ? '' : city) ? 'active' : ''}`}
                  onClick={() => handleCityClick(city)}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Browse Event Categories Section */}
        <div className="hero-categories-section">
          <div className="hero-categories-header">
            <h3 className="hero-categories-title">{t('hero.browseCategories', 'Browse Event Categories')}</h3>
          </div>
          <div className="hero-categories-grid">
            {EVENT_CATEGORIES.map((cat) => {
              const IconComp = CATEGORY_ICONS[cat.icon] || Sparkles;
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  className={`category-card-pill ${isActive ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat.key)}
                >
                  <span className="category-card-icon">
                    <IconComp size={18} />
                  </span>
                  <span className="category-card-name">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="hero-actions">
          <button type="button" className="btn-primary hero-btn" onClick={onExplore}>
            <Search size={18} /> {t('hero.exploreBtn', 'Explore All Events')}
          </button>
          <button type="button" className="btn-secondary hero-btn" onClick={onRegister}>
            <PlusCircle size={18} /> {t('hero.createBtn', 'Host an Event')}
          </button>
        </div>

        {/* Community Impact Statistics - ONLY from actual Database Data */}
        <div className="hero-stats-grid">
          <div className="stat-card">
            <span className="stat-number">{activeEventsCount}</span>
            <span className="stat-label">{t('hero.stats.activeEvents', 'Active Events')}</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{attendeesCount}</span>
            <span className="stat-label">{t('hero.stats.totalAttendees', 'Community Attendees')}</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{citiesCount}</span>
            <span className="stat-label">{t('hero.stats.citiesCovered', 'Cities Across India')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
