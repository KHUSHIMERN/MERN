import assert from 'assert';
import fs from 'fs';

console.log('--- Testing Stage 3: Event Discovery & Event Card Redesign ---');

// 1. Verify EventList.jsx Card Structure and Elements
const eventListSrc = fs.readFileSync('frontend/src/components/EventList.jsx', 'utf8');

// Required information fields on every card
assert.ok(eventListSrc.includes('evt.title'), 'Card displays event title');
assert.ok(eventListSrc.includes('evt.category'), 'Card displays event category');
assert.ok(eventListSrc.includes('evt.description'), 'Card displays event description');
assert.ok(eventListSrc.includes('formatEventDisplayDate'), 'Card displays date and time via dynamic formatter');
assert.ok(eventListSrc.includes('formatEventDisplayLocation'), 'Card displays location via dynamic formatter');
assert.ok(eventListSrc.includes('seatsRemaining'), 'Card displays available seats');
assert.ok(eventListSrc.includes('evt.organizerName'), 'Card displays organizer name');
assert.ok(eventListSrc.includes('handleToggleRsvp'), 'Card has Register / RSVP button');
assert.ok(eventListSrc.includes('View Details'), 'Card has View Details button');

// Required Lucide icons and clear text labels
assert.ok(eventListSrc.includes('CalendarDays'), 'Card uses CalendarDays icon for Date');
assert.ok(eventListSrc.includes('MapPin'), 'Card uses MapPin icon for Location');
assert.ok(eventListSrc.includes('Users'), 'Card uses Users icon for Seats');
assert.ok(eventListSrc.includes('Building2'), 'Card uses Building2 icon for Organizer');
assert.ok(eventListSrc.includes('Date:'), 'Card has Date: label beside icon');
assert.ok(eventListSrc.includes('Location:'), 'Card has Location: label beside icon');
assert.ok(eventListSrc.includes('Seats Remaining:'), 'Card has Seats Remaining: label beside icon');
assert.ok(eventListSrc.includes('Organizer:'), 'Card has Organizer: label beside icon');

// Check for zero corrupted characters
assert.ok(!eventListSrc.includes('≡ƒ'), 'Zero mojibake ≡ƒ in EventList');
assert.ok(!eventListSrc.includes('ΓÇ'), 'Zero mojibake ΓÇ in EventList');
assert.ok(!eventListSrc.includes('Γ£'), 'Zero mojibake Γ£ in EventList');

// Verify Skeletons and Empty State
assert.ok(eventListSrc.includes('event-card-skeleton'), 'EventList has modern card skeletons');
assert.ok(eventListSrc.includes('empty-state-box'), 'EventList has modern empty state');
assert.ok(eventListSrc.includes('Show All Events'), 'Empty state offers action to reset filters');
console.log('✅ EventList cards, icons, labels, skeletons and empty state verified');

// 2. Verify AIRecommendationSection.jsx Modern Theme Integration
const aiRecSrc = fs.readFileSync('frontend/src/components/AIRecommendationSection.jsx', 'utf8');
assert.ok(aiRecSrc.includes('var(--primary)'), 'AIRecommendationSection uses dynamic primary theme token');
assert.ok(aiRecSrc.includes('var(--bg-card)'), 'AI recommendation cards use var(--bg-card)');
assert.ok(aiRecSrc.includes('var(--border-color)'), 'AI recommendation cards use var(--border-color)');
assert.ok(aiRecSrc.includes('var(--text-main)'), 'AI recommendation cards use var(--text-main)');
console.log('✅ AIRecommendationSection theme tokens and styling verified');

// 3. Verify App.css Card Styling
const cssSrc = fs.readFileSync('frontend/src/App.css', 'utf8');
assert.ok(cssSrc.includes('.event-card-skeleton'), 'App.css styles .event-card-skeleton');
assert.ok(cssSrc.includes('@keyframes skeleton-shimmer'), 'App.css defines skeleton shimmer animation');
assert.ok(cssSrc.includes('.empty-state-box'), 'App.css styles .empty-state-box');
assert.ok(cssSrc.includes('.city-tier-badge'), 'App.css styles .city-tier-badge');
assert.ok(cssSrc.includes('.card-title') && cssSrc.includes('-webkit-line-clamp: 2'), 'Card title has 2-line clamp');
assert.ok(cssSrc.includes('.card-description') && cssSrc.includes('-webkit-line-clamp: 3'), 'Card description has 3-line clamp');
console.log('✅ App.css card layout, line clamps, and skeleton rules verified');

console.log('\nALL STAGE 3 EVENT DISCOVERY AND CARD REDESIGN VERIFICATIONS PASSED.');
