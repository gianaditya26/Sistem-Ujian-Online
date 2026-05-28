import { useState } from 'react';
import { useStore, User } from '../../store';
import { Plus, Trash2, Edit2, ShieldCheck, User as UserIcon, Eye, EyeOff } from 'lucide-react';

export default function ManageUsers() {
  const { users, addUser, updateUser, deleteUser } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({ username: '', name: '', role: 'student', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const students = users.filter(u => u.role === 'student');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateUser(editingId, formData);
    } else {
      addUser({
        id: `u_${Date.now()}`,
        username: formData.username!,
        password: formData.password || 'password123',
        name: formData.name!,
        role: formData.role as any,
        isVerified: false
      });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ username: '', name: '', role: 'student', password: '' });
    setShowPassword(false);
  };

  const handleEdit = (u: User) => {
    setEditingId(u.id);
    setFormData({ username: u.username, name: u.name, role: u.role, password: u.password || '' });
    setIsModalOpen(true);
    setShowPassword(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Kelola Pengguna</h1>
          <p className="text-slate-500 text-sm mt-1">Tambah, edit, atau hapus data siswa dan pengawas.</p>
        </div>
        <button 
          onClick={() => { setEditingId(null); setFormData({username:'', name:'', role:'student', password: ''}); setIsModalOpen(true); setShowPassword(false); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-sm uppercase tracking-wider"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Tambah User</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="p-3 sm:p-4 pl-4 sm:pl-6">Nama Lengkap</th>
                <th className="p-3 sm:p-4 hidden sm:table-cell">Username</th>
                <th className="p-3 sm:p-4">Peran</th>
                <th className="p-3 sm:p-4 text-right pr-4 sm:pr-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-3 sm:p-4 pl-4 sm:pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 hidden sm:flex items-center justify-center text-slate-800 font-bold text-xs border border-slate-200 shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-sm">{user.name}</span>
                        <span className="text-[10px] text-slate-400 sm:hidden lowercase">{user.username}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 sm:p-4 hidden sm:table-cell">
                    <code className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold uppercase tracking-wider border border-slate-200">
                      {user.username}
                    </code>
                  </td>
                  <td className="p-3 sm:p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
                      user.role === 'teacher' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                      'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {user.role === 'admin' && <ShieldCheck size={12} className="hidden sm:block" />}
                      {user.role === 'student' && <UserIcon size={12} className="hidden sm:block" />}
                      {user.role}
                    </span>
                  </td>
                  <td className="p-3 sm:p-4 pr-4 sm:pr-6 text-right w-24">
                     <div className="flex justify-end gap-1 sm:gap-2">
                        <button onClick={() => handleEdit(user)} className="p-1.5 sm:p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg bg-slate-50 border border-slate-200 shadow-sm transition-colors">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => deleteUser(user.id)} className="p-1.5 sm:p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg bg-slate-50 border border-slate-200 shadow-sm transition-colors" disabled={user.role === 'admin'}>
                          <Trash2 size={14} />
                        </button>
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" required
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username Login</label>
                <input 
                  type="text" required
                  value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'} required
                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    placeholder="Masukkan password"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Peran Akses</label>
                <select 
                  value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as any})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="student">Siswa</option>
                  <option value="teacher">Pengawas / Guru</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-sm">
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
