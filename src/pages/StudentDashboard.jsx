import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../api/auth.js';
import navLogo from '../assets/images/atlogo.png';
import { asideNavigation, toSentenceCase } from '../data.js';
import '../assets/styles/dashboard.css';
import profileImg from '../assets/images/mallam6.webp';

import {
  Search,
  Bell,
  ChevronDown,
  ChevronUp,
  PanelLeftOpen,
  PanelRightOpen,
  User,
  LogOut
} from 'lucide-react';

const DashboardPortal = lazy(() => import('../components/DashboardPortal.jsx'));
const ProfilePortal = lazy(() => import('../components/ProfilePortal.jsx'));
const AcademicsPortal = lazy(() => import('../components/AcademicsPortal.jsx'));
const AssignmentPortal = lazy(() => import('../components/AssignmentPortal.jsx'));
const TimeTablePortal = lazy(() => import('../components/TimeTablePortal.jsx'));
const AttendancePortal = lazy(() => import('../components/AttendancePortal.jsx'));
const LibraryPortal = lazy(() => import('../components/LibraryPortal.jsx'));
const FeesPortal = lazy(() => import('../components/FeesPortal.jsx'));
const ResultsPortal = lazy(() => import('../components/ResultsPortal.jsx'));

const StudentDashboard = () => {
  const navigate = useNavigate();
  const user = useMemo(() => getCurrentUser(), []);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [activeLink, setActiveLink] = useState('Dashboard');
  const [profileDrop, setProfileDrop] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
      if (window.innerWidth > 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
  }, [navigate]);

  const handleLinkClick = useCallback((name) => {
    setActiveLink(name);
    setIsSidebarOpen(false);
  }, []);

  const portalContent = useMemo(() => {
    const sharedProps = { onGoBack: () => setActiveLink('Dashboard') };

    switch (activeLink) {
      case 'Profile':
        return <ProfilePortal {...sharedProps} />;
      case 'Academics':
        return <AcademicsPortal />;
      case 'Assignments':
        return <AssignmentPortal {...sharedProps} />;
      case 'Results':
        return <ResultsPortal {...sharedProps} />;
      case 'Timetable':
        return <TimeTablePortal {...sharedProps} />;
      case 'Attendance':
        return <AttendancePortal {...sharedProps} />;
      case 'Library':
        return <LibraryPortal {...sharedProps} />;
      case 'Fees':
        return <FeesPortal {...sharedProps} />;
      default:
        return <DashboardPortal />;
    }
  }, [activeLink]);

  return (
    <div className="portal__container">
      <div className="portal__left" style={isMobile ? { left: isSidebarOpen ? '0' : '-15rem' } : {}}>
        <div className="portal__left-header">
          <div className="aside__logo">
            <img src={navLogo} alt="At-tanzeel Logo" />
          </div>

          <div>
            <PanelRightOpen className="open-btn" onClick={() => setIsSidebarOpen(false)} />
          </div>
        </div>

        <aside className='portal__aside-container'>
          {asideNavigation.map(({ name }) => (
            name === 'Sign Out' ? (
              <button key={name}
                type="button"
                className='aside__logout-btn aside__nav-item'
                onClick={() => { setConfirmLogout(true); setIsSidebarOpen(false); }}
              >
                <span className='aside__nav-text'>{name}</span>
              </button>
            ) : (
              <button
                key={name}
                type="button"
                className={`aside__nav-item ${activeLink === name ? 'active' : ''}`}
                onClick={() => handleLinkClick(name)}
              >
                <span className='aside__nav-text'>{name}</span>
              </button>
            )
          ))}
        </aside>
      </div>

      {confirmLogout && (
        <div className="modal__box">
          <div className="modal__content">
            <p>Are you sure you want to logout?</p>
            <div className="modal__buttons">
              <button
                onClick={handleLogout}
                className="modal__btn"
                style={{backgroundColor: '#e74c3c'}}
              >
                Yes, Logout
              </button>
              <button
                onClick={() => setConfirmLogout(false)}
                className="modal__btn"
                style={{backgroundColor: '#95a5a6'}}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="portal__right" onClick={() => setIsSidebarOpen(false)}>
        <nav className='portal-nav__container'>
          <div className="portal-nav__left">
            <div>
              <PanelLeftOpen className="open-btn" onClick={(e) => { e.stopPropagation(); setIsSidebarOpen(true); }} />
            </div>
            <label htmlFor="search"><Search className='label-icon'/></label>
            <input type="text" name='search' placeholder='Search...'/>
          </div>

          <p>
            {user?.role === 'student' ? 'Student' :
            user?.role === 'staff' ? 'Staff' :
            'Admin'} Dashboard
          </p>

          <div className="portal-nav__right">
            <span>
              <Bell className='bell-icon'/>
            </span>

            <div className="portal__user-info" onClick={() => setProfileDrop(prev => !prev)}>
              <div className="portal__profile-image">
                <img src={profileImg} alt="" />
              </div>

              <div className="portal__username">
                <h6>{toSentenceCase(user?.firstName)} {toSentenceCase(user?.lastName)}</h6>
                <small>
                  {user?.role !== 'staff' && user?.class}
                  {user?.class === 'SS 1' || user?.class === 'SS 2' || user?.class === 'SS 3' ? ' - ' : ''}
                  {user?.class === 'SS 1' || user?.class === 'SS 2' || user?.class === 'SS 3' ? user?.department : ''}
                  {user?.role === 'staff' ? 'Staff' : ''}
                </small>
              </div>

              {profileDrop ? <ChevronUp className='chevron-icon'/> : <ChevronDown className='chevron-icon'/>}
            </div>
          </div>
        </nav>

        <div className={`profile-nav ${profileDrop ? 'profile-fade-in' : 'profile-fade-out'}`}>
          <ul>
            <li onClick={() => {handleLinkClick('Profile'); setProfileDrop(false)}}>
              <User size={16} />
              Profile Settings
            </li>
            <li onClick={() => { setConfirmLogout(true); setIsSidebarOpen(false); setProfileDrop(false)}}>
              <LogOut size={16} />
              Sign Out
            </li>
          </ul>
        </div>

        <main className='main__portal'>
          <Suspense fallback={<div className="portal__loading">Loading...</div>}>
            {portalContent}
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;