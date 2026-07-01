import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Trash2, Loader2, Users, FileText } from 'lucide-react';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [usersRes, tasksRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/tasks')
      ]);
      setUsers(usersRes.data || []);
      setTasks(tasksRes.data || []);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user and all their tasks?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        toast.success('User deleted');
        fetchData();
      } catch (error) {
        toast.error(error.message || 'Failed to delete user');
      }
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/admin/tasks/${id}`);
        toast.success('Task deleted');
        fetchData();
      } catch (error) {
        toast.error(error.message || 'Failed to delete task');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;
  }

  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Manage all users and platform tasks</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-4 rounded-full bg-blue-500/20 text-blue-400"><Users size={24} /></div>
          <div><p className="text-gray-400 text-sm">Total Users</p><p className="text-2xl font-bold text-white">{users.length}</p></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-4 rounded-full bg-purple-500/20 text-purple-400"><FileText size={24} /></div>
          <div><p className="text-gray-400 text-sm">Total Tasks</p><p className="text-2xl font-bold text-white">{tasks.length}</p></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-4 rounded-full bg-yellow-500/20 text-yellow-400"><FileText size={24} /></div>
          <div><p className="text-gray-400 text-sm">Pending Tasks</p><p className="text-2xl font-bold text-white">{pendingTasks}</p></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-4 rounded-full bg-green-500/20 text-green-400"><FileText size={24} /></div>
          <div><p className="text-gray-400 text-sm">Completed Tasks</p><p className="text-2xl font-bold text-white">{completedTasks}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Users Table */}
        <div className="glass-card overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2"><Users size={18}/> Users Directory</h2>
          </div>
          <div className="overflow-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-300 text-sm uppercase tracking-wider sticky top-0 backdrop-blur-md">
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-200 divide-y divide-white/5">
                {users.map(user => (
                  <tr key={user._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-white">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-md text-xs ${user.role === 'Admin' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {user.role !== 'Admin' && (
                        <button onClick={() => handleDeleteUser(user._id)} className="p-2 text-red-400 hover:text-red-300 transition-colors bg-red-500/10 rounded-lg hover:bg-red-500/20">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tasks Table */}
        <div className="glass-card overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2"><FileText size={18}/> Global Tasks</h2>
          </div>
          <div className="overflow-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-300 text-sm uppercase tracking-wider sticky top-0 backdrop-blur-md">
                  <th className="p-4 font-semibold">Task</th>
                  <th className="p-4 font-semibold">Owner</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-200 divide-y divide-white/5">
                {tasks.map(task => (
                  <tr key={task._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-white">{task.title}</p>
                      <p className="text-xs text-gray-400">{task.status} • {task.priority}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-gray-300">{task.createdBy?.name || 'Unknown'}</p>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleDeleteTask(task._id)} className="p-2 text-red-400 hover:text-red-300 transition-colors bg-red-500/10 rounded-lg hover:bg-red-500/20">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
