import { useState } from 'react';
import { useStore } from '../../store';
import { Save, Image as ImageIcon, Type, Building2 } from 'lucide-react';

export default function Settings() {
  const { siteSettings, updateSiteSettings } = useStore();
  const [formData, setFormData] = useState(siteSettings);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'bgImage' | 'logoImage') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Pengaturan Tampilan</h1>
        <p className="text-slate-500 text-sm mt-1">Sesuaikan identitas sekolah dan tampilan halaman depan sistem CBT.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 space-y-6">
          
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <Type size={16} className="text-blue-500" />
                Judul Utama Aplikasi
              </label>
              <input 
                type="text" required
                value={formData.heroTitle} 
                onChange={e => setFormData({...formData, heroTitle: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <Building2 size={16} className="text-blue-500" />
                Nama Instansi / Sekolah
              </label>
              <input 
                type="text" required
                value={formData.institutionName} 
                onChange={e => setFormData({...formData, institutionName: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-slate-900 font-bold"
              />
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <ImageIcon size={16} className="text-blue-500" />
                Logo Aplikasi
              </label>
              <input 
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'logoImage')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none font-mono text-sm text-slate-600 mb-3"
              />
              {formData.logoImage && (
                <div className="rounded-xl overflow-hidden h-32 w-32 border border-slate-200 relative group shadow-inner bg-white flex items-center justify-center p-2">
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-medium text-xs bg-black/50 px-2 py-1 rounded-full backdrop-blur-md">Pratinjau</span>
                  </div>
                  <img src={formData.logoImage} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                </div>
              )}
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <ImageIcon size={16} className="text-blue-500" />
                Gambar Latar Belakang (Login)
              </label>
              <input 
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'bgImage')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none font-mono text-sm text-slate-600 mb-3"
              />
              {formData.bgImage && (
                <div className="rounded-xl overflow-hidden h-40 border border-slate-200 relative group shadow-inner">
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-medium text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">Pratinjau Gambar</span>
                  </div>
                  <img src={formData.bgImage} alt="Background Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border-t border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
           {saveSuccess ? (
             <span className="text-green-700 font-bold uppercase tracking-wider text-xs flex items-center gap-2 bg-green-100 border border-green-200 px-4 py-2 rounded-lg">
                ✅ Berhasil Disimpan
             </span>
           ) : (
             <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Pastikan menggunakan gambar resolusi tinggi.</span>
           )}
           <button 
             type="submit"
             className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] uppercase text-sm tracking-wider"
           >
             <Save size={18} />
             Simpan
           </button>
        </div>
      </form>
    </div>
  );
}
