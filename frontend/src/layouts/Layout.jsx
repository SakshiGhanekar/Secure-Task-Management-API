import React, { useContext, useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, LogOut, CheckSquare, PlusCircle, Bot, Settings as SettingsIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import TaskModal from '../components/TaskModal';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleOpenEdit = (e) => {
      setEditTask(e.detail);
      setIsModalOpen(true);
    };
    window.addEventListener('openEditModal', handleOpenEdit);
    
    const checkCollapse = () => {
      const toggles = JSON.parse(localStorage.getItem('app_toggles') || '{}');
      setIsCollapsed(!!toggles.sidebarCollapse);
    };
    checkCollapse();
    window.addEventListener('settingsUpdated', checkCollapse);

    return () => {
      window.removeEventListener('openEditModal', handleOpenEdit);
      window.removeEventListener('settingsUpdated', checkCollapse);
    }
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    // Sync with settings
    const toggles = JSON.parse(localStorage.getItem('app_toggles') || '{}');
    toggles.sidebarCollapse = newState;
    localStorage.setItem('app_toggles', JSON.stringify(toggles));
    window.dispatchEvent(new Event('settingsUpdated'));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`relative ${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 glass border-r border-white/10 hidden lg:flex flex-col z-20`}>
        <div className={`p-6 border-b border-white/10 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="bg-primary p-2 rounded-lg shrink-0">
            <CheckSquare className="text-white" size={24} />
          </div>
          {!isCollapsed && <h1 className="text-xl font-bold text-white tracking-wide truncate">TaskVault</h1>}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto overflow-x-hidden">
          <Link
            to="/"
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-colors ${location.pathname === '/' ? 'bg-primary/20 text-primary' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
            title="Dashboard"
          >
            <LayoutDashboard size={20} className="shrink-0" />
            {!isCollapsed && <span>Dashboard</span>}
          </Link>

          <button
            onClick={() => setIsModalOpen(true)}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors`}
            title="New Task"
          >
            <PlusCircle size={20} className="shrink-0" />
            {!isCollapsed && <span>New Task</span>}
          </button>

          <Link
            to="/assistant"
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-colors ${location.pathname === '/assistant' ? 'bg-primary/20 text-primary' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
            title="AI Assistant"
          >
            <Bot size={20} className="shrink-0" />
            {!isCollapsed && <span>AI Assistant</span>}
          </Link>

          <Link
            to="/settings"
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-colors ${location.pathname === '/settings' ? 'bg-primary/20 text-primary' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
            title="Settings"
          >
            <SettingsIcon size={20} className="shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Link>
        </nav>

        <div className="p-4 border-t border-white/10">
          
          <div className={`flex ${isCollapsed ? 'justify-center' : 'justify-between items-center'} mb-2 hidden lg:flex px-2`}>
            {!isCollapsed && <p className="text-xs text-gray-500 uppercase tracking-wider">Collapse</p>}
            <button 
              onClick={toggleSidebar}
              className="bg-white/5 border border-white/10 rounded-md p-1 text-gray-400 hover:text-white transition-colors hover:bg-white/10"
              title="Toggle Sidebar"
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          <Link to="/profile" className={`mb-4 block hover:bg-white/5 p-2 rounded transition-colors cursor-pointer ${isCollapsed ? 'text-center' : 'px-4'}`} title={user?.name}>
            {!isCollapsed && <p className="text-sm text-gray-400">Logged in as</p>}
            {!isCollapsed ? (
              <p className="font-medium text-white truncate">{user?.name}</p>
            ) : (
              <Users size={20} className="mx-auto text-gray-400" />
            )}
            {!isCollapsed && (
              <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full mt-1 inline-block">
                {user?.role}
              </span>
            )}
          </Link>
          <button
            onClick={handleLogout}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 w-full rounded-lg text-red-400 hover:bg-red-400/10 transition-colors`}
            title="Logout"
          >
            <LogOut size={20} className="shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-background pb-20 lg:pb-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
        <div className="p-4 lg:p-8 relative z-10 h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Global New/Edit Task Modal */}
      {isModalOpen && (
        <TaskModal 
          initialTask={editTask} 
          onClose={() => {
            setIsModalOpen(false);
            setEditTask(null);
          }} 
        />
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/10 flex justify-around items-center p-2 z-40 bg-background/80 backdrop-blur-xl">
        <Link to="/" className={`flex flex-col items-center p-2 rounded-xl transition-colors ${location.pathname === '/' ? 'text-primary' : 'text-gray-400 hover:text-gray-200'}`}>
          <LayoutDashboard size={20} />
          <span className="text-[10px] mt-1 font-medium">Home</span>
        </Link>
        <button onClick={() => setIsModalOpen(true)} className="flex flex-col items-center p-2 rounded-xl text-gray-400 hover:text-primary transition-colors">
          <PlusCircle size={20} />
          <span className="text-[10px] mt-1 font-medium">New</span>
        </button>
        <Link to="/assistant" className={`flex flex-col items-center p-2 rounded-xl transition-colors ${location.pathname === '/assistant' ? 'text-primary' : 'text-gray-400 hover:text-gray-200'}`}>
          <Bot size={20} />
          <span className="text-[10px] mt-1 font-medium">AI</span>
        </Link>
        <Link to="/settings" className={`flex flex-col items-center p-2 rounded-xl transition-colors ${location.pathname === '/settings' ? 'text-primary' : 'text-gray-400 hover:text-gray-200'}`}>
          <SettingsIcon size={20} />
          <span className="text-[10px] mt-1 font-medium">Settings</span>
        </Link>
      </nav>
    </div>
  );
};

export default Layout;
