import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { 
  LayoutDashboard, BookOpen, FileQuestion, Users, 
  Settings as SettingsIcon, LogOut, Menu, X, ClipboardList, KeyRound
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AdminLayout() {
  const { logout, currentUser, siteSettings } = useStore();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/admin', icon: <LayoutDashboard size={20}/>, label: 'Dashboard' },
    { path: '/admin/subjects', icon: <BookOpen size={20}/>, label: 'Mata Pelajaran' },
    { path: '/admin/questions', icon: <FileQuestion size={20}/>, label: 'Bank Soal' },
    { path: '/admin/users', icon: <Users size={20}/>, label: 'Kelola Siswa' },
    { path: '/admin/pins', icon: <KeyRound size={20}/>, label: 'Kelola PIN Sesi' },
    { path: '/admin/scores', icon: <ClipboardList size={20}/>, label: 'Nilai Ujian' },
    { path: '/admin/settings', icon: <SettingsIcon size={20}/>, label: 'Pengaturan' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans border-slate-200">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-blue-900 text-white transition-all duration-300 ease-in-out z-30 flex flex-col flex-shrink-0 absolute lg:relative h-full",
          isSidebarOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full lg:translate-x-0 lg:w-20"
        )}
      >
        <div className="p-6 flex items-center justify-between gap-3 border-b border-blue-800/50 h-20">
          <div className="flex items-center gap-3 min-w-0">
            {siteSettings.logoImage ? (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm shrink-0 bg-white p-1">
                <img src={siteSettings.logoImage} alt="Logo" className="max-w-full max-h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white text-xl shrink-0">
                {isSidebarOpen ? 'C' : <BookOpen size={20} className="text-white"/>}
              </div>
            )}
            {isSidebarOpen && (
              <div className="min-w-0">
                <h1 className="text-white font-bold leading-tight uppercase tracking-wider truncate">CBT System</h1>
                <p className="text-blue-400 text-[10px] truncate">v2.4 Enterprise Edition</p>
              </div>
            )}
          </div>
          {isSidebarOpen && (
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-blue-300 hover:text-white shrink-0">
              <X size={20} />
            </button>
          )}
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-0">
            {isSidebarOpen && (
              <li className="px-6 mb-2">
                <p className="text-blue-400 text-[10px] uppercase font-bold tracking-widest">Main Admin</p>
              </li>
            )}
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/admin'}
                  className={({ isActive }) => cn(
                    "flex items-center px-6 py-3 transition-all",
                    isActive 
                      ? "bg-blue-800/50 text-white border-l-4 border-blue-400" 
                      : "text-blue-200 hover:bg-blue-800/30 border-l-4 border-transparent hover:text-white",
                    !isSidebarOpen && "lg:justify-center px-0 lg:px-0 border-l-0"
                  )}
                  title={item.label}
                >
                  <div className="opacity-70">{item.icon}</div>
                  {isSidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-6 border-t border-blue-800/50">
          <div 
            onClick={handleLogout}
            className={cn(
              "bg-blue-950 p-4 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-blue-900 transition-colors",
              !isSidebarOpen && "justify-center p-2"
            )}
            title="Sistem Logout"
          >
            <div className="w-8 h-8 rounded-full bg-blue-400 text-white flex items-center justify-center text-xs font-bold shrink-0">
              <LogOut size={16} />
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{currentUser?.name || 'Administrator'}</p>
                <p className="text-[10px] text-blue-400 truncate underline">Logout Sistem</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="hidden sm:block">
              <h2 className="text-xl font-bold text-slate-800">Dashboard Administrator</h2>
              <p className="text-sm text-slate-500">Selamat Datang di Portal Ujian Terintegrasi</p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <div className="text-right mr-4 border-r pr-4 border-slate-200 hidden sm:block">
              <p className="text-xs text-slate-400 font-medium uppercase">Server Status</p>
              <p className="text-xs text-green-600 font-bold flex items-center justify-end gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> ONLINE
              </p>
            </div>
            
            <button className="p-2 rounded-full bg-slate-100 text-slate-600">
              <SettingsIcon size={20} />
            </button>
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
