import React from 'react';
import { theme } from '../../styles/theme';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

// ─── PAGE TITLES MAP ──────────────────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard:      'Dashboard',
  courses:        'Explore Courses',
  'my-courses':   'My Learning',
  'course-detail':'Course Details',
  profile:        'My Profile',
  'ai-chat':      'AI Assistant',
  'live-classes': 'Live Classes',
  forum:          'Discussion Forum',
  quiz:           'Quizzes',
  leaderboard:    'Leaderboard',
  assignments:    'Assignments',
  admin:          'Admin Dashboard',
  'create-course':'Create Course',
};

// ─── MAIN LAYOUT COMPONENT ────────────────────────────────────────────────────
const MainLayout = ({ children, activePage, onNavigate, courseTitle }) => {
  const title = activePage === 'course-detail' && courseTitle
    ? courseTitle
    : PAGE_TITLES[activePage] || 'LearnVault';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: theme.bg }}>
      <Sidebar activePage={activePage} onNavigate={onNavigate} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <TopBar title={title} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
