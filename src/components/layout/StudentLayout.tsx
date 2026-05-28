import { Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { LogOut, BookOpen } from 'lucide-react';
import { useEffect } from 'react';

export default function StudentLayout() {
  const { logout, currentUser, siteSettings } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 border-slate-200 text-slate-900">
      <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 z-10 shrink-0 sticky top-0">
        <div className="flex items-center gap-4">
          {siteSettings.logoImage ? (
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 bg-white p-1">
              <img src={siteSettings.logoImage} alt="Logo" className="max-w-full max-h-full object-contain" />
            </div>
          ) : (
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-sm shadow-blue-500/20">
               <BookOpen size={24} />
            </div>
          )}
          <div>
            <h1 className="font-bold text-slate-800 text-lg uppercase tracking-wider">CBT Portal</h1>
            <p className="text-xs text-slate-500 font-medium">{siteSettings.institutionName}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right border-r border-slate-200 pr-4 hidden sm:block">
             <p className="text-sm font-bold text-slate-800">{currentUser?.name}</p>
             <p className="text-[10px] font-mono text-slate-500 uppercase">Siswa / {currentUser?.username}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
            title="Keluar"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto relative">
        <Outlet />
      </main>
    </div>
  );
}
