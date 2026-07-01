import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/password', { password });
      toast.success('Password updated successfully');
      setPassword('');
    } catch (error) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-white mb-6">Profile Settings</h1>
      
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-white">Account Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-gray-400 text-sm">Name</p>
            <p className="text-white text-lg">{user.name}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Role</p>
            <span className="px-3 py-1 rounded-full text-xs bg-blue-500/20 text-blue-400">{user.role}</span>
          </div>
          <div className="col-span-2">
            <p className="text-gray-400 text-sm">Email Address</p>
            <p className="text-white text-lg">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Update Password</h2>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">New Password (min 6 chars)</label>
            <input 
              type="password" 
              required 
              minLength="6"
              className="glass-input w-full p-3" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="glass-button px-6 py-2">
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
      
      <div className="glass-card p-6 border border-red-500/30 bg-red-500/5">
        <h2 className="text-xl font-semibold text-red-400 mb-2">Danger Zone</h2>
        <p className="text-gray-400 text-sm mb-4">Logging out will clear your session. You will need to log back in to access your tasks.</p>
        <button onClick={logout} className="px-6 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">
          Logout of TaskVault
        </button>
      </div>
    </div>
  );
};

export default Profile;
