import assert from 'assert';
import fs from 'fs';
import { INDIAN_CITIES, POPULAR_CITIES, EVENT_CATEGORIES } from './constants/locations.js';

console.log('--- Testing Stage 2: Homepage & Navigation Redesign ---');

// 1. Verify Indian locations constant
assert.ok(INDIAN_CITIES.length > 30, 'INDIAN_CITIES should have major cities across Indian states');
assert.ok(INDIAN_CITIES.some(c => c.city === 'Jaipur' && c.state === 'Rajasthan'), 'Jaipur, Rajasthan must be present');
assert.ok(INDIAN_CITIES.some(c => c.city === 'Indore' && c.state === 'Madhya Pradesh'), 'Indore, MP must be present');
assert.ok(INDIAN_CITIES.some(c => c.city === 'Bengaluru' && c.state === 'Karnataka'), 'Bengaluru, Karnataka must be present');
assert.ok(POPULAR_CITIES.includes('Jaipur') && POPULAR_CITIES.includes('Indore'), 'Popular cities must include Tier 2 hubs');
assert.strictEqual(EVENT_CATEGORIES.length, 6, 'EVENT_CATEGORIES must have 6 categories');
console.log('✅ Indian locations and categories constant verified');

// 2. Verify HeroSection.jsx
const heroContent = fs.readFileSync('frontend/src/components/HeroSection.jsx', 'utf8');
assert.ok(heroContent.includes('Discover Events. Connect with Your Community.'), 'Hero must have exact headline');
assert.ok(heroContent.includes('hero-search-card'), 'Hero must contain hero-search-card');
assert.ok(heroContent.includes('hero-popular-cities'), 'Hero must contain popular cities section');
assert.ok(heroContent.includes('hero-categories-section'), 'Hero must contain browse categories section');
assert.ok(heroContent.includes('INDIAN_CITIES'), 'Hero must import INDIAN_CITIES');
assert.ok(heroContent.includes('POPULAR_CITIES'), 'Hero must import POPULAR_CITIES');
assert.ok(heroContent.includes('EVENT_CATEGORIES'), 'Hero must import EVENT_CATEGORIES');
assert.ok(!heroContent.includes('12,400+'), 'Hero must NOT have hardcoded fake 12,400+ statistic');
assert.ok(!heroContent.includes('48+'), 'Hero must NOT have hardcoded fake 48+ statistic');
console.log('✅ HeroSection modern components, filters, and dynamic stats verified');

// 3. Verify App.jsx & EventList.jsx integration
const appContent = fs.readFileSync('frontend/src/App.jsx', 'utf8');
assert.ok(appContent.includes('heroFilters'), 'App.jsx must manage heroFilters');
assert.ok(appContent.includes('dbStats'), 'App.jsx must manage dbStats');
assert.ok(appContent.includes('onStatsComputed={setDbStats}'), 'App.jsx must pass setDbStats to EventList');

const eventListContent = fs.readFileSync('frontend/src/components/EventList.jsx', 'utf8');
assert.ok(eventListContent.includes('heroFilters'), 'EventList must accept heroFilters');
assert.ok(eventListContent.includes('onStatsComputed'), 'EventList must call onStatsComputed with real DB stats');
console.log('✅ App.jsx and EventList.jsx dynamic stats and filter wiring verified');

// 4. Verify Footer.jsx
const footerContent = fs.readFileSync('frontend/src/components/Footer.jsx', 'utf8');
assert.ok(footerContent.includes('CommunityConnect'), 'Footer must have CommunityConnect brand');
assert.ok(!footerContent.includes('across Karnataka and India'), 'Footer must NOT restrict to Karnataka');
assert.ok(footerContent.includes('across India'), 'Footer must feature India-wide messaging');
assert.ok(footerContent.includes('footer-tagline'), 'Footer must have tagline');
console.log('✅ Footer.jsx modern branding and links verified');

// 5. Verify App.css styling
const cssContent = fs.readFileSync('frontend/src/App.css', 'utf8');
assert.ok(cssContent.includes('.hero-search-card'), 'App.css must style .hero-search-card');
assert.ok(cssContent.includes('.city-pill'), 'App.css must style .city-pill');
assert.ok(cssContent.includes('.category-card-pill'), 'App.css must style .category-card-pill');
assert.ok(cssContent.includes('@media (max-width: 768px)'), 'App.css must include responsive tablet styles for search');
assert.ok(cssContent.includes('.global-footer'), 'App.css must style .global-footer using theme tokens');
console.log('✅ App.css Modern Premium styling rules verified');

console.log('\nALL STAGE 2 HOMEPAGE AND NAVIGATION REDESIGN VERIFICATIONS PASSED.');
