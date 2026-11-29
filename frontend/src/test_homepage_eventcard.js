import assert from 'assert';
import fs from 'fs';
import path from 'path';

console.log('--- Testing Homepage and Event Card Fixes ---');

// 1. Verify HeroSection & en.json
const heroContent = fs.readFileSync('frontend/src/components/HeroSection.jsx', 'utf8');
const enLocale = JSON.parse(fs.readFileSync('frontend/public/locales/en.json', 'utf8'));

assert.ok(
  heroContent.includes('Connecting Communities Across India'),
  'HeroSection should have "Connecting Communities Across India"'
);
assert.ok(
  !heroContent.includes('Connecting Communities Across Karnataka'),
  'HeroSection should NOT have "Connecting Communities Across Karnataka"'
);
assert.strictEqual(
  enLocale.hero.badge,
  '✨ Connecting Communities Across India',
  'en.json hero.badge should be "✨ Connecting Communities Across India"'
);
console.log('✅ Hero badge and locale verification passed');

// 2. Verify EventList.jsx icons and labels
const eventListContent = fs.readFileSync('frontend/src/components/EventList.jsx', 'utf8');

// Ensure no mojibake
assert.ok(!eventListContent.includes('≡ƒ'), 'EventList.jsx must not contain corrupted mojibake (≡ƒ)');
assert.ok(!eventListContent.includes('ΓÇ'), 'EventList.jsx must not contain corrupted mojibake (ΓÇ)');
assert.ok(!eventListContent.includes('Γ£'), 'EventList.jsx must not contain corrupted mojibake (Γ£)');

// Ensure Lucide icon imports
assert.ok(eventListContent.includes('CalendarDays'), 'EventList.jsx imports CalendarDays');
assert.ok(eventListContent.includes('MapPin'), 'EventList.jsx imports MapPin');
assert.ok(eventListContent.includes('Users'), 'EventList.jsx imports Users');
assert.ok(eventListContent.includes('Building2'), 'EventList.jsx imports Building2');

// Ensure labels beside icons
assert.ok(eventListContent.includes('Date:'), 'EventList.jsx contains Date label');
assert.ok(eventListContent.includes('Location:'), 'EventList.jsx contains Location label');
assert.ok(eventListContent.includes('Seats Remaining:'), 'EventList.jsx contains Seats Remaining label');
assert.ok(eventListContent.includes('Organizer:'), 'EventList.jsx contains Organizer label');
console.log('✅ EventList Lucide icons, labels and mojibake removal passed');

// 3. Test dynamic format functions in isolation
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

// Test Date formatting
const sampleDateEvent1 = {
  startDate: '2026-08-12T02:30:00.000Z',
  time: '8:00 AM – 12:00 PM'
};
const formattedDate1 = formatEventDisplayDate(sampleDateEvent1);
console.log('Formatted Date 1:', formattedDate1);
assert.strictEqual(formattedDate1, '12 August 2026 | 8:00 AM – 12:00 PM');

const sampleDateEvent2 = {
  date: '2026-10-15',
  time: '5:00 PM'
};
const formattedDate2 = formatEventDisplayDate(sampleDateEvent2);
console.log('Formatted Date 2:', formattedDate2);
assert.strictEqual(formattedDate2, '15 October 2026 | 5:00 PM');

// Test Location formatting
const sampleLocEvent1 = {
  location: { placeName: 'Smart City Park, TT Nagar' },
  city: 'Bhopal'
};
const formattedLoc1 = formatEventDisplayLocation(sampleLocEvent1);
console.log('Formatted Location 1:', formattedLoc1);
assert.strictEqual(formattedLoc1, 'Smart City Park, TT Nagar, Bhopal');

const sampleLocEvent2 = {
  location: 'Smart City Park, TT Nagar, Bhopal',
  city: 'Bhopal'
};
const formattedLoc2 = formatEventDisplayLocation(sampleLocEvent2);
console.log('Formatted Location 2 (deduped):', formattedLoc2);
assert.strictEqual(formattedLoc2, 'Smart City Park, TT Nagar, Bhopal');

const sampleLocEvent3 = {
  location: 'Online',
  city: 'Bengaluru'
};
const formattedLoc3 = formatEventDisplayLocation(sampleLocEvent3);
console.log('Formatted Location 3 (Online):', formattedLoc3);
assert.strictEqual(formattedLoc3, 'Online');

console.log('✅ Date & Location formatting logic verification passed');

// 4. Verify CSS responsiveness rules
const cssContent = fs.readFileSync('frontend/src/App.css', 'utf8');

assert.ok(cssContent.includes('clamp(1.85rem, 5vw, 3rem)'), 'App.css has clamp for .hero-title');
assert.ok(cssContent.includes('overflow-wrap: break-word'), 'App.css has overflow-wrap for responsive text');
assert.ok(cssContent.includes('.hero-actions') && cssContent.includes('flex-wrap: wrap'), 'App.css has flex-wrap for .hero-actions');
assert.ok(cssContent.includes('@media (max-width: 480px)'), 'App.css has mobile breakpoint at 480px');
assert.ok(cssContent.includes('.meta-icon'), 'App.css has styling for .meta-icon');

console.log('✅ CSS Responsiveness and layout rules verification passed');
console.log('\nALL 4 HOMEPAGE AND EVENT CARD VERIFICATION CHECKS PASSED SUCCESSFULLY.');
