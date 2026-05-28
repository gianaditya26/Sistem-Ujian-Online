import { Link } from 'react-router-dom';
import { AlertOctagon, Home } from 'lucide-react';

export default function CheatWarning() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full text-center border-t-8 border-red-600 animate-in zoom-in-95 duration-500">
        <div className="relative inline-block mb-8">
           <AlertOctagon size={100} className="text-red-500 mx-auto" />
           <div className="absolute inset-0 border-4 border-red-500 rounded-full animate-ping opacity-20"></div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-2 tracking-tight uppercase">Peringatan</h1>
        <h2 className="text-sm font-bold text-red-600 mb-6 uppercase tracking-wider">Aksi Mencurigakan Terdeteksi</h2>
        
        <p className="text-slate-500 mb-8 leading-relaxed text-sm">
          Sistem mendeteksi Anda telah memindahkan fokus layar (berpindah tab, meminimalkan browser, atau membuka aplikasi lain). Ujian Anda telah <strong className="text-slate-800">dihentikan paksa</strong> dan kejadian ini telah <strong className="text-slate-800">direkam oleh sistem pengawas</strong>.
        </p>

        <Link 
          to="/student"
          className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-black/10 w-full active:scale-95 text-sm uppercase tracking-wider"
        >
          <Home size={20} />
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
