import { useStore } from '../../store';
import { Users, BookOpen, Clock, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { users, subjects, examRecords } = useStore();

  const studentsCount = users.filter(u => u.role === 'student').length;
  const activeSubjectsCount = subjects.filter(s => !s.isLocked).length;

  // Mock data for chart - in a real app this would aggregate real data
  const chartData = subjects.map(s => {
    const records = Object.values(examRecords[s.id] || {});
    return {
      name: s.name.substring(0, 10) + '...',
      peserta: records.length,
      selesai: records.filter(r => r.status === 'completed').length
    };
  });

  const StatCard = ({ icon, title, value, colorClass }: any) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colorClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Users className="w-8 h-8 text-blue-600" />} 
          title="Total Siswa" 
          value={studentsCount} 
          colorClass="bg-blue-50" 
        />
        <StatCard 
          icon={<BookOpen className="w-8 h-8 text-indigo-600" />} 
          title="Total Mata Pelajaran" 
          value={subjects.length} 
          colorClass="bg-indigo-50" 
        />
        <StatCard 
          icon={<Activity className="w-8 h-8 text-green-600" />} 
          title="Ujian Aktif" 
          value={activeSubjectsCount} 
          colorClass="bg-green-50" 
        />
        <StatCard 
          icon={<Clock className="w-8 h-8 text-orange-600" />} 
          title="Sesi Berjalan" 
          value={Object.keys(examRecords).length} 
          colorClass="bg-orange-50" 
        />
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-wider">Statistik Partisipasi Ujian</h3>
        <div className="h-80 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#F3F4F6'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="peserta" name="Total Peserta" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="selesai" name="Selesai" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              Belum ada data partisipasi ujian
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
