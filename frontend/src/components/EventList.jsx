import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';
import { confirmedCount, hasActiveRsvp, isEventFull, rsvpStatus, rsvpStatusLabel } from '../utils/rsvpState';
import { 
  RefreshCw, AlertCircle, Filter, MapPin, Calendar, CalendarDays, Users, Building2, Globe, RotateCcw, X, ChevronLeft, ChevronRight, SlidersHorizontal, Search, Mic, Tag, Compass 
} from 'lucide-react';
import { INDIAN_CITIES, POPULAR_CITIES } from '../constants/locations';
import { recordInteraction } from '../utils/recommendationApi';
import AttendanceMetrics from './AttendanceMetrics';

function formatEventDisplayDate(evt) {
  let dateStr = '';
  if (evt.startDate) {
    const d = new Date(evt.startDate);
    if (!isNaN(d.getTime())) {
      dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  }
  if (!dateStr && evt.date) {
    const parsed = new Date(evt.date);
    if (!isNaN(parsed.getTime())) {
      dateStr = parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    } else {
      dateStr = evt.date;
    }
  }
  if (!dateStr) dateStr = 'Upcoming';

  const timeStr = evt.time && typeof evt.time === 'string' ? evt.time.trim() : '';
  return timeStr ? `${dateStr} | ${timeStr}` : dateStr;
}

function formatEventDisplayLocation(evt) {
  let place = '';
  if (typeof evt.location === 'object' && evt.location !== null) {
    place = (evt.location.placeName || '').trim();
  } else if (typeof evt.location === 'string') {
    place = evt.location.trim();
  }
  const city = (evt.city || '').trim();

  if (!place && !city) return 'Online';
  if (!place) return city;
  if (!city) return place;
  if (place.toLowerCase() === 'online') return 'Online';
  if (place.toLowerCase().includes(city.toLowerCase())) return place;
  return `${place}, ${city}`;
}

export function EventList({ onSelectEvent, onRequireLogin, onOpenVoiceSearch, refreshKey = 0, heroFilters = null, onStatsComputed }) {
  const { t } = useTranslation();
  const { user, fetchProfile } = useAuth();
  const showToast = useToast();
  const { refreshNotifications } = useNotifications();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [isFreeFilter, setIsFreeFilter] = useState('all'); // 'all' | 'free' | 'paid'
  const [quickDateFilter, setQuickDateFilter] = useState('all'); // 'all' | 'today' | 'this_week' | 'this_weekend'
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [rsvpLoadingId, setRsvpLoadingId] = useState(null);

  const handleQuickDateSelect = (key) => {
    setQuickDateFilter(key);
    setPage(1);

    const now = new Date();
    if (key === 'all') {
      setStartDateFilter('');
      setEndDateFilter('');
    } else if (key === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      setStartDateFilter(todayStr);
      setEndDateFilter(todayStr);
    } else if (key === 'this_week') {
      const todayStr = now.toISOString().split('T')[0];
      const endWeek = new Date(now);
      endWeek.setDate(now.getDate() + 7);
      setStartDateFilter(todayStr);
      setEndDateFilter(endWeek.toISOString().split('T')[0]);
    } else if (key === 'this_weekend') {
      const day = now.getDay();
      const diffToSat = (6 - day + 7) % 7;
      const sat = new Date(now);
      sat.setDate(now.getDate() + diffToSat);
      const sun = new Date(sat);
      sun.setDate(sat.getDate() + 1);
      setStartDateFilter(sat.toISOString().split('T')[0]);
      setEndDateFilter(sun.toISOString().split('T')[0]);
    }
  };

  // Sync filters from hero section when user initiates search or selects city/category from hero
  useEffect(() => {
    if (heroFilters) {
      if (heroFilters.search !== undefined) setSearchTerm(heroFilters.search);
      if (heroFilters.category !== undefined) setSelectedCategory(heroFilters.category);
      if (heroFilters.location !== undefined) setLocationFilter(heroFilters.location);
      if (heroFilters.dateRange) {
        if (heroFilters.dateRange.startDate) setStartDateFilter(heroFilters.dateRange.startDate);
        if (heroFilters.dateRange.endDate) setEndDateFilter(heroFilters.dateRange.endDate);
      }
      setPage(1);
    }
  }, [heroFilters]);

  const categories = [
    { key: 'all', label: t('events.filterAll', 'All Events') },
    { key: 'Career & Jobs', label: 'Career & Jobs' },
    { key: 'Skill Workshops', label: 'Skill Workshops' },
    { key: 'Health & Wellness', label: 'Health & Wellness' },
    { key: 'Cultural Festivals', label: 'Cultural Festivals' },
    { key: 'Civic & Community', label: 'Civic & Community' },
  ];

  const languages = [
    { key: 'all', label: 'All Languages' },
    { key: 'en', label: 'English (en)' },
    { key: 'hi', label: 'Hindi (hi)' },
    { key: 'kn', label: 'Kannada (kn)' },
  ];

  const fetchEvents = React.useCallback(async () => {
    try {
      void refreshKey;
      setLoading(true);
      setError(null);

      // Build combined query parameters
      const params = {};
      if (selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }
      if (locationFilter.trim()) {
        params.location = locationFilter.trim();
      }
      if (isFreeFilter !== 'all') {
        params.isFree = isFreeFilter === 'free' ? 'true' : 'false';
      }
      if (startDateFilter) {
        params.startDate = startDateFilter;
      }
      if (endDateFilter) {
        params.endDate = endDateFilter;
      }
      if (languageFilter !== 'all') {
        params.language = languageFilter;
      }
      params.page = page;
      params.pageSize = pageSize;

      const eventsRes = await axios.get('/api/events', { params });
      const fetchedEvents = eventsRes.data.events || eventsRes.data.data || (Array.isArray(eventsRes.data) ? eventsRes.data : []);
      setEvents(fetchedEvents);

      if (eventsRes.data.total !== undefined) {
        setPagination({
          total: Number(eventsRes.data.total) || fetchedEvents.length,
          totalPages: Number(eventsRes.data.totalPages) || 1,
        });
      } else {
        setPagination({
          total: fetchedEvents.length,
          totalPages: 1,
        });
      }

      // Compute truthful database impact statistics
      if (typeof onStatsComputed === 'function') {
        const totalEventsCount = Number(eventsRes.data.total) || fetchedEvents.length;
        const totalAttendeesSum = fetchedEvents.reduce((acc, ev) => {
          const registered = (ev.attendees && ev.attendees.length) || 0;
          return acc + registered;
        }, 0);
        const distinctCities = new Set(fetchedEvents.map((ev) => ev.city).filter(Boolean));
        onStatsComputed({
          totalEvents: totalEventsCount,
          totalAttendees: totalAttendeesSum,
          citiesCovered: distinctCities.size,
        });
      }
    } catch (err) {
      console.error('Fetch events error:', err);
      setError('Failed to load events from backend server.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchTerm, locationFilter, isFreeFilter, startDateFilter, endDateFilter, languageFilter, page, pageSize, refreshKey, user?._id]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Compute active filters list for visual tags
  const activeFilters = [];
  if (searchTerm.trim()) {
    activeFilters.push({
      id: 'search',
      label: `Search: "${searchTerm.trim()}"`,
      clear: () => { setSearchTerm(''); setPage(1); }
    });
  }
  if (selectedCategory !== 'all') {
    activeFilters.push({
      id: 'category',
      label: `Category: ${selectedCategory}`,
      clear: () => { setSelectedCategory('all'); setPage(1); }
    });
  }
  if (locationFilter.trim()) {
    activeFilters.push({
      id: 'location',
      label: `City: ${locationFilter.trim()}`,
      clear: () => { setLocationFilter(''); setPage(1); }
    });
  }
  if (isFreeFilter !== 'all') {
    activeFilters.push({
      id: 'isFree',
      label: isFreeFilter === 'free' ? 'Free Entry' : 'Paid Tickets',
      clear: () => { setIsFreeFilter('all'); setPage(1); }
    });
  }
  if (quickDateFilter !== 'all') {
    const qLabels = {
      today: 'Today',
      this_week: 'This Week',
      this_weekend: 'This Weekend',
    };
    activeFilters.push({
      id: 'quickDate',
      label: `Date: ${qLabels[quickDateFilter] || quickDateFilter}`,
      clear: () => { setQuickDateFilter('all'); setStartDateFilter(''); setEndDateFilter(''); setPage(1); }
    });
  } else {
    if (startDateFilter) {
      activeFilters.push({
        id: 'startDate',
        label: `From: ${startDateFilter}`,
        clear: () => { setStartDateFilter(''); setPage(1); }
      });
    }
    if (endDateFilter) {
      activeFilters.push({
        id: 'endDate',
        label: `To: ${endDateFilter}`,
        clear: () => { setEndDateFilter(''); setPage(1); }
      });
    }
  }
  if (languageFilter !== 'all') {
    const langLabel = languages.find((l) => l.key === languageFilter)?.label || languageFilter;
    activeFilters.push({
      id: 'language',
      label: `Language: ${langLabel}`,
      clear: () => { setLanguageFilter('all'); setPage(1); }
    });
  }

  const handleResetAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setLocationFilter('');
    setIsFreeFilter('all');
    setQuickDateFilter('all');
    setStartDateFilter('');
    setEndDateFilter('');
    setLanguageFilter('all');
    setPage(1);
  };

  const handleCategorySelect = (key) => {
    setSelectedCategory(key);
    setPage(1);
    // Record filter interaction
    if (user?._id && key !== 'all') {
      recordInteraction({
        userId: user._id,
        interactionType: 'filter',
        category: key,
        city: user?.city || '',
        language: user?.preferredLanguage || 'en',
        metadata: { filterType: 'category', value: key },
      });
    }
  };

  const handleToggleRsvp = async (evt) => {
    if (!user) {
      showToast('Please log in with a verified account to RSVP.', 'info');
      onRequireLogin?.();
      return;
    }

    const eventId = evt._id || evt.id;
    const isAlreadyRsvped = hasActiveRsvp(evt) || isUserRsvped(evt);

    try {
      setRsvpLoadingId(eventId);
      if (isAlreadyRsvped) {
        await axios.delete(`/api/events/${eventId}/rsvp`);
        showToast('RSVP cancelled successfully.', 'success');
      } else {
        const response = await axios.post(`/api/events/${eventId}/rsvp`);
        if (response.data?.status === 'waitlist') {
          showToast(`Event is full. You joined the waitlist at position ${response.data.waitlistPosition}.`, 'warning');
        } else {
          showToast('Your RSVP is confirmed.', 'success');
        }
        // Record RSVP interaction to improve future recommendations
        recordInteraction({
          userId: user._id,
          eventId: eventId,
          interactionType: 'rsvp',
          category: evt.category || '',
          city: evt.city || user?.city || '',
          language: evt.language || user?.preferredLanguage || 'en',
          metadata: { source: 'event-list' },
        });
      }
      await Promise.allSettled([
        fetchProfile(),
        fetchEvents(),
        refreshNotifications({ quiet: true }),
      ]);
    } catch (err) {
      showToast(err.response?.data?.message || 'RSVP operation failed.', 'error');
    } finally {
      setRsvpLoadingId(null);
    }
  };

  const isUserRsvped = (evt) => {
    if (!user) return false;
    if (hasActiveRsvp(evt)) return true;
    const eventId = (evt._id || evt.id)?.toString();
    const userRsvps = (user.rsvpedEvents || []).map((id) => (typeof id === 'object' ? id._id?.toString() : id?.toString()));
    const attendeeUsers = (evt.attendees || []).map((a) => (typeof a.user === 'object' ? a.user?._id?.toString() : a.user?.toString()));
    return userRsvps.includes(eventId) || attendeeUsers.includes(user._id?.toString());
  };

  return (
    <section className="events-section" id="events">
      <div className="section-header">
        <h2 className="section-title">{t('events.sectionTitle', 'Upcoming Community Events')}</h2>
        <p className="section-subtitle">
          {t('events.sectionSubtitle', 'Find events tailored to your interests and connect with like-minded people in your city.')}
        </p>
      </div>

      {/* Organizer Attendance Metrics Section */}
      {user && user.role === 'organizer' && (
        <div style={{ marginBottom: '32px' }}>
          <AttendanceMetrics organizerId={user._id || user.id} />
        </div>
      )}

      {/* Smart City Discovery Bar (Across India) */}
      <div className="smart-city-discovery-card" role="region" aria-label="Smart City-Based Event Discovery">
        <div className="city-discovery-top">
          <div className="city-discovery-branding">
            <span className="city-pin-badge" aria-hidden="true">
              <Compass size={22} />
            </span>
            <div>
              <h3 className="city-discovery-heading">Smart City-Based Event Discovery</h3>
              <p className="city-discovery-subheading">
                Explore local community gatherings, tech workshops, cultural festivals, and initiatives across India
              </p>
            </div>
          </div>

          {/* Search by City Name & City Dropdown */}
          <div className="city-search-controls">
            <div className="city-search-input-wrap">
              <MapPin size={16} className="city-input-icon" aria-hidden="true" />
              <input
                type="text"
                className="city-search-input"
                placeholder="Search by Indian city name..."
                value={locationFilter}
                onChange={(e) => {
                  setLocationFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Search events by city name"
              />
              {locationFilter && (
                <button
                  type="button"
                  className="city-clear-btn"
                  onClick={() => {
                    setLocationFilter('');
                    setPage(1);
                  }}
                  aria-label="Clear city filter"
                >
                  ✕
                </button>
              )}
            </div>

            <select
              className="city-dropdown-select"
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value === 'All Locations' ? '' : e.target.value);
                setPage(1);
              }}
              aria-label="Select city from list across India"
            >
              <option value="">All Indian Cities</option>
              {INDIAN_CITIES.map((loc) => (
                <option key={`${loc.state}-${loc.city}`} value={loc.city === 'All Locations' ? '' : loc.city}>
                  {loc.city === 'All Locations' ? 'All Locations' : `${loc.city}, ${loc.state} (${loc.tier})`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Popular Indian City Quick Pills */}
        <div className="popular-cities-pills-bar">
          <span className="popular-cities-title">Popular Hubs:</span>
          <div className="popular-cities-pills-list">
            <button
              type="button"
              className={`city-hub-pill ${!locationFilter ? 'active' : ''}`}
              onClick={() => {
                setLocationFilter('');
                setPage(1);
              }}
            >
              All India
            </button>
            {POPULAR_CITIES.filter(c => c !== 'All India').map((cityName) => (
              <button
                key={cityName}
                type="button"
                className={`city-hub-pill ${locationFilter.toLowerCase() === cityName.toLowerCase() ? 'active' : ''}`}
                onClick={() => {
                  setLocationFilter(cityName);
                  setPage(1);
                }}
              >
                {cityName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Controls Bar: Search + Category Filters + Advanced Multi-Criteria Panel */}
      <div className="events-controls">
        <div className="search-bar-row">
          <div className="search-bar">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder={t('events.searchPlaceholder', 'Search events by title, city, or category...')}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              aria-label="Search events"
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                aria-label="Clear search input"
              >
                ✕
              </button>
            )}
            {onOpenVoiceSearch && (
              <button
                type="button"
                className="search-voice-btn"
                onClick={onOpenVoiceSearch}
                title={t('voice.openVoiceSearch', 'Search events using Voice Assistant (English / हिन्दी)')}
                aria-label="Voice Search Assistant"
              >
                <Mic size={18} />
              </button>
            )}
          </div>

          <button
            type="button"
            className={`advanced-filter-toggle-btn ${showAdvancedFilters ? 'active' : ''}`}
            onClick={() => setShowAdvancedFilters((prev) => !prev)}
            aria-expanded={showAdvancedFilters}
            aria-label="Toggle advanced filters panel"
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
            {(locationFilter || startDateFilter || endDateFilter || languageFilter !== 'all') && (
              <span className="filter-count-badge">
                {[Boolean(locationFilter), Boolean(startDateFilter), Boolean(endDateFilter), languageFilter !== 'all'].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Category Tabs */}
        <div className="category-filter-tabs" style={{ flexWrap: 'wrap' }} role="tablist" aria-label="Event category filters">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.key}
              className={`category-tab ${selectedCategory === cat.key ? 'active' : ''}`}
              onClick={() => handleCategorySelect(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Secondary Filter Row: Admission/Pricing Toggle & Quick Date Chips */}
        <div className="discovery-secondary-row">
          {/* Free and Paid Events Filter */}
          <div className="pricing-filter-group" role="radiogroup" aria-label="Filter events by admission cost">
            <span className="filter-group-label"><Tag size={13} /> Admission:</span>
            <div className="pricing-segmented-control">
              <button
                type="button"
                role="radio"
                aria-checked={isFreeFilter === 'all'}
                className={`pricing-toggle-btn ${isFreeFilter === 'all' ? 'active' : ''}`}
                onClick={() => { setIsFreeFilter('all'); setPage(1); }}
              >
                All Events
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isFreeFilter === 'free'}
                className={`pricing-toggle-btn ${isFreeFilter === 'free' ? 'active' : ''}`}
                onClick={() => { setIsFreeFilter('free'); setPage(1); }}
              >
                Free Entry
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isFreeFilter === 'paid'}
                className={`pricing-toggle-btn ${isFreeFilter === 'paid' ? 'active' : ''}`}
                onClick={() => { setIsFreeFilter('paid'); setPage(1); }}
              >
                Paid Tickets
              </button>
            </div>
          </div>

          {/* Quick Date Chips */}
          <div className="date-quick-chips-group" role="group" aria-label="Quick date filters">
            <span className="filter-group-label"><Calendar size={13} /> Date:</span>
            <div className="date-chips-list">
              <button
                type="button"
                className={`date-chip ${quickDateFilter === 'all' && !startDateFilter && !endDateFilter ? 'active' : ''}`}
                onClick={() => handleQuickDateSelect('all')}
              >
                All Dates
              </button>
              <button
                type="button"
                className={`date-chip ${quickDateFilter === 'today' ? 'active' : ''}`}
                onClick={() => handleQuickDateSelect('today')}
              >
                Today
              </button>
              <button
                type="button"
                className={`date-chip ${quickDateFilter === 'this_week' ? 'active' : ''}`}
                onClick={() => handleQuickDateSelect('this_week')}
              >
                This Week
              </button>
              <button
                type="button"
                className={`date-chip ${quickDateFilter === 'this_weekend' ? 'active' : ''}`}
                onClick={() => handleQuickDateSelect('this_weekend')}
              >
                This Weekend
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Advanced Filters Drawer */}
        {showAdvancedFilters && (
          <div className="advanced-filters-panel animate-fade-in" role="region" aria-label="Advanced multi-criteria filters">
            <div className="filter-grid">
              {/* Location / City Filter */}
              <div className="filter-field-group">
                <label htmlFor="filter-location" className="filter-label">
                  <MapPin size={15} /> City / Location:
                </label>
                <input
                  id="filter-location"
                  type="text"
                  className="filter-input"
                  placeholder="e.g. Bengaluru, Jaipur, Mysuru"
                  value={locationFilter}
                  onChange={(e) => {
                    setLocationFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Start Date Filter */}
              <div className="filter-field-group">
                <label htmlFor="filter-start-date" className="filter-label">
                  <Calendar size={15} /> From Date:
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  className="filter-input"
                  value={startDateFilter}
                  onChange={(e) => {
                    setStartDateFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* End Date Filter */}
              <div className="filter-field-group">
                <label htmlFor="filter-end-date" className="filter-label">
                  <Calendar size={15} /> To Date:
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  className="filter-input"
                  value={endDateFilter}
                  onChange={(e) => {
                    setEndDateFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Language Filter */}
              <div className="filter-field-group">
                <label htmlFor="filter-language" className="filter-label">
                  <Globe size={15} /> Language:
                </label>
                <select
                  id="filter-language"
                  className="filter-select"
                  value={languageFilter}
                  onChange={(e) => {
                    setLanguageFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  {languages.map((lang) => (
                    <option key={lang.key} value={lang.key}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Admission / Ticket Pricing Filter */}
              <div className="filter-field-group">
                <label htmlFor="filter-pricing" className="filter-label">
                  <Tag size={15} /> Admission / Ticket:
                </label>
                <select
                  id="filter-pricing"
                  className="filter-select"
                  value={isFreeFilter}
                  onChange={(e) => {
                    setIsFreeFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Events (Free & Paid)</option>
                  <option value="free">Free Entry Only</option>
                  <option value="paid">Paid Events Only</option>
                </select>
              </div>

              {/* Page Size Selector */}
              <div className="filter-field-group">
                <label htmlFor="filter-page-size" className="filter-label">
                  <Filter size={15} /> Items per page:
                </label>
                <select
                  id="filter-page-size"
                  className="filter-select"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={6}>6 events</option>
                  <option value={12}>12 events</option>
                  <option value={24}>24 events</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Chips / Pills Bar */}
        {activeFilters.length > 0 && (
          <div className="active-filters-bar animate-fade-in" aria-label="Active filters">
            <span className="active-filters-label">Active filters ({activeFilters.length}):</span>
            <div className="active-filters-list">
              {activeFilters.map((flt) => (
                <span key={flt.id} className="active-filter-pill">
                  {flt.label}
                  <button
                    type="button"
                    className="remove-filter-btn"
                    onClick={flt.clear}
                    aria-label={`Remove ${flt.id} filter`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              <button
                type="button"
                className="reset-all-filters-btn"
                onClick={handleResetAllFilters}
                aria-label="Reset all filters"
              >
                <RotateCcw size={14} /> Reset All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="events-grid-wrapper" aria-busy="true" aria-label="Loading events">
          <div className="events-grid">
            {[1, 2, 3, 4, 5, 6].map((sk) => (
              <div key={sk} className="event-card event-card-skeleton" aria-hidden="true">
                <div className="skeleton-image-wrapper"></div>
                <div className="skeleton-body">
                  <div className="skeleton-line skeleton-badge"></div>
                  <div className="skeleton-line skeleton-title"></div>
                  <div className="skeleton-line skeleton-desc"></div>
                  <div className="skeleton-meta-block">
                    <div className="skeleton-line skeleton-meta"></div>
                    <div className="skeleton-line skeleton-meta"></div>
                    <div className="skeleton-line skeleton-meta"></div>
                  </div>
                  <div className="skeleton-actions">
                    <div className="skeleton-line skeleton-btn"></div>
                    <div className="skeleton-line skeleton-btn"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="no-events-box empty-state-box" style={{ borderColor: 'var(--error-border)', color: 'var(--error-text)' }}>
          <AlertCircle size={32} style={{ marginBottom: '12px' }} />
          <h3 className="empty-state-title">Unable to Load Events</h3>
          <p className="empty-state-desc">{error}</p>
          <button type="button" className="btn-secondary" onClick={fetchEvents} style={{ marginTop: '12px' }}>
            <RotateCcw size={16} /> Retry Loading
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="no-events-box empty-state-box animate-fade-in">
          <div className="empty-state-icon">
            <Search size={36} />
          </div>
          <h3 className="empty-state-title">
            {locationFilter ? `No events found in ${locationFilter}` : t('events.noResults', 'No events found')}
          </h3>
          <p className="empty-state-desc">
            {locationFilter
              ? `We couldn't find any community events in ${locationFilter} with your current filters. Try selecting a nearby city, broadening categories, or resetting filters.`
              : "We couldn't find any community events matching your active filters. Try broadening your keywords, choosing another category, or resetting filters."}
          </p>
          <button
            type="button"
            className="btn-primary empty-state-btn"
            onClick={handleResetAllFilters}
          >
            <RotateCcw size={16} /> Show All Events
          </button>
        </div>
      ) : (
        <div className="events-grid-wrapper">
          <div className="events-grid">
          {events.map((evt) => {
            const seatsRemaining = Math.max(0, (evt.capacity || 100) - confirmedCount(evt));
            const isRsvped = hasActiveRsvp(evt) || isUserRsvped(evt);
            const status = rsvpStatus(evt);
            const full = isEventFull(evt);

            return (
              <div className="event-card animate-fade-in" key={evt._id || evt.id}>
                <div className="card-image-wrapper">
                  <img
                    src={evt.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80'}
                    alt={evt.title}
                    className="card-image"
                    loading="lazy"
                  />
                  <span className="category-badge">{evt.category}</span>
                  {evt.tier && (
                    <span className="city-tier-badge">
                      <MapPin size={11} /> {evt.city ? `${evt.city} (${evt.tier})` : evt.tier}
                    </span>
                  )}
                  <span className={`event-price-pill ${evt.isFree === false && evt.price > 0 ? 'paid' : 'free'}`}>
                    <Tag size={10} /> {evt.isFree === false && evt.price > 0 ? `₹${evt.price}` : 'Free'}
                  </span>
                </div>
                <div className="card-body">
                  <div className="card-header-row">
                    <h3 className="card-title" title={evt.title}>{evt.title}</h3>
                    <span className={`rsvp-state-badge ${status === 'waitlist' ? 'waitlist' : status === 'confirmed' ? 'confirmed' : full ? 'full' : ''}`}>
                      {rsvpStatusLabel(evt)}
                    </span>
                  </div>
                  <p className="card-description">{evt.description}</p>

                  <div className="card-meta">
                    <div className="meta-item">
                      <CalendarDays size={16} className="meta-icon" aria-hidden="true" />
                      <span className="meta-label">Date:</span>
                      <span className="meta-value">{formatEventDisplayDate(evt)}</span>
                    </div>
                    <div className="meta-item">
                      <MapPin size={16} className="meta-icon" aria-hidden="true" />
                      <span className="meta-label">Location:</span>
                      <span className="meta-value">{formatEventDisplayLocation(evt)}</span>
                    </div>
                    <div className="meta-item">
                      <Tag size={16} className="meta-icon" aria-hidden="true" />
                      <span className="meta-label">Ticket:</span>
                      <span className="meta-value">{evt.isFree === false && evt.price > 0 ? `₹${evt.price} (Paid)` : 'Free Entry'}</span>
                    </div>
                    <div className="meta-item">
                      <Users size={16} className="meta-icon" aria-hidden="true" />
                      <span className="meta-label">Seats Remaining:</span>
                      <span className="meta-value highlight-seats">{seatsRemaining} seats remaining</span>
                    </div>
                    {evt.organizerName && (
                      <div className="meta-item">
                        <Building2 size={16} className="meta-icon" aria-hidden="true" />
                        <span className="meta-label">Organizer:</span>
                        <span className="meta-value">{evt.organizerName}</span>
                      </div>
                    )}
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className={`card-btn ${isRsvped ? 'btn-secondary' : 'btn-primary'}`}
                      disabled={rsvpLoadingId === (evt._id || evt.id)}
                      onClick={() => handleToggleRsvp(evt)}
                      style={{
                        background: isRsvped ? 'var(--success-bg)' : undefined,
                        color: isRsvped ? 'var(--success-text)' : undefined,
                        borderColor: isRsvped ? 'var(--success-border)' : undefined,
                      }}
                    >
                      {rsvpLoadingId === (evt._id || evt.id)
                        ? 'Updating...'
                        : !isRsvped && full
                        ? 'Join Waitlist'
                        : isRsvped
                        ? '✓ RSVPed (Cancel)'
                        : user
                        ? 'Register / RSVP'
                        : 'Register Now'}
                    </button>

                    <button
                      type="button"
                      className="btn-secondary card-btn"
                      onClick={() => {
                        // Record click/view interaction
                        if (user?._id) {
                          recordInteraction({
                            userId: user._id,
                            eventId: evt._id || evt.id,
                            interactionType: 'click',
                            category: evt.category || '',
                            city: evt.city || user?.city || '',
                            language: evt.language || user?.preferredLanguage || 'en',
                          });
                        }
                        onSelectEvent && onSelectEvent(evt);
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Controls Bar */}
        {pagination.totalPages > 1 && (
          <div className="pagination-bar" role="navigation" aria-label="Events pagination">
            <button
              type="button"
              className="pagination-btn"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} /> Previous
            </button>

            <span className="pagination-status">
              Page <strong>{page}</strong> of <strong>{pagination.totalPages}</strong>
              <span className="pagination-total-count">({pagination.total} events)</span>
            </span>

            <button
              type="button"
              className="pagination-btn"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              aria-label="Next page"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    )}
  </section>
  );
}

export default EventList;
