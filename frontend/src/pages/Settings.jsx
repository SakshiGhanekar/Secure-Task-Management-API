import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Lock, Palette, Bell, MonitorSmartphone, Info, Camera, LogOut, Check, Save, Loader2, CheckSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const tabs = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'application', label: 'Application', icon: MonitorSmartphone },
  { id: 'about', label: 'About', icon: Info },
];

const Toggle = ({ active, onClick }) => (
  <div 
    onClick={onClick}
    className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${active ? 'bg-primary' : 'bg-gray-600'}`}
  >
    <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
  </div>
);

const Settings = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('account');
  const [isSaving, setIsSaving] = useState(false);
  
  // Profile Picture State
  const [profilePic, setProfilePic] = useState(localStorage.getItem('profilePic') || null);
  const fileInputRef = React.useRef(null);

  // Password State
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  // Persistent states
  const [toggles, setToggles] = useState(() => {
    const saved = localStorage.getItem('app_toggles');
    return saved ? JSON.parse(saved) : {
      '2fa': false,
      emailNotif: true,
      pushNotif: false,
      reminderNotif: true,
      weeklyReport: true,
      soundToggle: true,
      autoSave: true,
      compactMode: false,
      sidebarCollapse: false,
    };
  });

  const [appearance, setAppearance] = useState(() => {
    const saved = localStorage.getItem('app_appearance');
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      accent: 'blue',
    };
  });

  // Save to local storage on change
  React.useEffect(() => {
    localStorage.setItem('app_toggles', JSON.stringify(toggles));
    window.dispatchEvent(new Event('settingsUpdated'));
    
    if (toggles.compactMode) {
      document.body.classList.add('compact-mode');
    } else {
      document.body.classList.remove('compact-mode');
    }
  }, [toggles]);

  React.useEffect(() => {
    localStorage.setItem('app_appearance', JSON.stringify(appearance));
    // Apply theme to body
    if (appearance.theme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
    // Apply accent color to root
    document.documentElement.setAttribute('data-theme', appearance.accent);
  }, [appearance]);

  const toggleSwitch = (key) => setToggles(prev => ({ ...prev, [key]: !prev[key] }));

  const mockSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Settings saved successfully!');
    }, 800);
  };

  const mockAction = (action) => {
    toast.success(`${action} successful`);
  };

  const handleProfilePicUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setProfilePic(base64String);
        localStorage.setItem('profilePic', base64String);
        toast.success('Profile picture updated successfully');
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwords.new || passwords.new.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    
    setIsChangingPwd(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/v1/auth/password', { password: passwords.new }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Password updated successfully!');
      setPasswords({ current: '', new: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsChangingPwd(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'account':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-6">Profile Information</h2>
            <div className="flex items-center gap-6 mb-8">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-primary/20 border-2 border-primary/50 flex items-center justify-center overflow-hidden">
                  {profilePic ? (
                    <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User size={40} className="text-primary" />
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleProfilePicUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 p-2 bg-gray-800 rounded-full border border-gray-600 hover:bg-gray-700 transition-colors z-10 cursor-pointer">
                  <Camera size={14} className="text-white" />
                </button>
              </div>
              <div>
                <h3 className="text-lg font-normal text-white">{user?.name}</h3>
                <p className="text-gray-400 font-light">{user?.role}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                <input type="text" defaultValue={user?.name} className="glass-input w-full p-3" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Email Address</label>
                <input type="email" defaultValue={user?.email} className="glass-input w-full p-3 text-gray-400" disabled />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Role</label>
                <input type="text" defaultValue={user?.role} className="glass-input w-full p-3 text-gray-400 cursor-not-allowed" disabled />
              </div>
            </div>
          </div>
        );
        
      case 'security':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Change Password</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Current Password</label>
                  <input type="password" placeholder="••••••••" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} className="glass-input w-full p-3" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">New Password</label>
                  <input type="password" placeholder="••••••••" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} className="glass-input w-full p-3" />
                </div>
                <button 
                  onClick={handlePasswordChange} 
                  disabled={isChangingPwd}
                  className="glass-button px-6 py-2 mt-2 flex items-center justify-center gap-2"
                >
                  {isChangingPwd ? <Loader2 size={16} className="animate-spin" /> : null}
                  {isChangingPwd ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
            
            <hr className="border-white/10" />
            
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Two-Factor Authentication (2FA)</h2>
              <div className="flex items-center justify-between p-4 glass rounded-xl border border-white/10 max-w-2xl">
                <div>
                  <p className="font-medium text-white">Authenticator App</p>
                  <p className="text-sm text-gray-400 mt-1">Use an app like Google Authenticator to secure your account.</p>
                </div>
                <Toggle active={toggles['2fa']} onClick={() => toggleSwitch('2fa')} />
              </div>
            </div>
            
            <hr className="border-white/10" />
            
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Active Sessions</h2>
              <div className="space-y-3 max-w-2xl">
                <div className="flex justify-between items-center p-4 glass rounded-xl border border-primary/30">
                  <div>
                    <p className="font-medium text-white flex items-center gap-2">Windows PC (Current) <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">Active</span></p>
                    <p className="text-sm text-gray-400 mt-1">Mumbai, India • Chrome</p>
                  </div>
                </div>
                <button onClick={() => mockAction('Logout all devices')} className="text-red-400 hover:text-red-300 text-sm font-medium mt-4 flex items-center gap-2">
                  <LogOut size={16} /> Logout All Other Devices
                </button>
              </div>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Theme Preference</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {['dark', 'light', 'system'].map(theme => (
                  <button 
                    key={theme}
                    onClick={() => setAppearance({...appearance, theme})}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-3 transition-colors ${appearance.theme === theme ? 'bg-primary/20 border-primary text-white' : 'glass border-white/10 text-gray-400 hover:bg-white/5'}`}
                  >
                    <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${appearance.theme === theme ? 'border-primary' : 'border-gray-600'}`}>
                      {appearance.theme === theme && <Check size={16} className="text-primary" />}
                    </div>
                    <span className="capitalize font-medium">{theme} Mode</span>
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-white/10" />

            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Accent Color</h2>
              <div className="flex gap-4">
                {['blue', 'purple', 'green', 'orange', 'red'].map(color => (
                  <button 
                    key={color}
                    onClick={() => setAppearance({...appearance, accent: color})}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${appearance.accent === color ? 'ring-4 ring-offset-2 ring-offset-background ring-white' : ''}`}
                    style={{ backgroundColor: `var(--color-${color}-500, ${color === 'blue' ? '#3b82f6' : color === 'purple' ? '#a855f7' : color === 'green' ? '#22c55e' : color === 'orange' ? '#f97316' : '#ef4444'})` }}
                  >
                    {appearance.accent === color && <Check size={16} className="text-white" />}
                  </button>
                ))}
              </div>
            </div>
            
            <hr className="border-white/10" />

            <div className="space-y-4 max-w-2xl">
              <h2 className="text-xl font-semibold text-white mb-2">Interface Options</h2>
              <div className="flex items-center justify-between p-4 glass rounded-xl border border-white/10">
                <div>
                  <p className="font-medium text-white">Compact Mode</p>
                  <p className="text-sm text-gray-400">Reduce spacing in tables and lists.</p>
                </div>
                <Toggle active={toggles.compactMode} onClick={() => toggleSwitch('compactMode')} />
              </div>
              <div className="flex items-center justify-between p-4 glass rounded-xl border border-white/10">
                <div>
                  <p className="font-medium text-white">Sidebar Collapse</p>
                  <p className="text-sm text-gray-400">Keep sidebar collapsed by default.</p>
                </div>
                <Toggle active={toggles.sidebarCollapse} onClick={() => toggleSwitch('sidebarCollapse')} />
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-semibold text-white mb-6">Notification Preferences</h2>
            
            {[
              { id: 'emailNotif', title: 'Email Notifications', desc: 'Receive daily summaries and critical alerts.' },
              { id: 'pushNotif', title: 'Push Notifications', desc: 'Get desktop alerts for overdue tasks.' },
              { id: 'reminderNotif', title: 'Reminders', desc: 'Notify me when tasks are nearing deadline.' },
              { id: 'weeklyReport', title: 'Weekly Report', desc: 'Receive a productivity report every Monday.' },
              { id: 'soundToggle', title: 'Sound Effects', desc: 'Play sounds on task completion.' },
            ].map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 glass rounded-xl border border-white/10">
                <div>
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="text-sm text-gray-400 mt-1">{item.desc}</p>
                </div>
                <Toggle active={toggles[item.id]} onClick={() => toggleSwitch(item.id)} />
              </div>
            ))}
          </div>
        );

      case 'application':
        return (
          <div className="space-y-8 max-w-2xl">
            <h2 className="text-xl font-semibold text-white mb-6">Application Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Language</label>
                <select className="glass-input w-full p-3">
                  <option value="en">English (US)</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Time Zone</label>
                <select className="glass-input w-full p-3">
                  <option value="UTC">UTC</option>
                  <option value="IST">India Standard Time (IST)</option>
                  <option value="EST">Eastern Standard Time (EST)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Date Format</label>
                <select className="glass-input w-full p-3">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Default Dashboard View</label>
                <select className="glass-input w-full p-3">
                  <option value="list">List View</option>
                  <option value="board">Kanban Board</option>
                </select>
              </div>
            </div>

            <hr className="border-white/10" />
            
            <div className="flex items-center justify-between p-4 glass rounded-xl border border-white/10">
              <div>
                <p className="font-medium text-white">Auto Save</p>
                <p className="text-sm text-gray-400 mt-1">Automatically save form inputs while typing.</p>
              </div>
              <Toggle active={toggles.autoSave} onClick={() => toggleSwitch('autoSave')} />
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={() => mockAction('Export started')} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/10">Export Data (CSV)</button>
              <button onClick={() => mockAction('Import dialog opened')} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/10">Import Data</button>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-6">About TaskVault</h2>
            <div className="glass-card p-6 border-t-4 border-primary max-w-2xl text-center md:text-left flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-primary/20 rounded-2xl flex items-center justify-center flex-shrink-0 border border-primary/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                <CheckSquare size={40} className="text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">TaskVault Pro</h3>
                <p className="text-gray-400 mb-1">Version 2.0.0 (SaaS Edition)</p>
                <p className="text-sm text-gray-500">Built for the Backend Developer Internship Assignment.</p>
              </div>
            </div>
            
            <div className="max-w-2xl pt-4 flex gap-4 text-sm text-gray-400 font-medium">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <span>•</span>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <span>•</span>
              <a href="#" className="hover:text-primary transition-colors">GitHub Repository</a>
            </div>
          </div>
        );
      
      default: return null;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-gray-400 mt-1">Manage your account settings and preferences.</p>
        </div>
        <button 
          onClick={mockSave} 
          disabled={isSaving}
          className="glass-button px-6 py-2 flex items-center gap-2 disabled:opacity-50"
        >
          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8 flex-1 min-h-0">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === tab.id 
                  ? 'bg-primary/20 text-primary font-medium border-l-2 border-primary' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="flex-1 glass-card p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Settings;
