import { useState } from 'react';
import { useStore, SessionPin } from '../../store';
import { Plus, Trash2, Edit2, KeyRound } from 'lucide-react';

export default function ManagePins() {
  const { sessionPins, addSessionPin, updateSessionPin, deleteSessionPin } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<SessionPin>>({ pin: '', description: '', isActive: true });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateSessionPin(editingId, formData);
    } else {
      addSessionPin({
        id: `pin_${Date.now()}`,
        pin: formData.pin!,
        description: formData.description!,
        isActive: formData.isActive ?? true
      });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ pin: '', description: '', isActive: true });
  };

  const handleEdit = (p: SessionPin) => {
    setEditingId(p.id);
    setFormData({ pin: p.pin, description: p.description, isActive: p.isActive });
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <KeyRound className="text-blue-600" />
            Kelola PIN Sesi
          </h1>
          <p className="text-slate-500 text-sm mt-1">Tambah, edit, atau hapus PIN akses ujian.</p>
        </div>
        <button 
          onClick={() => { setEditingId(null); setFormData({pin: '', description: '', isActive: true}); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-sm uppercase tracking-wider"
        >
          <Plus size={18} />
          Tambah PIN
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] sm:text-xs uppercase tracking-wider">
                <th className="p-3 sm:p-4 pl-4 sm:pl-6 font-bold border-b border-slate-200">PIN</th>
                <th className="p-3 sm:p-4 font-bold border-b border-slate-200 hidden sm:table-cell">Deskripsi</th>
                <th className="p-3 sm:p-4 font-bold border-b border-slate-200">Status</th>
                <th className="p-3 sm:p-4 pr-4 sm:pr-6 font-bold border-b border-slate-200 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sessionPins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 font-medium">
                    Belum ada PIN Sesi yang dibuat.
                  </td>
                </tr>
              ) : (
                sessionPins.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 sm:p-4 pl-4 sm:pl-6">
                      <div className="flex flex-col">
                        <span className="font-mono font-bold text-slate-800">{p.pin}</span>
                        <span className="text-[10px] text-slate-500 sm:hidden mt-0.5">{p.description}</span>
                      </div>
                    </td>
                    <td className="p-3 sm:p-4 font-medium text-slate-600 hidden sm:table-cell">
                      {p.description}
                    </td>
                    <td className="p-3 sm:p-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        p.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4 pr-4 sm:pr-6 text-right w-24">
                      <div className="flex justify-end gap-1 sm:gap-2">
                        <button 
                          onClick={() => handleEdit(p)}
                          className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if(confirm('Yakin ingin menghapus PIN ini?')) deleteSessionPin(p.id)
                          }}
                          className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-white/20">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Edit PIN' : 'Tambah PIN Baru'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kode PIN / Token</label>
                <input 
                  type="text" required
                  value={formData.pin} onChange={e => setFormData({...formData, pin: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none uppercase font-mono tracking-wider font-bold"
                  placeholder="Misal: TOKEN123"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Sesi</label>
                <input 
                  type="text" required
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Misal: Sesi Ujian Matematika XII"
                />
              </div>
              
              <div className="flex items-center gap-2 mt-4">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={formData.isActive}
                  onChange={e => setFormData({...formData, isActive: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Aktif (Dapat digunakan siswa)</label>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-blue-500/20"
                >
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
