import fs from 'fs';
import path from 'path';
import assert from 'assert';

console.log('🧪 Starting Stage 5 Verification Test Suite: Dashboards & Notifications...\n');

const frontendDir = path.resolve('frontend/src');

// 1. Check NotificationPanel.jsx
console.log('1. Checking frontend/src/components/NotificationPanel.jsx...');
const notifPanelJsx = fs.readFileSync(path.join(frontendDir, 'components/NotificationPanel.jsx'), 'utf-8');
assert(notifPanelJsx.includes("background: 'var(--bg-card)'"), 'Notification drawer must use var(--bg-card)');
assert(notifPanelJsx.includes("borderLeft: '1px solid var(--border-color)'"), 'Notification drawer must use var(--border-color)');
assert(!notifPanelJsx.includes("background: '#1e293b'"), 'Notification drawer must not hardcode #1e293b background');
assert(notifPanelJsx.includes("color: 'var(--text-main)'"), 'Notification header must use var(--text-main)');
assert(notifPanelJsx.includes("var(--primary)"), 'Notification icons and badges must use var(--primary)');
console.log('   ✅ NotificationPanel drawer is fully theme-adaptive.');

// 2. Check ProfilePage.jsx
console.log('2. Checking frontend/src/components/ProfilePage.jsx...');
const profileJsx = fs.readFileSync(path.join(frontendDir, 'components/ProfilePage.jsx'), 'utf-8');
assert(profileJsx.includes('var(--primary)'), 'ProfilePage avatar and icons must use var(--primary)');
assert(profileJsx.includes('var(--success-bg)'), 'ProfilePage verified and organizer badges must use var(--success-bg)');
assert(profileJsx.includes('var(--text-main)'), 'ProfilePage title and headings must use var(--text-main)');
console.log('   ✅ ProfilePage Resident Dashboard is modernized with semantic tokens.');

// 3. Check OrganizerDashboard.jsx
console.log('3. Checking frontend/src/components/OrganizerDashboard.jsx...');
const orgDashJsx = fs.readFileSync(path.join(frontendDir, 'components/OrganizerDashboard.jsx'), 'utf-8');
assert(orgDashJsx.includes("color: 'var(--text-main)'"), 'OrganizerDashboard title must use var(--text-main)');
assert(orgDashJsx.includes("background: 'var(--bg-card)'"), 'Organizer table must use var(--bg-card)');
assert(orgDashJsx.includes("background: 'var(--bg-card-subtle)'"), 'Organizer table header must use var(--bg-card-subtle)');
assert(orgDashJsx.includes("var(--border-color)"), 'Organizer table must use var(--border-color)');
assert(orgDashJsx.includes("background: 'var(--primary-light)'"), 'Category badge must use var(--primary-light)');
assert(!orgDashJsx.includes("background: '#1e293b'"), 'Delete modal must not hardcode #1e293b');
console.log('   ✅ OrganizerDashboard is modernized with responsive theme tokens.');

// 4. Check AdminRoleRequests.jsx
console.log('4. Checking frontend/src/components/AdminRoleRequests.jsx...');
const adminJsx = fs.readFileSync(path.join(frontendDir, 'components/AdminRoleRequests.jsx'), 'utf-8');
assert(adminJsx.includes("color: 'var(--primary)'"), 'Admin header badge must use var(--primary)');
assert(adminJsx.includes("color: 'var(--text-main)'"), 'Admin title must use var(--text-main)');
assert(adminJsx.includes("background: statusFilter === tab ? 'var(--primary)'"), 'Admin filter tabs must use var(--primary)');
assert(adminJsx.includes("background: 'var(--bg-card)'"), 'Admin modal must use var(--bg-card)');
console.log('   ✅ AdminRoleRequests queue is modernized with responsive theme tokens.');

// 5. Check App.css tokens for Check-in & Dashboard components
console.log('5. Checking frontend/src/App.css Check-in, Table & Summary styling...');
const appCss = fs.readFileSync(path.join(frontendDir, 'App.css'), 'utf-8');
assert(appCss.includes('.summary-card .card-value'), 'App.css must have .summary-card .card-value rule');
assert(!appCss.includes('.summary-card .card-value {\n  font-size: 2rem;\n  font-weight: 800;\n  color: #ffffff;\n}'), 'summary card-value must not be hardcoded white');
assert(appCss.includes('.organizer-workspace-tabs button.active') && appCss.includes('background: var(--primary);'), 'workspace tabs active button must use var(--primary)');
assert(appCss.includes('.table-responsive-wrapper'), 'App.css must have .table-responsive-wrapper');
assert(appCss.includes('.audit-log-panel'), 'App.css must have .audit-log-panel');
console.log('   ✅ App.css Dashboard and Check-in tokens verified.');

console.log('\n🎉 ALL STAGE 5 CHECKS PASSED SUCCESSFULLY!');
