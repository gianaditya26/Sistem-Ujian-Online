import { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { Save, Trash2, ShieldCheck, Laptop, Globe } from 'lucide-react';

export default function ManageQuestions() {
  const { subjects, questions, addQuestion, deleteQuestion } = useStore();
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.id || '');
  const [questionText, setQuestionText] = useState('');
  const [answerKey, setAnswerKey] = useState('');
  
  const [deviceInfo, setDeviceInfo] = useState({ ip: 'Mendeteksi...', device: 'Mendeteksi...' });

  useEffect(() => {
    // Mock device detection
    const userAgent = window.navigator.userAgent;
    let device = "Komputer Desktop";
    if (/Mobi|Android/i.test(userAgent)) {
      device = "Perangkat Mobile";
    }
    
    // Simulate IP fetch
    setTimeout(() => {
      setDeviceInfo({
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        device: `${device} (${window.navigator.platform})`
      });
    }, 1000);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) return alert("Pilih mata pelajaran dulu!");
    
    addQuestion({
      id: `q_${Date.now()}`,
      subjectId: selectedSubject,
      text: questionText,
      answerKey: answerKey,
      ipAddress: deviceInfo.ip,
      device: deviceInfo.device
    });

    setQuestionText('');
    setAnswerKey('');
  };

  const subjectQuestions = questions.filter(q => q.subjectId === selectedSubject);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Manajemen Soal Ujian</h1>
          <p className="text-slate-500 text-sm mt-1">Input soal baru dengan sistem pelacakan keamanan ganda.</p>
        </div>
        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded font-mono uppercase">IP: {deviceInfo.ip} (Tracked)</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Column */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col gap-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2 pb-5 border-b border-slate-100">
              <span className="w-1 h-5 bg-blue-600 rounded-full"></span>
              Input Soal Ujian
            </h3>
            <div className="flex-1 flex flex-col">
              <label className="text-xs font-bold text-slate-500 mb-2 uppercase">Pilih Mata Pelajaran</label>
              <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                required
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex-1 flex flex-col">
              <label className="text-xs font-bold text-slate-500 mb-2 uppercase">Deskripsi Soal</label>
              <textarea 
                value={questionText} 
                onChange={(e) => setQuestionText(e.target.value)}
                rows={8}
                placeholder="Ketikkan soal ujian di sini..."
                className="flex-1 w-full p-4 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                required
              />
            </div>

            <div className="h-24">
              <label className="text-xs font-bold text-slate-500 mb-2 uppercase">Kunci Jawaban</label>
              <input 
                type="text" 
                value={answerKey} 
                onChange={(e) => setAnswerKey(e.target.value.toUpperCase())}
                placeholder="Misal: A / B / C / D / E atau jawaban pendek"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold uppercase text-slate-900"
                required
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] uppercase text-sm flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Simpan Soal Ke Database
              </button>
            </div>
          </form>
        </div>

        {/* List Column */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full max-h-[800px]">
          <h3 className="font-bold text-slate-800 mb-4 pb-4 border-b border-slate-100 flex items-center gap-2">
             <span className="w-1 h-5 bg-blue-600 rounded-full"></span>
             Daftar Soal ({subjectQuestions.length})
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {subjectQuestions.length === 0 ? (
              <div className="text-center text-slate-400 py-10 bg-slate-50 rounded-xl border border-slate-200">
                Belum ada soal untuk mapel ini.
              </div>
            ) : (
              subjectQuestions.map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors group">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <span className="bg-white text-slate-800 text-xs font-bold px-2 py-1 rounded-md shrink-0 border border-slate-200">
                      No. {idx + 1}
                    </span>
                    <button 
                      onClick={() => deleteQuestion(q.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 line-clamp-3 mb-3">{q.text}</p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-200/60">
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-1 rounded font-mono font-bold uppercase">
                      Kunci: {q.answerKey}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1" title={`Dibuat dari IP: ${q.ipAddress}`}>
                      <Globe size={10} /> {q.ipAddress}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
