import React, { useState, useRef, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  Eye,
  EyeOff,
  Plus,
  Edit,
  Trash2,
  Filter,
  Search
} from 'lucide-react';
import Modal from '../components/Modal';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [settings, setSettings] = useState([
    { id: 1, name: 'Email Notifications', category: 'Notifications', value: 'Enabled', status: 'Active' },
    { id: 2, name: 'Dark Mode', category: 'Appearance', value: 'Disabled', status: 'Active' },
    { id: 3, name: 'Two-Factor Auth', category: 'Security', value: 'Enabled', status: 'Active' },
    { id: 4, name: 'Language', category: 'General', value: 'English', status: 'Active' },
    { id: 5, name: 'Auto Save', category: 'General', value: 'Enabled', status: 'Inactive' }
  ]);
  const [modal, setModal] = useState({ open: false, type: null, setting: null });
  const [notification, setNotification] = useState(null);

  // Filter state
  const [filter, setFilter] = useState({ category: '', status: '', value: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Add/Edit Setting form state
  const [form, setForm] = useState({ name: '', category: 'General', value: '', description: '' });

  // Profile info state
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: ''
  });
  const [profileImg, setProfileImg] = useState(() => localStorage.getItem('profileImg') || '');
  const [displayProfile, setDisplayProfile] = useState({
    firstName: 'MuhammadAnasxon',
    lastName: 'Inoyatov',
    email: '',
    bio: ''
  });
  const fileInputRef = useRef();

  // THEME STATE, handler, useEffect VA SELECTNI OLIB TASHLADIM

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        console.log('Settings: Image loaded, saving to localStorage');
        setProfileImg(ev.target.result);
        localStorage.setItem('profileImg', ev.target.result);
        // Dispatch custom event to notify Header component
        window.dispatchEvent(new Event('profileImageChanged'));
        console.log('Settings: Custom event dispatched');
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredSettings = settings.filter(setting => {
    const matchesSearch = setting.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      setting.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filter.category ? setting.category === filter.category : true;
    const matchesStatus = filter.status ? setting.status === filter.status : true;
    const matchesValue = filter.value ? setting.value === filter.value : true;
    return matchesSearch && matchesCategory && matchesStatus && matchesValue;
  });

  const openAddModal = () => {
    setForm({ name: '', category: 'General', value: '', description: '' });
    setModal({ open: true, type: 'add', setting: null });
  };

  const openEditModal = (setting) => {
    setForm({
      name: setting.name,
      category: setting.category,
      value: setting.value,
      description: setting.description || ''
    });
    setModal({ open: true, type: 'edit', setting });
  };

  const openDeleteModal = (setting) => {
    setModal({ open: true, type: 'delete', setting });
  };

  const handleAddSetting = (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.value) return;
    setSettings([
      ...settings,
      {
        id: Date.now(),
        name: form.name,
        category: form.category,
        value: form.value,
        status: 'Active',
        description: form.description
      }
    ]);
    setModal({ open: false, type: null, setting: null });
    setNotification({ type: 'success', message: 'Setting added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleEditSetting = (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.value) return;
    setSettings(settings.map(s =>
      s.id === modal.setting.id
        ? {
          ...s,
          name: form.name,
          category: form.category,
          value: form.value,
          description: form.description
        }
        : s
    ));
    setModal({ open: false, type: null, setting: null });
    setNotification({ type: 'success', message: 'Setting updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDeleteSetting = () => {
    setSettings(settings.filter(s => s.id !== modal.setting.id));
    setModal({ open: false, type: null, setting: null });
    setNotification({ type: 'success', message: 'Setting deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'general', label: 'General', icon: SettingsIcon }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="user-avatar" style={{ width: '80px', height: '80px', fontSize: '32px', overflow: 'hidden', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {profileImg ? (
                  <img src={profileImg} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                ) : (
                  'M'
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold">{displayProfile.firstName} {displayProfile.lastName}</h3>
                <p className="text-gray-500">{displayProfile.email}</p>
                {displayProfile.bio && <p className="text-gray-400 text-sm mt-1">{displayProfile.bio}</p>}
                <div className="flex gap-2 mt-2">
                  <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>
                    {profileImg ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {profileImg && (
                    <button
                      className="btn btn-danger"
                      onClick={() => {
                        setProfileImg('');
                        localStorage.removeItem('profileImg');
                        window.dispatchEvent(new Event('profileImageChanged'));
                      }}
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handlePhotoChange} />
              </div>
            </div>

            <div className="grid grid-2 gap-4">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nodirbek"
                  value={profile.firstName}
                  onChange={e => setProfile(p => ({ ...p, firstName: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Toshpulatov"
                  value={profile.lastName}
                  onChange={e => setProfile(p => ({ ...p, lastName: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="microsoftreact@gmail.com"
                value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                className="form-input"
                rows="3"
                placeholder="System administrator with full access to all features."
                value={profile.bio}
                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
              />
            </div>

            <button className="btn btn-primary" onClick={() => {
              setDisplayProfile({
                firstName: profile.firstName || 'Nodirbek',
                lastName: profile.lastName || 'Toshpulatov',
                email: profile.email,
                bio: profile.bio
              });
              setNotification({ type: 'success', message: 'Profile info saved!' });
              setTimeout(() => setNotification(null), 2000);
            }}>
              <Save size={16} />
              Save Changes
            </button>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Notification Preferences</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-gray-500">Receive notifications via email</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Push Notifications</h4>
                  <p className="text-sm text-gray-500">Receive push notifications</p>
                </div>
                <label className="switch">
                  <input type="checkbox" />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Order Updates</h4>
                  <p className="text-sm text-gray-500">Get notified about order status changes</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">System Alerts</h4>
                  <p className="text-sm text-gray-500">Receive system maintenance alerts</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Security Settings</h3>

            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input pr-10"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" placeholder="Enter new password" />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" placeholder="Confirm new password" />
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Two-Factor Authentication</h4>
                  <p className="text-sm text-gray-500">Add an extra layer of security</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Login Notifications</h4>
                  <p className="text-sm text-gray-500">Get notified of new login attempts</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            <button className="btn btn-primary">
              <Save size={16} />
              Update Security
            </button>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Appearance Settings</h3>

            <div className="space-y-4">
              {/* Theme select form-groupini butunlay olib tashladim */}
              <div className="form-group">
                <label className="form-label">Theme</label>
                <select className="form-select">
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Primary Color</label>
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 cursor-pointer border-2 border-blue-600"></div>
                  <div className="w-8 h-8 rounded-full bg-green-500 cursor-pointer"></div>
                  <div className="w-8 h-8 rounded-full bg-purple-500 cursor-pointer"></div>
                  <div className="w-8 h-8 rounded-full bg-red-500 cursor-pointer"></div>
                  <div className="w-8 h-8 rounded-full bg-yellow-500 cursor-pointer"></div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Compact Mode</h4>
                  <p className="text-sm text-gray-500">Reduce spacing for more content</p>
                </div>
                <label className="switch">
                  <input type="checkbox" />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Show Animations</h4>
                  <p className="text-sm text-gray-500">Enable smooth transitions and animations</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>
            </div>
          </div>
        );

      case 'general':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">General Settings</h3>

            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label">Language</label>
                <select className="form-select">
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Time Zone</label>
                <select className="form-select">
                  <option>UTC (00:00)</option>
                  <option>EST (-05:00)</option>
                  <option>PST (-08:00)</option>
                  <option>GMT (+00:00)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date Format</label>
                <select className="form-select">
                  <option>MM/DD/YYYY</option>
                  <option>DD/MM/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Auto Save</h4>
                  <p className="text-sm text-gray-500">Automatically save changes</p>
                </div>
                <label className="switch">
                  <input type="checkbox" />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium">Show Welcome Screen</h4>
                  <p className="text-sm text-gray-500">Display welcome screen on startup</p>
                </div>
                <label className="switch">
                  <input type="checkbox" defaultChecked />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            <button className="btn btn-primary">
              <Save size={16} />
              Save Settings
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Settings</h2>
          <p className="text-gray-500">Manage your account and preferences</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Setting
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      {/* Add Setting Modal */}
      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, setting: null })} title="Add Setting">
        <form onSubmit={handleAddSetting} className="space-y-4">
          <div>
            <label className="form-label">Setting Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="General">General</option>
              <option value="Notifications">Notifications</option>
              <option value="Security">Security</option>
              <option value="Appearance">Appearance</option>
            </select>
          </div>
          <div>
            <label className="form-label">Value</label>
            <input className="form-input" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the setting..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, setting: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </Modal>

      {/* Edit Setting Modal */}
      <Modal open={modal.open && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, setting: null })} title="Edit Setting">
        <form onSubmit={handleEditSetting} className="space-y-4">
          <div>
            <label className="form-label">Setting Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="General">General</option>
              <option value="Notifications">Notifications</option>
              <option value="Security">Security</option>
              <option value="Appearance">Appearance</option>
            </select>
          </div>
          <div>
            <label className="form-label">Value</label>
            <input className="form-input" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the setting..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, setting: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete Setting Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, setting: null })} title="Delete Setting">
        <div className="mb-6">Are you sure you want to delete <b>{modal.setting?.name}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, setting: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteSetting}>Delete</button>
        </div>
      </Modal>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Settings">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
              <option value="">All Categories</option>
              <option value="General">General</option>
              <option value="Notifications">Notifications</option>
              <option value="Security">Security</option>
              <option value="Appearance">Appearance</option>
            </select>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="form-label">Value</label>
            <select className="form-select" value={filter.value} onChange={e => setFilter(f => ({ ...f, value: e.target.value }))}>
              <option value="">All Values</option>
              <option value="Enabled">Enabled</option>
              <option value="Disabled">Disabled</option>
              <option value="English">English</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setFilterModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply</button>
          </div>
        </form>
      </Modal>

      {/* Search and Filter */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="search-input">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search settings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.category || filter.status || filter.value ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.category || filter.status || filter.value) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.category || filter.status || filter.value) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ category: '', status: '', value: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Settings List */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3>All Settings</h3>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Value</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSettings.map((setting) => (
                <tr key={setting.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <SettingsIcon size={20} className="text-blue-500" />
                      <span className="font-medium">{setting.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-primary">{setting.category}</span>
                  </td>
                  <td>{setting.value}</td>
                  <td>
                    <span className={`badge ${setting.status === 'Active' ? 'badge-success' : 'badge-danger'
                      }`}>
                      {setting.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="action-btn action-btn-edit" onClick={() => openEditModal(setting)}>
                        <Edit size={14} />
                      </button>
                      <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(setting)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredSettings.length === 0 && (
          <div className="text-center py-12">
            <SettingsIcon size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No settings found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
            <button className="btn btn-primary" onClick={() => { setSearchTerm(''); setFilter({ category: '', status: '', value: '' }); }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Modern Settings Layout */}
      <div className="settings-layout flex gap-8 mt-8">
        {/* Sidebar */}
        <aside className="settings-sidebar bg-white rounded-2xl shadow p-4 flex flex-col gap-2 min-w-[220px] max-w-[260px] w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'active' : ''}
              >
                <Icon size={20} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Content */}
        <section className="settings-content flex-1">
          <div className="bg-white rounded-2xl shadow p-8 min-h-[400px]">
            {renderTabContent()}
          </div>
        </section>
      </div>
    </div>
  );
} 