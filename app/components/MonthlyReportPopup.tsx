"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";

export default function MonthlyReportPopup() {
  const [showPopup, setShowPopup] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const checkAndGenerateReport = async () => {
      const today = new Date();
      
      // Sirf 1 aur 2 tareekh ko popup dikhana hai
      if (today.getDate() > 2) {
        setLoading(false);
        return;
      }

      const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastMonthKey = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`;

      // Check karein ke kya user ne is popup ko dismiss kiya hai
      const isDismissed = localStorage.getItem(`report_dismissed_${lastMonthKey}`);
      if (isDismissed) {
        setLoading(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Database se pichle mahine ka data fetch karein
      const firstDay = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1).toISOString().split("T")[0];
      const lastDay = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0).toISOString().split("T")[0];

      const { data: logs } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("log_date", firstDay)
        .lte("log_date", lastDay);

      if (logs && logs.length > 0) {
        const studied = logs.filter(l => l.status === 'studied');
        const verified = logs.filter(l => l.verification_status === 'verified');
        
        setReportData({
          month: lastMonth.toLocaleString('default', { month: 'long', year: 'numeric' }),
          studiedDays: studied.length,
          verifiedDays: verified.length,
          totalHours: studied.reduce((sum, log) => sum + (Number(log.hours) || 0), 0),
          monthKey: lastMonthKey
        });
        setShowPopup(true);
      }
      setLoading(false);
    };
    checkAndGenerateReport();
  }, [supabase]);

  const dismissPopup = () => {
    if (reportData) {
      localStorage.setItem(`report_dismissed_${reportData.monthKey}`, "true");
    }
    setShowPopup(false);
  };

  if (!showPopup || !reportData) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#111f36] border border-blue-900/50 rounded-3xl p-8 max-w-md w-full text-white shadow-2xl text-center relative">
        <h2 className="text-3xl font-bold text-emerald-400 mb-2">Monthly Report</h2>
        <p className="text-gray-400 mb-6">{reportData.month}</p>
        
        <div className="space-y-4 mb-8">
          <div className="bg-[#0A1628] p-4 rounded-xl">
            <p className="text-gray-400 text-sm">Days Studied</p>
            <p className="text-2xl font-bold">{reportData.studiedDays}</p>
          </div>
          <div className="bg-[#0A1628] p-4 rounded-xl">
            <p className="text-gray-400 text-sm">Verified</p>
            <p className="text-2xl font-bold text-emerald-400">{reportData.verifiedDays}</p>
          </div>
          <div className="bg-[#0A1628] p-4 rounded-xl">
            <p className="text-gray-400 text-sm">Total Hours</p>
            <p className="text-2xl font-bold text-blue-400">{reportData.totalHours}</p>
          </div>
        </div>

        <button onClick={dismissPopup} className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-colors">
          Close Report
        </button>
      </div>
    </div>
  );
}