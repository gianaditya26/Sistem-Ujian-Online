import { useStore } from '../../store';
import { ShieldCheck, UserCheck, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
  const { users, currentUser, sessionPins } = useStore();
  
  const students = users.filter(u => u.role === 'student');
  const verifiedStudents = students.filter(u => u.isVerified);
  const activePins = sessionPins.filter(p => p.isActive);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl animate-in fade-in slide-in-from-bottom-4">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Selamat Bertugas, {currentUser?.name}!</h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-lg mb-6">
            Berikut adalah PIN sesi aktif yang dapat Anda bagikan kepada siswa agar mereka bisa masuk ke sistem ujian.
          </p>
          
          <div className="flex gap-4 flex-wrap">
            {activePins.length > 0 ? (
              activePins.map(pin => (
                <div key={pin.id} className="bg-slate-800/80 border border-slate-700 px-6 py-4 rounded-2xl flex flex-col items-center shadow-inner">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{pin.description}</span>
                  <span className="text-2xl font-mono tracking-widest font-bold text-blue-400">{pin.pin}</span>
                </div>
              ))
            ) : (
              <div className="bg-slate-800/80 border border-slate-700 px-6 py-4 rounded-2xl">
                <span className="text-sm font-medium text-slate-400">Belum ada PIN sesi yang aktif.</span>
              </div>
            )}
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 text-white/5">
          <ShieldCheck size={250} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
           <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-800 border border-slate-200">
             <UserCheck size={30} />
           </div>
           <div>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Siswa Terverifikasi</p>
             <h2 className="text-3xl font-bold text-slate-800">{verifiedStudents.length} <span className="text-base font-medium text-slate-400">/ {students.length}</span></h2>
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
           <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 border border-green-100">
             <Activity size={30} />
           </div>
           <div>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Status Sistem</p>
             <h2 className="text-2xl font-bold text-slate-800">Online & Aman</h2>
           </div>
        </div>
      </div>
    </div>
  );
}
