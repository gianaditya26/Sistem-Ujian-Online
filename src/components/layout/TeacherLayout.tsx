import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { LayoutDashboard, QrCode, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState } from 'react';

export default function TeacherLayout() {
  const { logout, currentUser, siteSettings } = useStore();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/teacher', icon: <LayoutDashboard size={20}/>, label: 'Dashboard' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans border-slate-200">
      <aside 
        className={cn(
          "bg-blue-900 text-white transition-all duration-300 ease-in-out z-30 flex flex-col flex-shrink-0 absolute sm:relative h-full",
          isSidebarOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full sm:translate-x-0 sm:w-20"
        )}
      >
        <div className="p-6 flex items-center justify-between gap-3 border-b border-blue-800/50 h-20">
          <div className="flex items-center gap-3 min-w-0">
            {siteSettings.logoImage ? (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm shrink-0 bg-white p-1">
                <img src={siteSettings.logoImage} alt="Logo" className="max-w-full max-h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white text-xl shrink-0">
                 {isSidebarOpen ? 'P' : <QrCode size={20} className="text-white"/>}
              </div>
            )}
            {isSidebarOpen && (
              <div className="min-w-0">
                <h1 className="text-white font-bold leading-tight uppercase tracking-wider truncate">Pengawas</h1>
                <p className="text-blue-400 text-[10px] truncate">Portal Ujian</p>
              </div>
            )}
          </div>
          {isSidebarOpen && (
            <button onClick={() => setSidebarOpen(false)} className="sm:hidden text-blue-300 hover:text-white shrink-0">
              <span className="text-xl">✕</span>
            </button>
          )}
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-0">
            {isSidebarOpen && (
              <li className="px-6 mb-2">
                <p className="text-blue-400 text-[10px] uppercase font-bold tracking-widest">Main Menu</p>
              </li>
            )}
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/teacher'}
                  className={({ isActive }) => cn(
                    "flex items-center px-6 py-3 transition-all",
                    isActive 
                      ? "bg-blue-800/50 text-white border-l-4 border-orange-400" 
                      : "text-blue-200 hover:bg-blue-800/30 border-l-4 border-transparent hover:text-white",
                    !isSidebarOpen && "sm:justify-center px-0 sm:px-0 border-l-0"
                  )}
                  onClick={() => window.innerWidth < 640 && setSidebarOpen(false)}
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
          >
            <div className="w-8 h-8 rounded-full bg-orange-400 text-white flex items-center justify-center text-xs font-bold shrink-0">
              <LogOut size={16} />
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{currentUser?.name}</p>
                <p className="text-[10px] text-blue-400 truncate underline">Logout Sistem</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden sm:ml-0">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 z-10 shrink-0">
           <div className="flex items-center gap-4">
             <button 
               onClick={() => setSidebarOpen(!isSidebarOpen)} 
               className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
             >
               <span className="text-xl">☰</span>
             </button>
             <div className="hidden sm:block">
               <h2 className="text-xl font-bold text-slate-800">Sistem Pengawas</h2>
               <p className="text-sm text-slate-500">Monitoring Ujian Ruangan</p>
             </div>
           </div>
           <div className="flex gap-4 items-center">
             <div className="text-right mr-4 border-r pr-4 border-slate-200 hidden sm:block">
               <p className="text-xs text-slate-400 font-medium uppercase">Peran</p>
               <p className="text-xs text-orange-600 font-bold uppercase truncate max-w-[120px]">PENGAWAS</p>
             </div>
             
             <button className="p-2 rounded-full border border-slate-200 bg-slate-50 text-slate-600 flex items-center justify-center font-bold w-10 h-10">
               {currentUser?.name.charAt(0)}
             </button>
           </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
