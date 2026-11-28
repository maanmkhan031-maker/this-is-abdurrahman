"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function ReportPage() {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [currentMonth, setCurrentMonth] = useState("");
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const fetchMonthlyData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Is mahine ka pehla aur aakhri din nikalain
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];
      
      const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });
      setCurrentMonth(monthName);

      const { data: logs } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("log_date", firstDay)
        .lte("log_date", lastDay);

      if (logs) {
        const studied = logs.filter(l => l.status === 'studied');
        const verified = logs.filter(l => l.verification_status === 'verified');
        const wasted = logs.filter(l => l.status === 'wasted');
        const totalHours = studied.reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
        const practicalDays = studied.filter(l => l.practical_work && l.practical_work.length > 0).length;
        
        const consistency = studied.length > 0 ? Math.round((studied.length / 30) * 100) : 0;
        const verificationScore = studied.length > 0 ? Math.round((verified.length / studied.length) * 100) : 0;

        // Verdict Logic
        let verdict = "Poor";
        let verdictColor = "text-red-400";
        if (consistency >= 80) { verdict = "Excellent"; verdictColor = "text-emerald-400"; }
        else if (consistency >= 60) { verdict = "Good"; verdictColor = "text-blue-400"; }
        else if (consistency >= 40) { verdict = "Average"; verdictColor = "text-yellow-400"; }

        setReportData({
          studiedDays: studied.length,
          verifiedDays: verified.length,
          wastedDays: wasted.length,
          totalHours,
          practicalDays,
          consistency,
          verificationScore,
          verdict,
          verdictColor
        });
      }
      setLoading(false);
    };
    fetchMonthlyData();
  }, [router, supabase]);

  if (loading) return <div className="min-h-screen bg-[#0A1628] text-white flex items-center justify-center">Generating Monthly Report...</div>;
  if (!reportData) return <div className="min-h-screen bg-[#0A1628] text-white flex items-center justify-center">No data found for this month.</div>;

  return (
    <div className="min-h-screen bg-[#0A1628] p-4 md:p-10 text-white font-sans">
      <div className="max-w-3xl mx-auto">
        
        <div className="flex justify-between items-center mb-8 border-b border-blue-900/40 pb-4">
          <div>
            <h1 className="text-3xl font-bold">Monthly Report</h1>
            <p className="text-blue-400 font-medium">{currentMonth}</p>
          </div>
          <button onClick={() => router.push("/dashboard")} className="px-4 py-2 text-sm bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors">
            Back to Dashboard
          </button>
        </div>

        {/* Verdict Card */}
        <div className="bg-[#111f36] p-10 rounded-3xl border border-blue-900/30 text-center mb-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-emerald-500"></div>
          <p className="text-gray-400 uppercase tracking-widest text-sm mb-2">Monthly Verdict</p>
          <h2 className={`text-5xl font-bold ${reportData.verdictColor}`}>{reportData.verdict}</h2>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#111f36] p-5 rounded-2xl border border-blue-900/30 text-center">
            <p className="text-gray-400 text-sm mb-1">Studied</p>
            <p className="text-2xl font-bold text-white">{reportData.studiedDays} <span className="text-sm text-gray-500 font-normal">Days</span></p>
          </div>
          <div className="bg-[#111f36] p-5 rounded-2xl border border-blue-900/30 text-center">
            <p className="text-gray-400 text-sm mb-1">Verified</p>
            <p className="text-2xl font-bold text-emerald-400">{reportData.verifiedDays} <span className="text-sm text-gray-500 font-normal">Days</span></p>
          </div>
          <div className="bg-[#111f36] p-5 rounded-2xl border border-blue-900/30 text-center">
            <p className="text-gray-400 text-sm mb-1">Wasted</p>
            <p className="text-2xl font-bold text-red-400">{reportData.wastedDays} <span className="text-sm text-gray-500 font-normal">Days</span></p>
          </div>
          <div className="bg-[#111f36] p-5 rounded-2xl border border-blue-900/30 text-center">
            <p className="text-gray-400 text-sm mb-1">Total Hours</p>
            <p className="text-2xl font-bold text-blue-400">{reportData.totalHours} <span className="text-sm text-gray-500 font-normal">Hrs</span></p>
          </div>
        </div>

        {/* Progress Bars */}
        <div className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 mb-8 shadow-lg">
          <h3 className="text-lg font-bold mb-4">Performance Metrics</h3>
          
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-300">Consistency</span>
              <span className="text-blue-400 font-bold">{reportData.consistency}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${reportData.consistency}%` }}></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-300">AI Verification Score</span>
              <span className="text-emerald-400 font-bold">{reportData.verificationScore}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${reportData.verificationScore}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-900 to-[#111f36] border border-blue-700/50 rounded-2xl p-6 shadow-xl text-center">
          <p className="text-gray-300 italic">"Consistency is the key to mastery. Har mahine khud ko behtar sabit karein."</p>
        </div>

      </div>
    </div>
  );
}