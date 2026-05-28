import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { Clock, Send, AlertTriangle } from 'lucide-react';
import { db } from '../../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function ExamRoom() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { 
    currentUser, subjects, questions, 
    examRecords, initializeExamRecord, updateExamRecord, recordCheatAttempt 
  } = useStore();

  const subject = subjects.find(s => s.id === subjectId);
  const subjectQuestions = questions.filter(q => q.subjectId === subjectId);
  
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isSubmitEnabled, setIsSubmitEnabled] = useState(false);

  // Initialize Exam
  useEffect(() => {
    if (!subject || !currentUser) {
      navigate('/student');
      return;
    }

    const record = examRecords[subject.id]?.[currentUser.id];
    
    if (record?.status === 'cheated') {
      navigate('/student/warning');
      return;
    }
    if (record?.status === 'completed') {
      navigate('/student');
      return;
    }

    if (subject.isLocked) {
      alert("Mapel ini telah dikunci.");
      navigate('/student');
      return;
    }

    if (!record || record.status === 'pending') {
      initializeExamRecord(subject.id, currentUser.id);
      updateExamRecord(subject.id, currentUser.id, { 
        status: 'ongoing', 
        startTime: Date.now() 
      });
      setTimeLeft(subject.durationMinutes * 60);
    } else {
      // Resume logic if needed, but for simplicity we reset timer conceptually or calculate diff
      const start = record.startTime || Date.now();
      const elapsedSecs = Math.floor((Date.now() - start) / 1000);
      const remaining = Math.max(0, (subject.durationMinutes * 60) - elapsedSecs);
      setTimeLeft(remaining);
      setTimeElapsed(elapsedSecs);
      if (record.answers) setAnswers(record.answers);
    }
  }, [subject, currentUser]);

  // Timer logic
  useEffect(() => {
    if (!subject) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          autoSubmit();
          return 0;
        }
        return prev - 1;
      });
      
      setTimeElapsed(prev => {
        const newElapsed = prev + 1;
        if (newElapsed >= subject.minSubmitMinutes * 60) {
          setIsSubmitEnabled(true);
        }
        return newElapsed;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [subject]);

  // Anti-Cheat Engine
  const handleCheat = useCallback(async () => {
    if (!subjectId || !currentUser?.id) return;
    recordCheatAttempt(subjectId, currentUser.id);
    
    try {
      await setDoc(doc(db, `examRecords_${subjectId}`, currentUser.id), {
        status: 'cheated',
        cheatAttempts: (examRecords[subjectId]?.[currentUser.id]?.cheatAttempts || 0) + 1,
        timestamp: serverTimestamp()
      }, { merge: true });
    } catch(e) { console.error(e) }

    navigate('/student/warning');
  }, [subjectId, currentUser, recordCheatAttempt, navigate, examRecords]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleCheat();
      }
    };
    const handleBlur = () => {
      handleCheat();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [handleCheat]);

  // Sync answers
  useEffect(() => {
    if (subjectId && currentUser) {
      updateExamRecord(subjectId, currentUser.id, { answers });
    }
  }, [answers, subjectId, currentUser, updateExamRecord]);

  const calculateScore = () => {
    if (subjectQuestions.length === 0) return 0;
    let correct = 0;
    subjectQuestions.forEach(q => {
      if (answers[q.id]?.toUpperCase() === q.answerKey.toUpperCase()) {
        correct++;
      }
    });
    return Math.round((correct / subjectQuestions.length) * 100);
  };

  const saveToFirebase = async (score: number) => {
    if (!subjectId || !currentUser) return;
    try {
      await setDoc(doc(db, `examRecords_${subjectId}`, currentUser.id), {
        status: 'completed',
        score,
        answers,
        studentName: currentUser.name,
        timestamp: serverTimestamp()
      }, { merge: true });
    } catch(err) {
      console.error(err);
    }
  };

  const autoSubmit = async () => {
    const score = calculateScore();
    if (subjectId && currentUser) {
      updateExamRecord(subjectId, currentUser.id, { status: 'completed', score });
      await saveToFirebase(score);
    }
    alert("Waktu habis! Jawaban Anda telah dikirim otomatis.");
    navigate('/student');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isSubmitEnabled) {
      alert(`Anda belum boleh mengirim jawaban. Tunggu hingga ${(subject!.minSubmitMinutes * 60 - timeElapsed) / 60} menit lagi.`);
      return;
    }
    if (window.confirm("Apakah Anda yakin ingin mengirim semua jawaban sekarang?")) {
      const score = calculateScore();
      if (subjectId && currentUser) {
        updateExamRecord(subjectId, currentUser.id, { status: 'completed', score });
        await saveToFirebase(score);
      }
      navigate('/student');
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!subject) return <div>Memuat ujian...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 border-slate-200">
      {/* Sticky Header with Timer */}
      <div className="sticky top-0 bg-white border-b border-slate-200 z-50 px-4 sm:px-8 h-20 shadow-sm flex items-center justify-between">
         <div>
           <h1 className="font-bold text-slate-800 text-lg uppercase tracking-wider leading-tight">{subject.name}</h1>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Ujian Sedang Berlangsung - Jangan Pindah Halaman</p>
         </div>
         <div className="flex items-center gap-4">
           {isSubmitEnabled ? (
             <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-bold text-green-700 bg-green-100 px-3 py-1.5 rounded-lg tracking-wider">
               Status: Boleh Dikirim
             </span>
           ) : (
             <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-bold text-orange-700 bg-orange-100 px-3 py-1.5 rounded-lg tracking-wider">
               Belum Boleh Kirim
             </span>
           )}
           <div className={`flex items-center gap-2 font-mono font-bold text-xl px-4 py-2 rounded-xl transition-colors ${
             timeLeft < 300 ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse' : 'bg-slate-100 text-slate-800 border border-slate-200'
           }`}>
             <Clock size={20} />
             {formatTime(timeLeft)}
           </div>
         </div>
      </div>

      <div className="max-w-4xl mx-auto w-full p-4 sm:p-8 space-y-6 pb-32">
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
           <AlertTriangle size={20} className="text-yellow-600 shrink-0 mt-0.5" />
           <p className="text-xs font-bold text-yellow-800 uppercase tracking-wide leading-relaxed">Sistem Anti-Kecurangan Aktif: Membuka tab baru, meminimalkan layar, atau membuka aplikasi lain akan langsung menyebabkan Anda gagal ujian.</p>
        </div>

        {subjectQuestions.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 text-sm">
             Belum ada soal ujian. Silakan kembali nanti.
          </div>
        ) : (
          <div className="space-y-6">
            {subjectQuestions.map((q, index) => (
              <div key={q.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                   <div className="bg-slate-100 text-slate-800 border border-slate-200 w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0">
                     {index + 1}
                   </div>
                   <div className="flex-1">
                     <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed mb-6 whitespace-pre-wrap">
                       {q.text}
                     </p>
                     <div>
                       <input 
                         type="text" 
                         value={answers[q.id] || ''}
                         onChange={(e) => setAnswers(prev => ({...prev, [q.id]: e.target.value}))}
                         placeholder="Ketik jawaban Anda..."
                         className="w-full sm:w-1/2 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all font-medium text-slate-900"
                       />
                     </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-slate-200 z-40 hidden sm:flex justify-center transition-all h-24 items-center shadow-[0_-4px_6px_-1px_rgb(0,0,0,0.05)]">
         <button 
           onClick={() => handleSubmit()}
           disabled={!isSubmitEnabled}
           className={`flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold transition-all w-full max-w-sm active:scale-[0.98] uppercase text-sm tracking-widest ${
             isSubmitEnabled 
               ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20' 
               : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
           }`}
         >
           <Send size={18} />
           {isSubmitEnabled ? 'Kirim Semua Jawaban' : `Tunggu ${(subject.minSubmitMinutes*60 - timeElapsed > 0) ? Math.ceil((subject.minSubmitMinutes*60 - timeElapsed)/60) : 0} menit lagi`}
         </button>
      </div>
      
      {/* Mobile submit fab */}
      <div className="fixed bottom-6 right-6 sm:hidden z-40">
        <button 
           onClick={() => handleSubmit()}
           disabled={!isSubmitEnabled}
           className={`flex items-center justify-center w-16 h-16 rounded-full font-bold shadow-xl transition-all ${
             isSubmitEnabled 
               ? 'bg-blue-600 text-white active:scale-95' 
               : 'bg-gray-300 text-gray-500 opacity-70'
           }`}
         >
           <Send size={24} />
         </button>
      </div>

    </div>
  );
}
