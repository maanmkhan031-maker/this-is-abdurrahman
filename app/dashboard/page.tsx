"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";

export default function DashboardPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [stats, setStats] = useState({ streak: 0, studiedThisWeek: 0, verified: 0 });
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      
      setUserEmail(user.email ?? "User");
      const today = new Date().toISOString().split("T")[0];
      
      const { data: logs } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false });

      if (logs && logs.length > 0) {
        const todayData = logs.find(log => log.log_date === today);
        setTodayLog(todayData);

        const verifiedCount = logs.filter(l => l.verification_status === 'verified').length;
        const studiedCount = logs.filter(l => l.status === 'studied').length;
        
        setStats({
          streak: 0, 
          studiedThisWeek: studiedCount,
          verified: verifiedCount
        });

        const heatmapFormatted = logs.map(log => ({
          date: log.log_date,
          count: log.status === 'studied' ? (log.verification_status === 'verified' ? 3 : 2) : 1
        }));
        setHeatmapData(heatmapFormatted);
      }
      
      setLoading(false);
    };
    fetchDashboardData();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#0A1628] text-blue-400 font-medium">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0A1628] p-4 md:p-10 text-white font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 pb-6 border-b border-blue-900/40 gap-4">
          <div>
            <p className="text-blue-400 text-sm font-semibold uppercase tracking-widest mb-1">Player Profile</p>
            <h1 className="text-3xl font-bold text-white">Welcome Back, AbdurRahman</h1>
            <p className="text-gray-500 text-sm mt-1">{userEmail}</p>
          </div>
          
          {/* Navigation Buttons (Skills + Monthly Report) */}
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => router.push("/report")}
              className="px-4 py-2 text-sm text-emerald-400 hover:text-white border border-emerald-900/50 hover:border-emerald-500 hover:bg-emerald-900/20 rounded-lg transition-all"
            >
              Monthly Report
            </button>
            <button 
              onClick={() => router.push("/skills")}
              className="px-4 py-2 text-sm text-blue-400 hover:text-white border border-blue-900/50 hover:border-blue-500 hover:bg-blue-900/20 rounded-lg transition-all"
            >
              My Skills
            </button>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-900/50 rounded-lg transition-colors"
            >
              Exit System
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 shadow-lg relative overflow-hidden group">
            <p className="text-gray-400 text-sm font-medium mb-1">Current Streak</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{stats.streak}</p>
              <p className="text-orange-400 mb-1 font-medium">Days 🔥</p>
            </div>
          </div>
          
          <div className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 shadow-lg relative overflow-hidden group">
            <p className="text-gray-400 text-sm font-medium mb-1">Total Studied</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{stats.studiedThisWeek}</p>
              <p className="text-blue-400 mb-1 font-medium">Days</p>
            </div>
          </div>
          
          <div className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 shadow-lg relative overflow-hidden group">
            <p className="text-gray-400 text-sm font-medium mb-1">Verified Logs</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{stats.verified}</p>
              <p className="text-emerald-400 mb-1 font-medium">Times</p>
            </div>
          </div>
        </div>

        {/* Heatmap Section */}
        <div className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 shadow-lg mb-10 overflow-x-auto">
          <h3 className="text-lg font-bold text-white mb-4">Activity Heatmap</h3>
          <div className="min-w-[600px] text-black">
            <CalendarHeatmap
              startDate={new Date(new Date().setMonth(new Date().getMonth() - 6))}
              endDate={new Date()}
              values={heatmapData}
              classForValue={(value) => {
                if (!value) return 'color-empty';
                if (value.count === 3) return 'color-verified';
                if (value.count === 2) return 'color-studied';
                return 'color-wasted';
              }}
            />
          </div>
          <style jsx>{`
            :global(.react-calendar-heatmap .color-empty) { fill: #0A1628; }
            :global(.react-calendar-heatmap .color-verified) { fill: #10B981; }
            :global(.react-calendar-heatmap .color-studied) { fill: #3B82F6; }
            :global(.react-calendar-heatmap .color-wasted) { fill: #EF4444; }
            :global(.react-calendar-heatmap text) { fill: #9CA3AF; font-size: 10px; }
          `}</style>
        </div>

        {/* Today's Status */}
        {todayLog && (
          <div className="bg-[#111f36] rounded-2xl border border-blue-900/30 p-6 mb-10 flex items-center justify-between shadow-lg">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Today's Status</h3>
              <p className="text-gray-400 text-sm">You marked today as <span className={todayLog.status === 'studied' ? 'text-emerald-400' : 'text-red-400'}>{todayLog.status}</span></p>
            </div>
            <div>
              {todayLog.verification_status === 'verified' && <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-bold border border-emerald-500/30">✅ Verified</span>}
              {todayLog.verification_status === 'failed' && <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-bold border border-red-500/30">❌ Failed</span>}
              {todayLog.verification_status === 'pending' && <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm font-bold border border-gray-500/30">⏳ Pending</span>}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="bg-[#111f36] rounded-2xl border border-blue-900/30 p-12 text-center shadow-lg">
          <h2 className="text-2xl font-bold text-white mb-3">Aaj kya seekha?</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">Sach bolne ka waqt aa gaya hai. Apni aaj ki learning log karein aur AI se verify karwayen.</p>
          
          <button 
            onClick={() => router.push("/add-log")}
            className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-all transform hover:-translate-y-1"
          >
            + Log Today's Progress
          </button>
        </div>

      </div>
    </div>
  );
}