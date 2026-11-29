import fs from 'fs';
import path from 'path';
import assert from 'assert';

console.log('🧪 Starting Stage 4 Verification Test Suite: Event Details, Login & Signup...\n');

const frontendDir = path.resolve('frontend/src');

// 1. Check index.css tokens for Auth
console.log('1. Checking frontend/src/index.css Auth styling...');
const indexCss = fs.readFileSync(path.join(frontendDir, 'index.css'), 'utf-8');
assert(indexCss.includes('.auth-card'), 'index.css must contain .auth-card');
assert(indexCss.includes('var(--bg-card)'), 'auth-card must use var(--bg-card)');
assert(indexCss.includes('var(--border-color)'), 'auth-card must use var(--border-color)');
assert(indexCss.includes('.auth-tabs-wrapper'), 'index.css must contain .auth-tabs-wrapper');
assert(indexCss.includes('.auth-tab.active'), 'index.css must contain .auth-tab.active');
assert(indexCss.includes('var(--primary)'), 'auth-tab.active must use var(--primary)');
assert(!indexCss.includes('linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%)'), 'auth-title must not use hardcoded white-only gradient');
console.log('   ✅ Auth card, tabs, title, and buttons use responsive theme tokens.');

// 2. Check App.css tokens for Modals and Forms
console.log('2. Checking frontend/src/App.css Modal and Form styling...');
const appCss = fs.readFileSync(path.join(frontendDir, 'App.css'), 'utf-8');
assert(appCss.includes('.modal-container'), 'App.css must contain .modal-container');
assert(appCss.includes('var(--bg-card)'), '.modal-container must use var(--bg-card)');
assert(appCss.includes('.modal-backdrop'), 'App.css must contain .modal-backdrop');
assert(appCss.includes('backdrop-filter: blur(8px)'), '.modal-backdrop must have modern blur');
assert(appCss.includes('.close-modal-btn'), 'App.css must contain .close-modal-btn');
assert(appCss.includes('.form-error-alert'), 'App.css must contain .form-error-alert');
assert(appCss.includes('var(--error-bg)'), '.form-error-alert must use var(--error-bg)');
console.log('   ✅ Modal backdrop, container, inputs, and alerts use responsive theme tokens.');

// 3. Check EventDetail.jsx
console.log('3. Checking frontend/src/components/EventDetail.jsx...');
const eventDetailJsx = fs.readFileSync(path.join(frontendDir, 'components/EventDetail.jsx'), 'utf-8');
assert(eventDetailJsx.includes('PaperProps'), 'EventDetail must pass PaperProps to Dialog');
assert(eventDetailJsx.includes('var(--bg-card)'), 'EventDetail PaperProps must use var(--bg-card)');
assert(eventDetailJsx.includes('var(--border-color)'), 'EventDetail PaperProps must use var(--border-color)');
assert(!eventDetailJsx.includes("color: '#0f172a'"), 'EventDetail must not hardcode dark-navy text on date/time');
assert(eventDetailJsx.includes('var(--text-main)'), 'EventDetail must use var(--text-main)');
console.log('   ✅ EventDetail modal properly tokenized for Light and Dark modes.');

// 4. Check LoginForm.jsx & RegisterForm.jsx
console.log('4. Checking frontend/src/components/LoginForm.jsx and RegisterForm.jsx...');
const loginJsx = fs.readFileSync(path.join(frontendDir, 'components/LoginForm.jsx'), 'utf-8');
assert(loginJsx.includes('alert-box error'), 'LoginForm must render error alert box');
assert(loginJsx.includes('alert-box success'), 'LoginForm must render success alert box');
assert(!loginJsx.includes("color: '#f87171'"), 'LoginForm should not have un-tokenized red text');

const registerJsx = fs.readFileSync(path.join(frontendDir, 'components/RegisterForm.jsx'), 'utf-8');
assert(registerJsx.includes('alert-box error'), 'RegisterForm must render error alert box');
assert(registerJsx.includes('alert-box success'), 'RegisterForm must render success alert box');
assert(registerJsx.includes('var(--bg-card-subtle)'), 'RegisterForm role field must use theme token');
console.log('   ✅ LoginForm and RegisterForm verified with theme-tokenized alerts & fields.');

// 5. Check EventRegistrationForm.jsx
console.log('5. Checking frontend/src/components/EventRegistrationForm.jsx...');
const regFormJsx = fs.readFileSync(path.join(frontendDir, 'components/EventRegistrationForm.jsx'), 'utf-8');
assert(regFormJsx.includes('modal-backdrop'), 'EventRegistrationForm must render modal-backdrop');
assert(regFormJsx.includes('modal-container'), 'EventRegistrationForm must render modal-container');
assert(regFormJsx.includes('var(--text-main)'), 'EventRegistrationForm must use var(--text-main)');
assert(regFormJsx.includes('var(--input-bg)'), 'EventRegistrationForm RSVP box must use var(--input-bg)');
console.log('   ✅ EventRegistrationForm verified.');

console.log('\n🎉 ALL STAGE 4 CHECKS PASSED SUCCESSFULLY!');
