import { useState } from 'react';
import { useStore, Subject } from '../../store';
import { Lock, Unlock, Plus, Trash2, Edit2, Clock } from 'lucide-react';

export default function ManageSubjects() {
  const { subjects, addSubject, updateSubject, deleteSubject } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', durationMinutes: 60, minSubmitMinutes: 10 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateSubject(editingId, formData);
    } else {
      addSubject({
        id: `s_${Date.now()}`,
        name: formData.name,
        isLocked: true,
        durationMinutes: formData.durationMinutes,
        minSubmitMinutes: formData.minSubmitMinutes
      });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', durationMinutes: 60, minSubmitMinutes: 10 });
  };

  const handleEdit = (s: Subject) => {
    setEditingId(s.id);
    setFormData({ name: s.name, durationMinutes: s.durationMinutes, minSubmitMinutes: s.minSubmitMinutes });
    setIsModalOpen(true);
  };

  const toggleLock = (id: string, currentStatus: boolean) => {
    updateSubject(id, { isLocked: !currentStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 lg:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Status Akses Mata Pelajaran</h1>
          <p className="text-slate-500 text-sm mt-1">Kelola daftar pelajaran dan status akses ujian.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 hover:scale-105"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Tambah Mapel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {subjects.map(s => (
          <div key={s.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col group">
            <div className={`h-2 w-full ${s.isLocked ? 'bg-slate-300' : 'bg-green-500'}`} />
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-slate-800 line-clamp-2">{s.name}</h3>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 uppercase ${s.isLocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {s.isLocked ? <Lock size={12}/> : <Unlock size={12}/>}
                  {s.isLocked ? 'TERKUNCI' : 'TERBUKA'}
                </span>
              </div>
              
              <div className="space-y-2 mt-auto mb-6">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={16} className="text-slate-400" />
                  <span>Durasi: <strong className="text-slate-700">{s.durationMinutes} menit</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px]">!</div>
                  <span>Boleh kirim setelah: <strong className="text-slate-700">{s.minSubmitMinutes} menit</strong></span>
                </div>
              </div>

              <div className="flex gap-2 border-t border-slate-100 pt-4 mt-auto">
                <button 
                  onClick={() => toggleLock(s.id, s.isLocked)}
                  className={`flex-1 py-2 rounded-lg font-bold text-sm transition-colors border uppercase ${
                    s.isLocked 
                      ? 'border-green-200 text-green-700 hover:bg-green-50 bg-white' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 bg-white'
                  }`}
                >
                  {s.isLocked ? 'Buka Akses' : 'Kunci Akses'}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(s)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => deleteSubject(s.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Mata Pelajaran</label>
                <input 
                  type="text" required
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Misal: Matematika Dasar"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durasi (Menit)</label>
                  <input 
                    type="number" required min="1"
                    value={formData.durationMinutes} onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min. Waktu Kirim</label>
                  <input 
                    type="number" required min="1"
                    value={formData.minSubmitMinutes} onChange={e => setFormData({...formData, minSubmitMinutes: parseInt(e.target.value)})}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-sm shadow-blue-500/20">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
