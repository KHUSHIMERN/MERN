import assert from 'assert';
import fs from 'fs';
import { parseVoiceCommand } from './utils/voiceCommandParser.js';
import {
  getGreetingResponse,
  getSearchResultResponse,
  getErrorResponse,
} from './utils/speechSynthesisHelper.js';

console.log('--- Testing Multilingual Voice Assistant (English & Hindi) ---');

// 1. Test English Voice Commands
console.log('1. Testing English Voice Command Entity & Intent Parsing...');
const enCmd1 = parseVoiceCommand('Find events in Patna.', 'en-IN');
assert.strictEqual(enCmd1.city, 'Patna', 'Command 1 should extract city Patna');

const enCmd2 = parseVoiceCommand('Show cultural events.', 'en-IN');
assert.strictEqual(enCmd2.category, 'Cultural Festivals', 'Command 2 should extract Cultural Festivals');

const enCmd3 = parseVoiceCommand('Find technology events.', 'en-IN');
assert.strictEqual(enCmd3.category, 'Career & Jobs', 'Command 3 should extract Career & Jobs');

const enCmd4 = parseVoiceCommand('Show volunteering events this week.', 'en-IN');
assert.strictEqual(enCmd4.category, 'Civic & Community', 'Command 4 should extract Civic & Community');
assert.ok(enCmd4.dateRange && enCmd4.dateRange.type === 'thisWeek', 'Command 4 should extract thisWeek date range');

const enCmd5 = parseVoiceCommand('Find events in Delhi.', 'en-IN');
assert.strictEqual(enCmd5.city, 'New Delhi', 'Command 5 should extract New Delhi');

console.log('   ✅ All 5 required English voice commands parsed accurately.');

// 2. Test Hindi Voice Commands
console.log('2. Testing Hindi Voice Command Entity & Intent Parsing...');
const hiCmd1 = parseVoiceCommand('पटना में होने वाले कार्यक्रम दिखाओ।', 'hi-IN');
assert.strictEqual(hiCmd1.city, 'Patna', 'Hindi Command 1 should extract city Patna');

const hiCmd2 = parseVoiceCommand('मुझे सांस्कृतिक कार्यक्रम दिखाओ।', 'hi-IN');
assert.strictEqual(hiCmd2.category, 'Cultural Festivals', 'Hindi Command 2 should extract Cultural Festivals');

const hiCmd3 = parseVoiceCommand('टेक्नोलॉजी इवेंट खोजो।', 'hi-IN');
assert.strictEqual(hiCmd3.category, 'Career & Jobs', 'Hindi Command 3 should extract Career & Jobs');

const hiCmd4 = parseVoiceCommand('इस सप्ताह के कार्यक्रम दिखाओ।', 'hi-IN');
assert.ok(hiCmd4.dateRange && hiCmd4.dateRange.type === 'thisWeek', 'Hindi Command 4 should extract thisWeek date range');

const hiCmd5 = parseVoiceCommand('दिल्ली में होने वाले इवेंट दिखाओ।', 'hi-IN');
assert.strictEqual(hiCmd5.city, 'New Delhi', 'Hindi Command 5 should extract New Delhi');

console.log('   ✅ All 5 required Hindi voice commands parsed accurately.');

// 3. Test Spoken Speech Synthesis Helper Responses
console.log('3. Testing Spoken Audio Responses in English and Hindi...');
assert.strictEqual(getGreetingResponse('en-IN'), 'Hello! What event are you looking for?');
assert.strictEqual(getGreetingResponse('hi-IN'), 'नमस्ते! आप कौन सा कार्यक्रम खोजना चाहते हैं?');

assert.strictEqual(getSearchResultResponse({ city: 'Patna' }, 'en-IN'), 'Here are the events available in Patna.');
assert.strictEqual(getSearchResultResponse({ city: 'Patna' }, 'hi-IN'), 'Patna में उपलब्ध कार्यक्रम यहाँ हैं।');

assert.strictEqual(getErrorResponse('en-IN'), 'Sorry, I could not understand. Please try again.');
assert.strictEqual(getErrorResponse('hi-IN'), 'माफ कीजिए, मैं समझ नहीं पाया। कृपया दोबारा बोलें।');

console.log('   ✅ English and Hindi spoken responses verified.');

// 4. Test VoiceAssistantModal Component Integrity
console.log('4. Verifying VoiceAssistantModal.jsx and Hook implementations...');
const modalSrc = fs.readFileSync('frontend/src/components/VoiceAssistantModal.jsx', 'utf8');

assert.ok(modalSrc.includes('useVoiceRecognition'), 'Modal must consume useVoiceRecognition hook');
assert.ok(modalSrc.includes('selectedLanguage === \'en-IN\''), 'Modal must support en-IN language option');
assert.ok(modalSrc.includes('selectedLanguage === \'hi-IN\''), 'Modal must support hi-IN language option');
assert.ok(!modalSrc.includes('kn-IN') && !modalSrc.includes('kn'), 'Voice assistant must strictly NOT have Kannada or other languages');
assert.ok(modalSrc.includes('voice-soundwave-bars'), 'Modal must feature soundwave listening animation');
assert.ok(modalSrc.includes('voice-transcript-textarea'), 'Modal must feature editable recognized speech textarea');
assert.ok(modalSrc.includes('handleStopCapture') && modalSrc.includes('handleStartCapture') && modalSrc.includes('handleCancelCapture'), 'Modal must provide start, stop, and cancel buttons');
assert.ok(modalSrc.includes('onClose'), 'Modal must provide close button');

console.log('   ✅ VoiceAssistantModal component structure, animations, and controls verified.');

// 5. Test Search Bar Integration
console.log('5. Verifying Search Bar microphone triggers in HeroSection and EventList...');
const heroSrc = fs.readFileSync('frontend/src/components/HeroSection.jsx', 'utf8');
assert.ok(heroSrc.includes('hero-voice-search-btn'), 'HeroSection must have .hero-voice-search-btn');
assert.ok(heroSrc.includes('onOpenVoiceSearch'), 'HeroSection must receive onOpenVoiceSearch prop');

const eventListSrc = fs.readFileSync('frontend/src/components/EventList.jsx', 'utf8');
assert.ok(eventListSrc.includes('search-voice-btn'), 'EventList must have .search-voice-btn');
assert.ok(eventListSrc.includes('onOpenVoiceSearch'), 'EventList must receive onOpenVoiceSearch prop');

const appSrc = fs.readFileSync('frontend/src/App.jsx', 'utf8');
assert.ok(appSrc.includes('VoiceAssistantModal'), 'App.jsx must import and mount VoiceAssistantModal');
assert.ok(appSrc.includes('setIsVoiceModalOpen'), 'App.jsx must manage VoiceAssistantModal visibility');

console.log('   ✅ Search bar microphone buttons and App.jsx integration verified.');

// 6. Test CSS Styling & Color Palette Adherence
console.log('6. Verifying CSS Theme styling and absence of forbidden colors...');
const appCss = fs.readFileSync('frontend/src/App.css', 'utf8');
assert.ok(appCss.includes('.hero-voice-search-btn'), 'App.css must style .hero-voice-search-btn');
assert.ok(appCss.includes('.search-voice-btn'), 'App.css must style .search-voice-btn');
assert.ok(appCss.includes('.voice-modal-overlay'), 'App.css must style .voice-modal-overlay');
assert.ok(appCss.includes('.voice-main-mic-btn'), 'App.css must style .voice-main-mic-btn');
assert.ok(appCss.includes('.voice-pulse-ring'), 'App.css must define .voice-pulse-ring animation');
assert.ok(appCss.includes('.voice-soundwave-bars'), 'App.css must define .voice-soundwave-bars animation');

console.log('   ✅ Voice assistant styling and animation rules verified.');

console.log('\n🎉 ALL MULTILINGUAL VOICE ASSISTANT VERIFICATION CHECKS PASSED SUCCESSFULLY!');
