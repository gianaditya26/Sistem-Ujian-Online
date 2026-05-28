import { useState } from 'react';
import { useStore } from '../../store';
import { Printer, Filter, AlertTriangle } from 'lucide-react';

export default function ViewScores() {
  const { subjects, users, examRecords } = useStore();
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.id || '');
  const [filterCheaters, setFilterCheaters] = useState(false);

  const students = users.filter(u => u.role === 'student');
  const subjectRecords = examRecords[selectedSubject] || {};

  let data = students.map(student => {
    const record = subjectRecords[student.id];
    return {
      id: student.id,
      name: student.name,
      score: record?.score ?? '-',
      status: record?.status || 'pending', // pending, ongoing, completed, cheated
      cheats: record?.cheatAttempts || 0,
    };
  });

  if (filterCheaters) {
    data = data.filter(d => d.cheats > 0);
  }

  // Sorting: by score descending if numeric, then by name
  data.sort((a, b) => {
    if (typeof a.score === 'number' && typeof b.score === 'number') {
      return b.score - a.score;
    }
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Rekapitulasi Nilai</h1>
          <p className="text-slate-500 text-sm mt-1">Laporan hasil ujian siswa dan log pelanggaran.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm transition-all shadow-lg active:scale-95"
        >
          <Printer size={16} />
          <span>Cetak Laporan</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="flex items-center gap-3 w-full sm:w-auto">
             <Filter size={18} className="text-slate-400" />
             <select 
               value={selectedSubject} 
               onChange={(e) => setSelectedSubject(e.target.value)}
               className="bg-white border text-sm font-bold text-slate-800 border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500/20 w-full sm:w-64"
             >
               {subjects.map(s => (
                 <option key={s.id} value={s.id}>{s.name}</option>
               ))}
             </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 cursor-pointer w-full sm:w-auto">
            <input 
              type="checkbox" 
              checked={filterCheaters} 
              onChange={() => setFilterCheaters(!filterCheaters)}
              className="rounded text-red-500 focus:ring-red-500 border-slate-300 w-4 h-4 cursor-pointer"
            />
            Hanya Tampilkan Pelanggaran
          </label>
        </div>

        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                <th className="p-4 pl-6">Nama Siswa</th>
                <th className="p-4 text-center">Status Ujian</th>
                <th className="p-4 text-center">Indikasi Kecurangan</th>
                <th className="p-4 text-right pr-6">Skor Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-400">Tidak ada data ditemukan.</td></tr>
              ) : (
                data.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 pl-6 font-bold text-slate-800">
                      {row.name}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-bold border shadow-sm ${
                        row.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                        row.status === 'ongoing' ? 'bg-blue-100 text-blue-700 border-blue-200 animate-pulse' :
                        row.status === 'cheated' ? 'bg-red-100 text-red-700 border-red-200' :
                        'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {row.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {row.cheats > 0 ? (
                        <div className="inline-flex items-center gap-1.5 text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wider" title={`${row.cheats} kali pindah tab/window`}>
                          <AlertTriangle size={14} />
                          {row.cheats}x Pelanggaran
                        </div>
                      ) : (
                        <span className="text-slate-300 text-sm">-</span>
                      )}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      {typeof row.score === 'number' ? (
                        <span className={`font-bold text-xl ${row.score < 60 ? 'text-red-600' : 'text-green-600'}`}>
                          {row.score}
                        </span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
