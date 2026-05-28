import { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, ShieldCheck, Lock, Unlock, RefreshCw, LogOut } from 'lucide-react';
import { db } from '../../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function StudentDashboard() {
  const { currentUser, subjects, examRecords, logout, setVerifiedStatus } = useStore();
  const navigate = useNavigate();

  const [qrToken, setQrToken] = useState('');
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
  
  const isVerified = currentUser?.isVerified;

  useEffect(() => {
    if (currentUser?.id) {
      const unsub = onSnapshot(doc(db, 'verifications', currentUser.id), (docSnap) => {
        if (docSnap.exists() && docSnap.data().isVerified) {
           setVerifiedStatus(true);
        }
      });
      return () => unsub();
    }
  }, [currentUser?.id, setVerifiedStatus]);

  useEffect(() => {
    if (!isVerified) {
      generateQR();
      const initialTime = Date.now();
      
      const timer = setInterval(() => {
        const passedSeconds = Math.floor((Date.now() - initialTime) / 1000);
        const remaining = Math.max(0, 180 - passedSeconds);
        setTimeLeft(remaining);
        
        if (remaining === 0) {
          clearInterval(timer);
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isVerified]);

  const generateQR = () => {
    const payload = {
      studentId: currentUser?.id,
      timestamp: Date.now()
    };
    setQrToken(JSON.stringify(payload));
    setTimeLeft(180);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartExam = (subjectId: string, isLocked: boolean) => {
    if (isLocked) return;
    
    // Check if exam is already completed or cheated
    const record = examRecords[subjectId]?.[currentUser!.id];
    if (record?.status === 'completed') {
      alert("Anda sudah menyelesaikan ujian ini.");
      return;
    }
    if (record?.status === 'cheated') {
      alert("Akses ujian diblokir karena terdeteksi kecurangan.");
      navigate('/student/warning');
      return;
    }

    navigate(`/student/exam/${subjectId}`);
  };

  if (!isVerified) {
    return (
      <div className="min-h-full flex items-center justify-center p-4">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-200 max-w-md w-full text-center flex flex-col items-center animate-in zoom-in-95 duration-500">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
             <ShieldCheck size={32} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Verifikasi Kehadiran</h2>
          <p className="text-slate-500 text-sm mb-8 max-w-xs">
            Minta Guru Pengawas untuk memindai kode QR ini agar Anda bisa mulai ujian.
          </p>

          <div className={`p-4 bg-white border rounded-2xl transition-all duration-300 ${timeLeft === 0 ? 'border-red-200 opacity-50 blur-sm' : 'border-slate-200 shadow-sm'}`}>
             <QRCodeSVG value={qrToken || 'loading'} size={200} />
          </div>

          <div className="mt-8 mb-4 w-full">
            {timeLeft > 0 ? (
               <div className="bg-slate-50 text-slate-800 font-mono font-bold text-xl py-3 rounded-xl border border-slate-200">
                 {formatTime(timeLeft)}
               </div>
            ) : (
               <button 
                 onClick={generateQR}
                 className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
               >
                 <RefreshCw size={20} />
                 Buat Kode Baru
               </button>
            )}
          </div>
          {timeLeft === 0 && (
            <p className="text-sm text-red-500 font-medium animate-pulse">Kode QR telah kadaluarsa!</p>
          )}

          <button onClick={() => {logout(); navigate('/');}} className="mt-6 text-xs font-bold text-slate-400 hover:text-red-500 flex items-center justify-center gap-1 transition-colors uppercase tracking-wider">
            <LogOut size={14}/> Kembali ke Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
       <div className="bg-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl overflow-hidden relative border border-slate-800">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs tracking-wider uppercase font-bold mb-4">
               <ShieldCheck size={16} /> Akses Terverifikasi
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Pilih Mata Pelajaran</h1>
            <p className="text-slate-400 max-w-xl text-sm leading-relaxed mt-2">Pilih mata pelajaran yang sudah dibuka oleh pengawas untuk mulai mengerjakan soal.</p>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {subjects.map(subject => {
            const record = examRecords[subject.id]?.[currentUser!.id];
            const isCompleted = record?.status === 'completed';
            const isCheated = record?.status === 'cheated';

            return (
              <div 
                key={subject.id} 
                onClick={() => handleStartExam(subject.id, subject.isLocked)}
                className={`relative overflow-hidden bg-white p-6 rounded-3xl border transition-all ${
                  isCheated ? 'border-red-500 opacity-70 cursor-not-allowed' :
                  isCompleted ? 'border-green-500 opacity-70 cursor-not-allowed' :
                  subject.isLocked 
                    ? 'border-slate-200 cursor-not-allowed bg-slate-50' 
                    : 'border-slate-200 hover:border-blue-400 cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1'
                }`}
              >
                 <div className="flex justify-between items-start mb-6">
                    <div className={`p-3 rounded-2xl ${subject.isLocked ? 'bg-slate-200 text-slate-400' : 'bg-blue-50 text-blue-600'}`}>
                       <BookOpen size={24} />
                    </div>
                    {subject.isLocked ? (
                       <span className="flex items-center gap-1 text-[10px] tracking-wider font-bold bg-slate-200 text-slate-500 px-3 py-1.5 rounded-lg uppercase"><Lock size={12}/> TERKUNCI</span>
                    ) : (
                       <span className="flex items-center gap-1 text-[10px] tracking-wider font-bold bg-green-100 text-green-700 px-3 py-1.5 rounded-lg uppercase shadow-sm"><Unlock size={12}/> TERBUKA</span>
                    )}
                 </div>
                 
                 <h3 className={`text-xl font-bold mb-2 ${subject.isLocked ? 'text-slate-400' : 'text-slate-800'}`}>{subject.name}</h3>
                 
                 <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-100">
                    <div className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${subject.isLocked ? 'text-slate-400' : 'text-slate-500'}`}>
                      <Clock size={16} /> {subject.durationMinutes} Menit
                    </div>
                 </div>

                 {isCompleted && (
                   <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 border-2 border-green-500 rounded-3xl">
                      <ShieldCheck size={40} className="text-green-500 mb-2" />
                      <p className="font-bold text-green-800">Ujian Selesai</p>
                      <p className="text-sm font-medium">Skor Anda: {record.score}</p>
                   </div>
                 )}
                 {isCheated && (
                   <div className="absolute inset-0 bg-red-50/90 backdrop-blur-sm flex flex-col items-center justify-center z-10 border-2 border-red-500 rounded-3xl">
                      <Lock size={40} className="text-red-500 mb-2 animate-pulse" />
                      <p className="font-bold text-red-800">Akses Diblokir</p>
                      <p className="text-xs font-medium text-red-600 mt-1 max-w-[80%] text-center">Pelanggaran Terdeteksi</p>
                   </div>
                 )}
              </div>
            );
         })}
       </div>
    </div>
  );
}
