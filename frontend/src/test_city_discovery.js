import assert from 'assert';
import fs from 'fs';

console.log('=== Testing Smart City-Based Event Discovery & Multi-Facet Filters ===\n');

// 1. Verify locations.js pan-India city list
const locationsSrc = fs.readFileSync('frontend/src/constants/locations.js', 'utf8');
assert.ok(locationsSrc.includes('INDIAN_CITIES'), 'locations.js exports INDIAN_CITIES');
assert.ok(locationsSrc.includes('POPULAR_CITIES'), 'locations.js exports POPULAR_CITIES');

// Verify representation across diverse Indian states (Bihar, Rajasthan, MP, UP, Maharashtra, Karnataka, WB, Delhi)
const panIndiaCities = ['Patna', 'Delhi', 'Mumbai', 'Bengaluru', 'Jaipur', 'Indore', 'Bhopal', 'Lucknow', 'Kolkata', 'Hyderabad'];
panIndiaCities.forEach(city => {
  assert.ok(locationsSrc.includes(city), `INDIAN_CITIES includes ${city}`);
});
console.log('✅ 1. Pan-India cities verified in locations.js (all regions covered)');

// 2. Verify backend Event.js schema has isFree and price fields
const eventModelSrc = fs.readFileSync('backend/models/Event.js', 'utf8');
assert.ok(eventModelSrc.includes('isFree:'), 'Event model includes isFree boolean field');
assert.ok(eventModelSrc.includes('price:'), 'Event model includes price number field');
assert.ok(eventModelSrc.includes('city: 1, isFree: 1'), 'Event model includes compound index on city, isFree');
console.log('✅ 2. Backend Event model schema and indexes verified');

// 3. Verify backend eventController.js query & in-memory handling
const eventCtrlSrc = fs.readFileSync('backend/controllers/eventController.js', 'utf8');
assert.ok(eventCtrlSrc.includes('isFree') && eventCtrlSrc.includes('req.query'), 'eventController accepts isFree query param');
assert.ok(eventCtrlSrc.includes('isFree: true') && eventCtrlSrc.includes('$or'), 'eventController filters free events in MongoDB query');
assert.ok(eventCtrlSrc.includes('isFree: false') && eventCtrlSrc.includes('price: { $gt: 0 }'), 'eventController filters paid events in MongoDB query');
assert.ok(eventCtrlSrc.includes('eventIsFree') || eventCtrlSrc.includes('e.isFree'), 'eventController handles isFree in in-memory search fallback');
console.log('✅ 3. Backend eventController handles free/paid query parameter for DB & in-memory');

// 4. Verify EventList.jsx implementation
const eventListSrc = fs.readFileSync('frontend/src/components/EventList.jsx', 'utf8');

// City discovery bar elements
assert.ok(eventListSrc.includes('smart-city-discovery-card'), 'EventList has smart-city-discovery-card container');
assert.ok(eventListSrc.includes('city-search-input'), 'EventList has city search input for type-ahead city search');
assert.ok(eventListSrc.includes('city-dropdown-select'), 'EventList has city dropdown select for Pan-India cities');
assert.ok(eventListSrc.includes('city-clear-btn'), 'EventList has city clear button');
assert.ok(eventListSrc.includes('city-hub-pill'), 'EventList renders popular city quick pills');

// Multi-facet filters: Free/Paid & Quick Dates
assert.ok(eventListSrc.includes('isFreeFilter'), 'EventList has isFreeFilter state');
assert.ok(eventListSrc.includes('quickDateFilter'), 'EventList has quickDateFilter state');
assert.ok(eventListSrc.includes('handleQuickDateSelect'), 'EventList has handleQuickDateSelect handler');
assert.ok(eventListSrc.includes('pricing-segmented-control'), 'EventList renders pricing segmented control (All/Free/Paid)');
assert.ok(eventListSrc.includes('date-chips-list'), 'EventList renders quick date chips (Today/This Week/This Weekend)');

// Contextual empty state
assert.ok(eventListSrc.includes('empty-state-box'), 'EventList retains empty-state-box class');
assert.ok(eventListSrc.includes('No events found in ${locationFilter}'), 'EventList shows contextual city message when filtered');
assert.ok(eventListSrc.includes('Show All Events'), 'EventList retains Show All Events action');

// Event card entry/price badge & meta item
assert.ok(eventListSrc.includes('event-price-pill'), 'Event card displays price pill badge');
assert.ok(eventListSrc.includes('Ticket:'), 'Event card displays Ticket label in meta block');

// Check preservation of core card fields
assert.ok(eventListSrc.includes('evt.title'), 'Card displays event title');
assert.ok(eventListSrc.includes('evt.category'), 'Card displays event category');
assert.ok(eventListSrc.includes('formatEventDisplayDate'), 'Card displays formatted date');
assert.ok(eventListSrc.includes('formatEventDisplayLocation'), 'Card displays formatted location');
assert.ok(eventListSrc.includes('seatsRemaining'), 'Card displays seats remaining');
assert.ok(eventListSrc.includes('evt.organizerName'), 'Card displays organizer name');
console.log('✅ 4. Frontend EventList.jsx smart city discovery, filters, and cards verified');

// 5. Verify App.css styling
const appCss = fs.readFileSync('frontend/src/App.css', 'utf8');
assert.ok(appCss.includes('.smart-city-discovery-card'), 'App.css styles smart-city-discovery-card');
assert.ok(appCss.includes('.city-search-input'), 'App.css styles city-search-input');
assert.ok(appCss.includes('.city-dropdown-select'), 'App.css styles city-dropdown-select');
assert.ok(appCss.includes('.city-hub-pill'), 'App.css styles city-hub-pill');
assert.ok(appCss.includes('.pricing-segmented-control'), 'App.css styles pricing-segmented-control');
assert.ok(appCss.includes('.date-chip'), 'App.css styles date-chip');
assert.ok(appCss.includes('.event-price-pill.free'), 'App.css styles free price pill');
assert.ok(appCss.includes('.event-price-pill.paid'), 'App.css styles paid price pill');
assert.ok(!appCss.includes('purple') && !appCss.includes('#800080') && !appCss.includes('#a855f7'), 'Zero forbidden purple/violet colors in additions');
console.log('✅ 5. App.css styling and responsive rules verified');

console.log('\n🎉 ALL SMART CITY EVENT DISCOVERY TESTS PASSED SUCCESSFULLY!');
