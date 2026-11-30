"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

        let verdict = "Poor";
        let verdictColor = "text-red-500";
        if (consistency >= 80) { verdict = "Excellent"; verdictColor = "text-emerald-600"; }
        else if (consistency >= 60) { verdict = "Good"; verdictColor = "text-[#38BDF8]"; }
        else if (consistency >= 40) { verdict = "Average"; verdictColor = "text-yellow-600"; }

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

  const downloadPDF = () => {
    if (!reportData) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("This Is Abd-ur-Rahman", 14, 20);
    doc.setFontSize(14);
    doc.setTextColor(100);
    doc.text(`Monthly Report - ${currentMonth}`, 14, 30);
    
    const tableData = [
      ["Metric", "Value"],
      ["Verdict", reportData.verdict],
      ["Days Studied", `${reportData.studiedDays}`],
      ["Days Verified", `${reportData.verifiedDays}`],
      ["Days Wasted", `${reportData.wastedDays}`],
      ["Total Hours", `${reportData.totalHours}`],
      ["Practical Days", `${reportData.practicalDays}`],
      ["Consistency", `${reportData.consistency}%`],
      ["AI Verification Score", `${reportData.verificationScore}%`]
    ];

    autoTable(doc, {
      startY: 40,
      head: [tableData[0]],
      body: tableData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [10, 22, 40] },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text('"Consistency is the key to mastery."', 14, finalY);
    doc.save(`Report_${currentMonth.replace(" ", "_")}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0A1628] font-[family-name:var(--font-merriweather)] font-bold text-xl relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>
        <span className="relative z-10">Generating Monthly Report...</span>
      </div>
    );
  }

  if (!reportData) return <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0A1628] font-bold text-xl">No data found for this month.</div>;

  return (
    <div className="flex min-h-screen items-start justify-center bg-[#F8FAFC] p-4 md:p-8 font-[family-name:var(--font-source-sans)] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-3xl relative z-10 mt-10">
        
        <div className="flex justify-between items-center mb-8 border-b border-white/60 pb-4">
          <div>
            <h1 className="text-3xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">Monthly Report</h1>
            <p className="text-[#38BDF8] font-bold">{currentMonth}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => router.push("/dashboard")} className="px-5 py-2 text-sm bg-white/50 backdrop-blur-md border border-white/80 rounded-lg hover:bg-white/80 transition-colors font-semibold text-gray-700 shadow-sm">
              Back
            </button>
            <button onClick={downloadPDF} className="px-5 py-2 text-sm bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-bold shadow-md transition-colors">
              📥 Download PDF
            </button>
          </div>
        </div>

        {/* Verdict Glass Card */}
        <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-10 rounded-2xl text-center mb-8 relative overflow-hidden">
          <p className="text-gray-500 uppercase tracking-widest text-sm font-bold mb-2">Monthly Verdict</p>
          <h2 className={`text-5xl font-[family-name:var(--font-merriweather)] font-bold ${reportData.verdictColor}`}>{reportData.verdict}</h2>
        </div>

        {/* Stats Glass Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 rounded-2xl text-center">
            <p className="text-gray-500 text-sm font-semibold mb-1">Studied</p>
            <p className="text-3xl font-bold text-[#0A1628]">{reportData.studiedDays} <span className="text-sm text-gray-400 font-normal">Days</span></p>
          </div>
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 rounded-2xl text-center">
            <p className="text-gray-500 text-sm font-semibold mb-1">Verified</p>
            <p className="text-3xl font-bold text-emerald-600">{reportData.verifiedDays} <span className="text-sm text-gray-400 font-normal">Days</span></p>
          </div>
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 rounded-2xl text-center">
            <p className="text-gray-500 text-sm font-semibold mb-1">Wasted</p>
            <p className="text-3xl font-bold text-red-500">{reportData.wastedDays} <span className="text-sm text-gray-400 font-normal">Days</span></p>
          </div>
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 rounded-2xl text-center">
            <p className="text-gray-500 text-sm font-semibold mb-1">Hours</p>
            <p className="text-3xl font-bold text-[#38BDF8]">{reportData.totalHours} <span className="text-sm text-gray-400 font-normal">Hrs</span></p>
          </div>
        </div>

        {/* Progress Bars Glass Card */}
        <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-6 rounded-2xl mb-8">
          <h3 className="text-lg font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628] mb-6">Performance Metrics</h3>
          
          <div className="mb-6">
            <div className="flex justify-between text-sm font-bold mb-2">
              <span className="text-gray-600">Consistency</span>
              <span className="text-[#38BDF8]">{reportData.consistency}%</span>
            </div>
            <div className="w-full bg-white/50 border border-white/80 rounded-full h-3 backdrop-blur-sm overflow-hidden">
              <div className="bg-[#38BDF8] h-3 rounded-full" style={{ width: `${reportData.consistency}%` }}></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold mb-2">
              <span className="text-gray-600">AI Verification Score</span>
              <span className="text-emerald-600">{reportData.verificationScore}%</span>
            </div>
            <div className="w-full bg-white/50 border border-white/80 rounded-full h-3 backdrop-blur-sm overflow-hidden">
              <div className="bg-emerald-500 h-3 rounded-full" style={{ width: `${reportData.verificationScore}%` }}></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}