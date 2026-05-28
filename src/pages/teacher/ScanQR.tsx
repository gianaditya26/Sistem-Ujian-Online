import { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useStore } from '../../store';
import { CheckCircle2, XCircle, Camera, AlertCircle } from 'lucide-react';
import { db } from '../../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function ScanQR() {
  const { users, updateUser } = useStore();
  const [scanResult, setScanResult] = useState<{status: 'success' | 'error', message: string} | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    if (isScanning && !scanResult) {
      scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        (decodedText) => {
          scanner?.clear();
          setIsScanning(false);
          verifyQR(decodedText);
        },
        () => {
          // ignore parsing errors
        }
      );
    }

    return () => {
      scanner?.clear().catch(() => {});
    };
  }, [isScanning, scanResult]);

  const verifyQR = async (data: string) => {
    try {
      const parsed = JSON.parse(data);
      const { studentId, timestamp } = parsed;
      const now = Date.now();
      const diffMinutes = (now - timestamp) / 1000 / 60;

      const student = users.find(u => u.id === studentId && u.role === 'student');

      if (!student) {
        setScanResult({ status: 'error', message: 'GAGAL! Siswa tidak ditemukan dalam sistem.' });
        return;
      }

      if (diffMinutes > 3) {
        setScanResult({ status: 'error', message: 'GAGAL! Kode QR sudah kadaluarsa (Lebih dari 3 menit).' });
        return;
      }

      // Update local state (for consistency)
      updateUser(student.id, { isVerified: true });
      
      // Update Firebase
      try {
        await setDoc(doc(db, 'verifications', student.id), {
          isVerified: true,
          timestamp: serverTimestamp()
        });
      } catch (err) {
        console.error("Firebase write error: ", err);
      }

      setScanResult({ status: 'success', message: `BERHASIL VERIFIKASI! Akses ujian dibuka untuk ${student.name}.` });

    } catch (e) {
      setScanResult({ status: 'error', message: 'GAGAL! Format Kode QR tidak dikenali.' });
    }
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col items-center">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2 tracking-tight">Pindai QR Siswa</h1>
        <p className="text-slate-500 text-sm">Arahkan kamera ke layar siswa untuk memberikan akses ujian.</p>
      </div>

      {!isScanning && !scanResult && (
         <div className="bg-white border border-slate-200 p-8 rounded-3xl text-center w-full shadow-sm max-w-sm flex flex-col items-center justify-center min-h-[300px]">
           <Camera size={64} className="text-blue-500 mb-4" />
           <p className="text-lg font-bold text-slate-800 mb-4">Mulai Verifikasi Siswa</p>
           <button 
             onClick={() => setIsScanning(true)}
             className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 w-full transition-all active:scale-95 uppercase text-sm tracking-wider"
           >
             Nyalakan Kamera
           </button>
           <p className="text-[10px] text-slate-400 mt-6 flex items-center gap-1 justify-center uppercase tracking-widest">
             <AlertCircle size={12} /> Izinkan akses kamera saat diminta
           </p>
         </div>
      )}

      {isScanning && !scanResult && (
        <div className="w-full bg-white p-4 rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative">
          <button 
            onClick={() => setIsScanning(false)}
            className="absolute top-2 right-2 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold z-10 transition-colors uppercase tracking-wider"
          >
            Batal
          </button>
          <div id="qr-reader" className="w-full h-full rounded-2xl overflow-hidden [&_video]:rounded-2xl" />
        </div>
      )}

      {scanResult && (
        <div className={`p-8 rounded-3xl text-center w-full max-w-sm shadow-sm border flex flex-col items-center justify-center animate-in zoom-in-90 duration-300 ${
          scanResult.status === 'success' ? 'bg-white border-green-200' : 'bg-white border-red-200'
        }`}>
          {scanResult.status === 'success' ? (
            <CheckCircle2 size={80} className="text-green-500 mb-4 animate-bounce" />
          ) : (
            <XCircle size={80} className="text-red-500 mb-4 animate-pulse" />
          )}
          <h3 className={`text-xl font-bold mb-2 ${scanResult.status === 'success' ? 'text-slate-800' : 'text-slate-800'}`}>
            {scanResult.status === 'success' ? 'Sukses!' : 'Peringatan!'}
          </h3>
          <p className={`mb-8 text-sm ${scanResult.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {scanResult.message}
          </p>
          <button 
            onClick={() => { setScanResult(null); setIsScanning(true); }}
            className={`w-full py-3.5 rounded-xl font-bold shadow-lg transition-colors active:scale-95 uppercase text-sm tracking-wider ${
              scanResult.status === 'success' 
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-500/20' 
                : 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20'
            }`}
          >
            Scan Siswa Lain
          </button>
        </div>
      )}
    </div>
  );
}
