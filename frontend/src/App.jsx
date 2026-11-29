import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { ThemeProviderWrapper, useAppTheme } from './context/ThemeContext';
import { TimezoneProvider } from './context/TimezoneContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import AuthPage from './components/AuthPage';
import ProfilePage from './components/ProfilePage';
import AdminRoleRequests from './components/AdminRoleRequests';
import I18nProvider from './components/I18nProvider';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import EventList from './components/EventList';
import AIRecommendationSection from './components/AIRecommendationSection';
import OrganizerCheckIn from './components/OrganizerCheckIn';
import OrganizerDashboard from './components/OrganizerDashboard';
import EventRegistrationForm from './components/EventRegistrationForm';
import FallbackTestDemo from './components/FallbackTestDemo';
import VoiceAssistantModal from './components/VoiceAssistantModal';
import Footer from './components/Footer';
import './App.css';

function MuiThemeBridge({ children }) {
  const { muiTheme } = useAppTheme();
  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

function AppContent() {
  const { t } = useTranslation();
  const { user, loading: authLoading, logout } = useAuth();
  const [view, setView] = useState(() => new URLSearchParams(window.location.search).get('verified') === 'true' ? 'login' : 'events');
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'checkin' | 'fallbackDemo'
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [selectedEventForModal, setSelectedEventForModal] = useState(null);
  const [eventsRefreshKey, setEventsRefreshKey] = useState(0);
  const [heroFilters, setHeroFilters] = useState(null);
  const [dbStats, setDbStats] = useState({ totalEvents: undefined, totalAttendees: undefined, citiesCovered: undefined });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === 'true') {
      setView('login');
      params.delete('verified');
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user && (view === 'login' || view === 'register')) {
      setView('events');
      setActiveTab('events');
    }
  }, [authLoading, user, view]);

  const handleOpenRegisterModal = (evt = null) => {
    setSelectedEventForModal(evt);
    setIsRegisterModalOpen(true);
  };

  const handleCloseRegisterModal = () => {
    setIsRegisterModalOpen(false);
    setSelectedEventForModal(null);
  };

  const handleExploreClick = () => {
    setView('events');
    setActiveTab('events');
    const el = document.getElementById('events');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNotificationEvent = (event) => {
    setView('events');
    setActiveTab('events');
    handleOpenRegisterModal(event);
  };

  return (
    <div className="app-layout">
      {/* Skip-to-Content Link for Keyboard Accessibility */}
      <a href="#main-content" className="skip-to-content-link">
        {t('app.skipToContent', 'Skip to main content')}
      </a>

      {/* Global Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenRegisterModal={() => handleOpenRegisterModal()}
        onOpenNotificationEvent={handleNotificationEvent}
        user={user}
        logout={logout}
        view={view}
        setView={setView}
      />

      {/* Main View Area */}
      <main id="main-content" tabIndex={-1} className="main-content">
        {(view === 'register' || view === 'login') && (
          <div className="auth-container-wrapper">
            <AuthPage
              initialMode={view === 'register' ? 'register' : 'login'}
              onLoginSuccess={() => setView('events')}
            />
          </div>
        )}

        {view === 'profile' && (
          <ProfilePage
            onNavigateHome={() => setView('events')}
            onRsvpChanged={() => setEventsRefreshKey((key) => key + 1)}
          />
        )}

        {view === 'admin-requests' && (
          <AdminRoleRequests onNavigateHome={() => setView('events')} />
        )}

        {view === 'events' && (
          <>
            {activeTab === 'events' && (
              <>
                <HeroSection
                  onExplore={handleExploreClick}
                  onRegister={() => handleOpenRegisterModal()}
                  onSearch={(filters) => {
                    setHeroFilters(filters);
                    handleExploreClick();
                  }}
                  onSelectCity={(city) => {
                    setHeroFilters({ location: city });
                    handleExploreClick();
                  }}
                  onSelectCategory={(category) => {
                    setHeroFilters({ category });
                    handleExploreClick();
                  }}
                  onOpenVoiceSearch={() => setIsVoiceModalOpen(true)}
                  stats={dbStats}
                />

                {/* AI Recommendations — shown above the events list, visible to all users.
                    Authenticated users get personalised results; guests get popular local events. */}
                <AIRecommendationSection
                  refreshSignal={eventsRefreshKey}
                  onSelectEvent={(evt) => handleOpenRegisterModal(evt)}
                  onRSVP={(evt) => handleOpenRegisterModal(evt)}
                />

                <EventList
                  refreshKey={eventsRefreshKey}
                  onSelectEvent={(evt) => handleOpenRegisterModal(evt)}
                  onRequireLogin={() => setView('login')}
                  heroFilters={heroFilters}
                  onStatsComputed={setDbStats}
                  onOpenVoiceSearch={() => setIsVoiceModalOpen(true)}
                />
              </>
            )}

            {activeTab === 'checkin' && (
              <OrganizerCheckIn />
            )}

            {activeTab === 'organizer-dashboard' && (
              <OrganizerDashboard
                onNavigateHome={() => setActiveTab('events')}
              />
            )}

            {activeTab === 'fallbackDemo' && <FallbackTestDemo />}
          </>
        )}
      </main>

      {/* Event Registration Modal Form */}
      {isRegisterModalOpen && (
        <EventRegistrationForm
          selectedEvent={selectedEventForModal}
          onClose={handleCloseRegisterModal}
          onNavigateProfile={() => setView('profile')}
          onRsvpChanged={() => setEventsRefreshKey((key) => key + 1)}
          onRequireLogin={() => {
            handleCloseRegisterModal();
            setView('login');
          }}
        />
      )}

      {/* Multilingual Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onApplySearch={(voiceFilters) => {
          setHeroFilters({
            search: voiceFilters.search || '',
            location: voiceFilters.location || '',
            category: voiceFilters.category || 'all',
            dateRange: voiceFilters.dateRange || null,
          });
          handleExploreClick();
        }}
      />

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <ThemeProviderWrapper>
        <MuiThemeBridge>
          <LanguageProvider>
            <AuthProvider>
              <NotificationProvider>
                <ToastProvider>
                  <TimezoneProvider>
                    <AppContent />
                  </TimezoneProvider>
                </ToastProvider>
              </NotificationProvider>
            </AuthProvider>
          </LanguageProvider>
        </MuiThemeBridge>
      </ThemeProviderWrapper>
    </I18nProvider>
  );
}

export default App;
