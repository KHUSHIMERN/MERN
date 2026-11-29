import assert from 'assert';
import fs from 'fs';

console.log('--- Testing Stage 1: Design System & Theme Setup ---');

// 1. Verify ThemeContext.jsx content and theme palettes
const themeContextSrc = fs.readFileSync('frontend/src/context/ThemeContext.jsx', 'utf8');

assert.ok(themeContextSrc.includes('portal_theme_mode'), 'ThemeContext must use portal_theme_mode storage key');
assert.ok(themeContextSrc.includes("return 'light'"), 'ThemeContext must default to light mode');
assert.ok(themeContextSrc.includes('#7c3aed'), 'Light mode must use rich violet #7c3aed');
assert.ok(themeContextSrc.includes('#8b5cf6'), 'Dark mode must use bright violet #8b5cf6');
assert.ok(themeContextSrc.includes('#f8fafc'), 'Light mode background must be soft off-white #f8fafc');
assert.ok(themeContextSrc.includes('#ffffff'), 'Light mode paper must be white #ffffff');
assert.ok(themeContextSrc.includes('#0f172a'), 'Light mode text primary must be dark charcoal #0f172a');
assert.ok(themeContextSrc.includes('#0b0f19'), 'Dark mode background must be deep navy #0b0f19');
assert.ok(themeContextSrc.includes('#1e293b'), 'Dark mode paper must be dark slate #1e293b');
assert.ok(themeContextSrc.includes('toggleTheme'), 'ThemeContext must export toggleTheme');
console.log('✅ ThemeContext.jsx implementation and color tokens verified');

// 2. Verify index.html pre-mount theme initializer (FOUC prevention)
const indexHtml = fs.readFileSync('frontend/index.html', 'utf8');
assert.ok(indexHtml.includes('portal_theme_mode'), 'index.html must check portal_theme_mode from localStorage');
assert.ok(indexHtml.includes('data-theme'), 'index.html must set data-theme before mount');
console.log('✅ index.html pre-mount anti-FOUC theme initializer verified');

// 3. Verify index.css token architecture
const indexCss = fs.readFileSync('frontend/src/index.css', 'utf8');
assert.ok(indexCss.includes('[data-theme="light"]'), 'index.css must declare [data-theme="light"]');
assert.ok(indexCss.includes('[data-theme="dark"]'), 'index.css must declare [data-theme="dark"]');
assert.ok(indexCss.includes('--bg-card: #ffffff'), 'index.css light mode must have white card');
assert.ok(indexCss.includes('--bg-card: #1e293b'), 'index.css dark mode must have dark slate card');
assert.ok(indexCss.includes('--primary: #7c3aed'), 'index.css light mode must have rich violet');
assert.ok(indexCss.includes('--primary: #8b5cf6'), 'index.css dark mode must have bright violet');
console.log('✅ index.css Light and Dark CSS custom properties verified');

// 4. Verify Header.jsx theme toggle
const headerJsx = fs.readFileSync('frontend/src/components/Header.jsx', 'utf8');
assert.ok(headerJsx.includes('useAppTheme'), 'Header.jsx must consume useAppTheme');
assert.ok(headerJsx.includes('theme-toggle-btn'), 'Header.jsx must render theme-toggle-btn');
assert.ok(headerJsx.includes('toggleTheme'), 'Header.jsx must call toggleTheme on click');
assert.ok(headerJsx.includes('<Sun') && headerJsx.includes('<Moon'), 'Header.jsx must include Sun and Moon icons');
console.log('✅ Header.jsx theme toggle button and icons verified');

// 5. Verify App.jsx theme bridge
const appJsx = fs.readFileSync('frontend/src/App.jsx', 'utf8');
assert.ok(appJsx.includes('ThemeProviderWrapper'), 'App.jsx must wrap with ThemeProviderWrapper');
assert.ok(appJsx.includes('MuiThemeBridge'), 'App.jsx must bridge dynamic muiTheme');
console.log('✅ App.jsx ThemeProvider integration verified');

console.log('\nALL STAGE 1 DESIGN SYSTEM AND THEME SETUP VERIFICATIONS PASSED.');
