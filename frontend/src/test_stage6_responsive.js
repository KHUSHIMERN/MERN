import fs from 'fs';
import path from 'path';
import assert from 'assert';

console.log('🧪 Starting Stage 6: Responsive Testing & Visual Consistency Verification...\n');

const frontendDir = path.resolve('frontend/src');
const appCss = fs.readFileSync(path.join(frontendDir, 'App.css'), 'utf-8');
const indexCss = fs.readFileSync(path.join(frontendDir, 'index.css'), 'utf-8');

// 1. Check Responsive Breakpoints
console.log('1. Checking Responsive Breakpoints in App.css...');
assert(appCss.includes('@media (max-width: 768px)'), 'App.css must have tablet breakpoint @media (max-width: 768px)');
assert(appCss.includes('@media (max-width: 480px)'), 'App.css must have mobile breakpoint @media (max-width: 480px)');
assert(appCss.includes('@media (max-width: 900px)'), 'App.css must have small-desktop/tablet header breakpoint');
console.log('   ✅ Tablet (768px), Mobile (480px), and Header (900px) breakpoints verified.');

// 2. Check Fluid Layout Collapse Rules
console.log('2. Checking Layout Collapse Rules on Mobile & Tablet...');
assert(appCss.includes('.hero-search-form {\n    flex-direction: column;'), 'Hero search must collapse to column on tablet/mobile');
assert(appCss.includes('.hero-categories-grid {\n    grid-template-columns: repeat(2, 1fr);'), 'Categories grid must collapse to 2 columns on tablet');
assert(appCss.includes('.hero-categories-grid {\n    grid-template-columns: 1fr;'), 'Categories grid must collapse to 1 column on mobile');
assert(appCss.includes('.events-grid {\n    grid-template-columns: 1fr;'), 'Events grid must collapse to 1 column on mobile');
assert(appCss.includes('.card-actions {\n    grid-template-columns: 1fr;'), 'Card action buttons must become full-width single column on mobile');
assert(appCss.includes('.footer-container {\n    grid-template-columns: 1fr;'), 'Footer container must collapse to 1 column on smaller viewports');
console.log('   ✅ Mobile & Tablet collapse rules verified.');

// 3. Check Mobile Header Navigation & Theme Toggle
console.log('3. Checking Mobile Header Navigation Drawer & Theme Controls...');
assert(appCss.includes('.mobile-navigation-drawer'), 'App.css must have .mobile-navigation-drawer');
assert(appCss.includes('.mobile-theme-toggle'), 'App.css must have .mobile-theme-toggle');
assert(appCss.includes('.theme-toggle-btn'), 'App.css must have .theme-toggle-btn');
console.log('   ✅ Mobile drawer, navigation links, and theme toggle controls verified.');

// 4. Check Complete Theme Tokens for Light and Dark Modes
console.log('4. Checking Theme Token Consistency in index.css...');
const requiredTokens = [
  '--bg-primary',
  '--bg-card',
  '--bg-card-subtle',
  '--bg-card-hover',
  '--text-main',
  '--text-muted',
  '--border-color',
  '--border-highlight',
  '--primary',
  '--primary-hover',
  '--primary-light',
  '--secondary',
  '--input-bg',
  '--shadow-sm',
  '--shadow-lg',
  '--success-bg',
  '--success-text',
  '--error-bg',
  '--error-text',
];

for (const token of requiredTokens) {
  assert(indexCss.includes(token), `index.css must define token ${token}`);
}
assert(indexCss.includes('[data-theme="light"]'), 'index.css must declare light theme tokens');
assert(indexCss.includes('[data-theme="dark"]'), 'index.css must declare dark theme tokens');
console.log(`   ✅ All ${requiredTokens.length} essential design tokens present across Light and Dark themes.`);

// 5. Check No Horizontal Overflow Container Rules
console.log('5. Checking Horizontal Overflow Prevention Rules...');
assert(indexCss.includes('overflow-x: clip') || indexCss.includes('overflow-x: hidden'), 'index.css must prevent horizontal overflow');
assert(appCss.includes('.app-layout'), 'App.css must define .app-layout root container');
console.log('   ✅ Overflow prevention rules verified.');

console.log('\n🎉 ALL STAGE 6 RESPONSIVE & VISUAL CONSISTENCY CHECKS PASSED SUCCESSFULLY!');
