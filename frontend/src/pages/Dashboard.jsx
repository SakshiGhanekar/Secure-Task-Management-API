import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Loader2, TrendingUp, Clock, CheckCircle, AlertTriangle, ListTodo, Activity, Edit, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import CountdownTimer from '../components/CountdownTimer';

const COLORS = ['#FBBF24', '#A78BFA', '#34D399', '#EF4444'];

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks', { params: { limit: 1000 } });
      setTasks(data.tasks);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    const handleTaskUpdate = () => fetchTasks();
    window.addEventListener('taskUpdated', handleTaskUpdate);
    return () => window.removeEventListener('taskUpdated', handleTaskUpdate);
  }, [fetchTasks]);

  const handleTimerExpired = useCallback(async (task) => {
    if (task.status !== 'Overdue') {
      try {
        await api.put(`/tasks/${task._id}`, { status: 'Overdue', isOverdue: true });
        toast.error(`Task "${task.title}" is Overdue!`, { icon: '⏰' });
        fetchTasks();
      } catch (error) {
        console.error('Failed to update overdue status', error);
      }
    }
  }, [fetchTasks]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        toast.success('Task deleted successfully');
        fetchTasks();
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;
  }

  // --- Calculations ---
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const overdue = tasks.filter(t => t.status === 'Overdue' || t.isOverdue).length;

  const pieData = [
    { name: 'Pending', value: pending },
    { name: 'In Progress', value: inProgress },
    { name: 'Completed', value: completed },
    { name: 'Overdue', value: overdue }
  ].filter(d => d.value > 0);

  const priorityData = [
    { name: 'High', count: tasks.filter(t => t.priority === 'High').length },
    { name: 'Medium', count: tasks.filter(t => t.priority === 'Medium').length },
    { name: 'Low', count: tasks.filter(t => t.priority === 'Low').length }
  ];

  // Mocking 7-day activity data based on tasks
  const activityData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    
    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      Created: tasks.filter(t => new Date(t.createdAt).toISOString().split('T')[0] === dateStr).length,
      Completed: tasks.filter(t => t.status === 'Completed' && new Date(t.updatedAt).toISOString().split('T')[0] === dateStr).length,
      Overdue: tasks.filter(t => (t.status === 'Overdue' || t.isOverdue) && new Date(t.dueDate).toISOString().split('T')[0] === dateStr).length,
    };
  });

  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  
  // Dynamic Task Analytics Calculations
  let avgTimeStr = "0 Hrs";
  let longestTaskTitle = "No tasks yet";
  let longestTaskTimeStr = "0 Hrs";
  let productivityStr = "Needs Focus";
  let productivityColor = "text-yellow-400";
  
  if (total > 0) {
    const tasksWithTime = tasks.filter(t => t.estimatedTime > 0);
    if (tasksWithTime.length > 0) {
      const totalEstimated = tasksWithTime.reduce((acc, t) => acc + t.estimatedTime, 0);
      const avgSeconds = totalEstimated / tasksWithTime.length;
      avgTimeStr = (avgSeconds / 3600).toFixed(1) + " Hrs";
      
      const longestTask = [...tasksWithTime].sort((a, b) => b.estimatedTime - a.estimatedTime)[0];
      longestTaskTitle = longestTask.title;
      longestTaskTimeStr = (longestTask.estimatedTime / 3600).toFixed(1) + " Hrs";
    }
    
    if (completionRate >= 80) {
      productivityStr = "Excellent";
      productivityColor = "text-blue-400";
    } else if (completionRate >= 40) {
      productivityStr = "Good";
      productivityColor = "text-green-400";
    } else {
      productivityStr = "Needs Focus";
      productivityColor = "text-red-400";
    }
  }
  
  // Upcoming Tasks (Not completed, sorted by due date or creation)
  const upcomingTasks = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Overdue').slice(0, 4);
  const recentActivity = tasks.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);

  const StatCard = ({ title, value, icon, color, trend }) => (
    <motion.div whileHover={{ y: -5 }} className="glass-card p-6 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-${color}-500/20`}></div>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-3 rounded-xl bg-white/5 text-${color}-400`}>
          {icon}
        </div>
      </div>
      <div className="flex items-center text-xs">
        <TrendingUp size={14} className="text-green-400 mr-1" />
        <span className="text-green-400 font-medium">+{trend}%</span>
        <span className="text-gray-500 ml-2">vs last week</span>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard overview</h1>
          <p className="text-gray-400 mt-1">Welcome back, here is your project status.</p>
        </div>
      </div>

      {/* 5 Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Tasks" value={total} icon={<ListTodo />} color="blue" trend={12} />
        <StatCard title="Pending" value={pending} icon={<Clock />} color="yellow" trend={5} />
        <StatCard title="In Progress" value={inProgress} icon={<Activity />} color="purple" trend={8} />
        <StatCard title="Completed" value={completed} icon={<CheckCircle />} color="green" trend={24} />
        <StatCard title="Overdue" value={overdue} icon={<AlertTriangle />} color="red" trend={2} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-6">Task Activity (Last 7 Days)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="Created" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Completed" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Overdue" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Status Distribution</h3>
          <div className="h-72 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-white">{total}</span>
              <span className="text-sm text-gray-400">Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Priority Bar Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Tasks by Priority</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#334155', opacity: 0.4 }} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'High' ? '#ef4444' : entry.name === 'Medium' ? '#3b82f6' : '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Analytics & Productivity Score */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Task Analytics</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Completion Rate</span>
                <span className="text-white font-medium">{completionRate}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${completionRate}%` }}></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Avg Time</p>
                <p className="text-lg font-semibold text-white">{avgTimeStr}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Productivity</p>
                <p className={`text-lg font-semibold ${productivityColor}`}>{productivityStr}</p>
              </div>
            </div>
            
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center justify-between overflow-hidden gap-2">
              <div className="min-w-0">
                <p className="text-white font-medium text-sm">Longest Task</p>
                <p className="text-xs text-gray-400 mt-1 truncate">{longestTaskTitle}</p>
              </div>
              <span className="text-purple-400 text-sm font-semibold shrink-0">{longestTaskTimeStr}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="glass-card p-6 flex flex-col h-full">
          <h3 className="text-lg font-semibold text-white mb-6">Recent Activity</h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {recentActivity.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent activity.</p>
            ) : (
              recentActivity.map((act, i) => (
                <div key={i} className="flex gap-4 relative">
                  {i !== recentActivity.length - 1 && <div className="absolute top-8 left-2.5 w-0.5 h-full bg-white/10"></div>}
                  <div className={`w-5 h-5 rounded-full flex-shrink-0 mt-0.5 z-10 ${act.status === 'Completed' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                  <div>
                    <p className="text-sm text-white font-medium">Task {act.status === 'Completed' ? 'completed' : 'updated'}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{act.title}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{new Date(act.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Upcoming Tasks Cards */}
      <div>
        <h3 className="text-xl font-bold text-white mb-6 mt-8">Upcoming Tasks</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {upcomingTasks.length === 0 ? (
            <p className="text-gray-500 text-sm col-span-4">No upcoming tasks.</p>
          ) : (
            upcomingTasks.map(task => {
              // Calculate rough progress based on remaining time vs total time
              let progress = 0;
              if (task.estimatedTime > 0 && task.startTime) {
                const start = new Date(task.startTime).getTime();
                const now = Date.now();
                const total = task.estimatedTime * 1000;
                const elapsed = now - start;
                progress = Math.min(100, Math.max(0, (elapsed / total) * 100));
              }

              return (
                <motion.div key={task._id} whileHover={{ y: -5 }} className="glass-card p-5 border-t-4" style={{ borderTopColor: task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#3b82f6' : '#64748b' }}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`text-xs px-2 py-1 rounded-full bg-white/10 font-medium ${task.priority === 'High' ? 'text-red-400' : task.priority === 'Medium' ? 'text-blue-400' : 'text-gray-400'}`}>
                      {task.priority}
                    </span>
                    <div className="flex gap-2">
                      <button onClick={() => {
                        window.dispatchEvent(new CustomEvent('openEditModal', { detail: task }));
                      }} className="text-gray-400 hover:text-white transition-colors"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(task._id)} className="text-red-400/70 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <h4 className="text-white font-medium mb-1 truncate">{task.title}</h4>
                  <p className="text-xs text-gray-400 mb-4">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</p>
                  
                  <div className="mb-4">
                    <CountdownTimer task={task} onExpired={handleTimerExpired} />
                  </div>
                  
                  {task.estimatedTime > 0 && task.status !== 'Completed' && (
                    <div>
                      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
