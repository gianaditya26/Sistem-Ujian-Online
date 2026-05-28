import { useState } from 'react';
import { useStore, Role } from '../../store';
import { BookOpen, UserCircle2, GraduationCap, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Login() {
  const { users, login, siteSettings } = useStore();
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Simple mock authentication
    const user = users.find(u => u.username === username && u.role === selectedRole);
    // Evaluate password if user has one set, otherwise accept any non-empty string for legacy mock users
    if (user && password !== '' && (!user.password || user.password === password)) {
       login(user);
    } else {
       setError('Username atau Password salah!');
    }
  };

  const roles: { id: Role; label: string; icon: React.ReactNode }[] = [
    { id: 'student', label: 'Siswa', icon: <UserCircle2 className="w-5 h-5" /> },
    { id: 'teacher', label: 'Pengawas', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'admin', label: 'Admin', icon: <ShieldCheck className="w-5 h-5" /> },
  ];

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${siteSettings.bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="bg-white/95 backdrop-blur-md p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md animate-in fade-in slide-in-from-bottom-5 duration-700 border border-white/20">
        
        <div className="text-center mb-8">
          {siteSettings.logoImage ? (
            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center p-2 bg-white rounded-2xl shadow-lg border border-slate-100">
              <img src={siteSettings.logoImage} alt="Logo" className="max-w-full max-h-full object-contain" />
            </div>
          ) : (
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/30">
              <BookOpen className="text-white w-8 h-8" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{siteSettings.heroTitle}</h1>
          <p className="text-slate-500 text-sm mt-2">{siteSettings.institutionName}</p>
        </div>

        <div className="flex gap-2 mb-8 bg-slate-100 p-1.5 rounded-2xl">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300",
                selectedRole === r.id 
                  ? "bg-white text-blue-700 shadow-sm" 
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              {r.icon}
              <span className="hidden sm:inline">{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 transition-all placeholder:text-slate-400 font-medium"
              placeholder={`Masukkan username ${roles.find(r => r.id === selectedRole)?.label.toLowerCase()}...`}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 transition-all placeholder:text-slate-400 font-medium"
                placeholder="••••••••"
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium text-center animate-pulse">
              {error}
            </div>
          )}

          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] uppercase text-sm tracking-widest"
            >
              Masuk Sistem
            </button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-200 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
           &copy; Sistem ujian online - dikembangkan oleh Gian Aditya
        </div>
      </div>
    </div>
  );
}
