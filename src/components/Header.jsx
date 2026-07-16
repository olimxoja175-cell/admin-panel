import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';
import Modal from './Modal';

export default function Header({ onMenuClick }) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef();
  const notifRef = useRef();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileImg, setProfileImg] = useState('');
  const notifications = [
    { id: 1, title: 'New user registered', desc: 'Jane Smith joined as USER', time: '2m ago' },
    { id: 2, title: 'Order completed', desc: 'Order #ORD-001 delivered', time: '10m ago' },
    { id: 3, title: 'Report ready', desc: 'Monthly report generated', time: '1h ago' },
  ];

  useEffect(() => {
    const savedProfileImg = localStorage.getItem('profileImg');
    console.log('Header: Loading profile image from localStorage:', savedProfileImg);
    if (savedProfileImg) {
      setProfileImg(savedProfileImg);
    }
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const savedProfileImg = localStorage.getItem('profileImg');
      if (savedProfileImg !== profileImg) {
        setProfileImg(savedProfileImg || '');
      }
    };

    const handleCustomStorageChange = () => {
      const savedProfileImg = localStorage.getItem('profileImg');
      console.log('Header: Profile image changed:', savedProfileImg);
      setProfileImg(savedProfileImg || '');
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('profileImageChanged', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileImageChanged', handleCustomStorageChange);
    };
  }, [profileImg]);

  useEffect(() => {
    function handleClick(e) {
      if (userMenuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    if (userMenuOpen || notifOpen) {
      document.addEventListener('mousedown', handleClick);
    } else {
      document.removeEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [userMenuOpen, notifOpen]);

  const handleMenuItemClick = () => setUserMenuOpen(false);

  return (
    <div className="content-header">
      <div className="flex items-center gap-25px">
        <button className="mobile-menu-toggle" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="top-nav" style={{ position: 'relative', zIndex: 20 }}>
        <div className="search-input">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search..."
            className="form-input"
          />
        </div>

        {/* Notifications */}
        <button className="btn btn-secondary" style={{ position: 'relative' }} onClick={() => setNotifOpen(true)} aria-label="Notifications">
          <Bell size={20} />
          {notifications.length > 0 && (
            <span className="badge badge-danger" style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              width: '18px',
              height: '18px',
              fontSize: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {notifications.length}
            </span>
          )}
        </button>
        <Modal open={notifOpen} onClose={() => setNotifOpen(false)} title="Notifications" width={420}>
          <div className="divide-y">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-400">No notifications</div>
            ) : notifications.map(n => (
              <div key={n.id} className="flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition">
                <div className="mt-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-gray-800 truncate">{n.title}</div>
                  <div className="text-xs text-gray-500 truncate">{n.desc}</div>
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap">{n.time}</div>
              </div>
            ))}
          </div>
          <button className="block w-full text-center py-2 text-blue-600 hover:bg-blue-50 text-sm font-medium border-t mt-2">View all</button>
        </Modal>

        {/* User Menu */}
        <div className="relative" ref={menuRef} style={{ zIndex: 50 }}>
          <div
            className="user-menu"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            style={{ cursor: 'pointer', minWidth: 0 }}
          >
            <div className="user-avatar" style={{ width: 32, height: 32, fontSize: 14, overflow: 'hidden', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {profileImg ? (
                <img
                  src={profileImg}
                  alt="Profile"
                  style={{
                    width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', }}
                  onLoad = {() => console.log('Header: Image loaded successfully')}
              onError={(e) => console.log('Header: Image failed to load:', e)}
                />
              ) : (
              'A'
              )}
            </div>
            <ChevronDown size={16} />
          </div>

          {/* Dropdown menu with animation and compact design */}
          <div
            className={`dropdown-user-menu ${userMenuOpen ? 'open' : ''}`}
            style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              minWidth: '200px',
              maxWidth: '90vw',
              boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
              zIndex: 60,
              borderRadius: '18px',
              padding: '14px 0 10px 0',
              overflow: 'hidden',
              background: '#fff',
              border: '1px solid #e5e7eb',
              pointerEvents: userMenuOpen ? 'auto' : 'none',
              opacity: userMenuOpen ? 1 : 0,
              transform: userMenuOpen ? 'translateY(0)' : 'translateY(-12px)',
              transition: 'opacity 0.22s cubic-bezier(.4,0,.2,1), transform 0.22s cubic-bezier(.4,0,.2,1)'
            }}
          >
            <div className="flex flex-col gap-2 px-3">
              <button
                onClick={handleMenuItemClick}
                className="user-menu-btn"
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 0',
                  background: 'linear-gradient(90deg, #19172a 0%, #2563eb 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: '0 2px 8px rgba(59,130,246,0.10)',
                  cursor: 'pointer',
                  transition: 'background 0.18s, box-shadow 0.18s',
                  marginBottom: 2
                }}
                onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)'}
                onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)'}
                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px #3b82f6'}
                onBlur={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(59,130,246,0.10)'}
              >
                <User size={16} />
                Profile
              </button>
              <button
                onClick={handleMenuItemClick}
                className="user-menu-btn"
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 0',
                  background: 'linear-gradient(90deg, #60a5fa 0%, #3b82f6 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: '0 2px 8px rgba(59,130,246,0.10)',
                  cursor: 'pointer',
                  transition: 'background 0.18s, box-shadow 0.18s',
                  marginBottom: 2
                }}
                onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)'}
                onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(90deg, #60a5fa 0%, #3b82f6 100%)'}
                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px #3b82f6'}
                onBlur={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(59,130,246,0.10)'}
              >
                <Settings size={16} />
                Settings
              </button>
              <hr className="my-2" />
              <button
                onClick={handleMenuItemClick}
                className="user-menu-btn"
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 0',
                  background: 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: '0 2px 8px rgba(239,68,68,0.10)',
                  cursor: 'pointer',
                  transition: 'background 0.18s, box-shadow 0.18s',
                  marginBottom: 2
                }}
                onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)'}
                onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)'}
                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px #ef4444'}
                onBlur={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(239,68,68,0.10)'}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
