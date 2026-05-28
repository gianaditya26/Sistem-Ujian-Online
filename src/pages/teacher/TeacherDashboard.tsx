import { useStore } from '../../store';
import { ShieldCheck, UserCheck, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
  const { users, currentUser } = useStore();
  
  const students = users.filter(u => u.role === 'student');
  const verifiedStudents = students.filter(u => u.isVerified);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl animate-in fade-in slide-in-from-bottom-4">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Selamat Bertugas, {currentUser?.name}!</h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-lg mb-6">
            Pastikan lingkungan ujian tetap kondusif. Pilih menu scan QR untuk memberikan akses ujian kepada siswa.
          </p>
          <Link to="/teacher/scan" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-xl font-bold inline-flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95 uppercase text-sm tracking-wider">
            <ShieldCheck size={18} />
            Mulai Scan QR Siswa
          </Link>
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
