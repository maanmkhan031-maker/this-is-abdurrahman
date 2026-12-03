"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import MonthlyReportPopup from "../components/MonthlyReportPopup";
import { hadiths } from "../data/hadiths";

export default function DashboardPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [stats, setStats] = useState({ streak: 0, studiedThisMonth: 0, daysPassed: 1, verified: 0 });
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [cyberNews, setCyberNews] = useState<string[]>([]);
  const [dailyHadith, setDailyHadith] = useState<any>(null);
  const [pakNews, setPakNews] = useState<any[]>([]);
  const [isNightTime, setIsNightTime] = useState(false);
  
  const supabase = createClient();
  const router = useRouter();

  // Daily Hadith Logic
  useEffect(() => {
    const today = new Date().getDate();
    const index = today % hadiths.length;
    setDailyHadith(hadiths[index]);

    const currentHour = new Date().getHours();
    if (currentHour >= 21 || currentHour < 9) {
      setIsNightTime(true);
    }
  }, []);

  // Cyber News Fetch
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res1 = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https://feeds.feedburner.com/TheHackersNews");
        const res2 = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https://www.bleepingcomputer.com/feed/");
        
        const data1 = await res1.json();
        const data2 = await res2.json();
        
        let titles: string[] = [];
        if (data1.items) titles = [...titles, ...data1.items.slice(0, 3).map((i: any) => i.title)];
        if (data2.items) titles = [...titles, ...data2.items.slice(0, 3).map((i: any) => i.title)];

        setCyberNews(titles);
      } catch (error) {
        console.error("News fetch failed", error);
        setCyberNews(["Global cyber attacks are on the rise.", "New ransomware targets healthcare systems."]);
      }
    };
    fetchNews();
  }, []);

  // Pakistan Headlines Fetch (Night Time)
  useEffect(() => {
    if (!isNightTime) return;

    const fetchPakNews = async () => {
      try {
        const res = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https://www.dawn.com/feeds/home");
        const data = await res.json();
        if (data.items) {
          const headlines = data.items.slice(0, 4).map((item: any) => ({
            title: item.title,
            link: item.link
          }));
          setPakNews(headlines);
        }
      } catch (error) {
        console.error("Pak news fetch failed", error);
        setPakNews([{ title: "Pakistan news headlines are currently unavailable.", link: "#" }]);
      }
    };
    fetchPakNews();
  }, [isNightTime]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      
      setUserEmail(user.email ?? "User");
      
      const today = new Date();
      const todayString = today.toISOString().split("T")[0];
      const currentDayOfMonth = today.getDate();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
      
      const { data: logs } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false });

      if (logs && logs.length > 0) {
        const todayData = logs.find(log => log.log_date === todayString);
        setTodayLog(todayData);

        const currentMonthLogs = logs.filter(log => log.log_date >= firstDayOfMonth && log.log_date <= todayString);
        const studiedThisMonthCount = currentMonthLogs.filter(l => l.status === 'studied').length;
        const verifiedCount = logs.filter(l => l.verification_status === 'verified').length;
        
        setStats({
          streak: 0, 
          studiedThisMonth: studiedThisMonthCount,
          daysPassed: currentDayOfMonth,
          verified: verifiedCount
        });

        const heatmapFormatted = logs.map(log => ({
          date: log.log_date,
          count: log.status === 'studied' ? (log.verification_status === 'verified' ? 3 : 2) : 1
        }));
        setHeatmapData(heatmapFormatted);
      } else {
        setStats(prev => ({ ...prev, daysPassed: currentDayOfMonth }));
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
    return <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0A1628] font-[family-name:var(--font-merriweather)] font-bold text-xl">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-[family-name:var(--font-source-sans)] relative overflow-hidden pb-12">
      
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="relative z-10">
        
        <header className="bg-white/40 backdrop-blur-lg border-b border-white/60 sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.03)] z-40">
          <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#0A1628] text-white rounded-lg flex items-center justify-center text-xl font-bold shadow-md">
                A
              </div>
              <div>
                <h1 className="text-lg font-[family-name:var(--font-merriweather)] font-bold tracking-wide text-[#0A1628]">
                  This Is Abd-ur-Rahman
                </h1>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">
                  Student Dashboard
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap gap-6 text-sm font-semibold text-gray-500">
              <button onClick={() => router.push("/report")} className="hover:text-[#0A1628] transition-colors">Monthly Report</button>
              <button onClick={() => router.push("/skills")} className="hover:text-[#0A1628] transition-colors">My Skills</button>
              <button onClick={handleLogout} className="text-red-500 hover:text-red-700 transition-colors">Logout</button>
            </nav>
          </div>
        </header>

        <MonthlyReportPopup />

        <main className="max-w-6xl mx-auto px-6 py-10 flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN (Main Content) */}
          <div className="flex-1">
            <div className="mb-10">
              <h2 className="text-3xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">
                Welcome back, Abd-ur-Rahman.
              </h2>
              <p className="text-gray-500 mt-2 text-sm">{userEmail}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6">
                <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1">Current Streak</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-5xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">{stats.streak}</p>
                  <p className="text-gray-500 font-semibold uppercase tracking-wider text-sm">Days</p>
                </div>
              </div>
              
              <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6">
                <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1">Days Studied</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-5xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">
                    {stats.studiedThisMonth}
                  </p>
                  <p className="text-gray-500 font-semibold uppercase tracking-wider text-sm">
                    / {stats.daysPassed} Days
                  </p>
                </div>
              </div>
              
              <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6">
                <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1">Verified By AI</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-5xl font-[family-name:var(--font-merriweather)] font-bold text-emerald-600">{stats.verified}</p>
                  <p className="text-gray-500 font-semibold uppercase tracking-wider text-sm">Times</p>
                </div>
              </div>
            </div>

            {/* Pakistan Headlines */}
            {isNightTime && pakNews.length > 0 && (
              <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6 mb-10">
                <h3 className="text-xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628] mb-4">🇵🇰 Pakistan Headlines (After 9 PM)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pakNews.map((news, i) => (
                    <a key={i} href={news.link} target="_blank" rel="noopener noreferrer" className="block p-4 bg-white/60 hover:bg-white/90 border border-white/80 rounded-xl transition-all shadow-sm hover:shadow-md">
                      <p className="text-gray-800 font-semibold leading-snug">{news.title}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6 mb-10">
              <div className="flex justify-between items-end mb-4">
                <h3 className="text-xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">Academic Consistency</h3>
                <div className="flex gap-3 text-xs font-semibold text-gray-500">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#38BDF8] rounded-full"></span> Studied</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Verified</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-500 rounded-full"></span> Wasted</span>
                </div>
              </div>
              
              <div className="overflow-x-auto text-black">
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
                :global(.react-calendar-heatmap .color-empty) { fill: #E2E8F0; }
                :global(.react-calendar-heatmap .color-verified) { fill: #10B981; }
                :global(.react-calendar-heatmap .color-studied) { fill: #38BDF8; }
                :global(.react-calendar-heatmap .color-wasted) { fill: #EF4444; }
                :global(.react-calendar-heatmap text) { fill: #64748B; font-size: 10px; font-family: var(--font-source-sans); }
              `}</style>
            </div>

            <div className="text-center">
              <button 
                onClick={() => router.push("/add-log")}
                className="px-10 py-4 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-xl font-bold text-lg transition-all shadow-[0_10px_20px_rgba(10,22,40,0.2)] hover:shadow-[0_15px_25px_rgba(10,22,40,0.3)] transform hover:-translate-y-1"
              >
                + Add Today's Learning
              </button>
            </div>

            {todayLog && (
              <div className="mt-10 bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-2xl p-6 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628] mb-1">Today's Status</h3>
                  <p className="text-gray-600 text-sm">You marked today as <span className="font-semibold text-[#0A1628] uppercase">{todayLog.status}</span>.</p>
                </div>
                <div>
                  {todayLog.verification_status === 'verified' && <span className="px-4 py-2 bg-emerald-500/10 text-emerald-700 rounded-lg text-sm font-bold border border-emerald-500/20 backdrop-blur-sm">✅ AI Verified</span>}
                  {todayLog.verification_status === 'failed' && <span className="px-4 py-2 bg-red-500/10 text-red-700 rounded-lg text-sm font-bold border border-red-500/20 backdrop-blur-sm">❌ Failed</span>}
                  {todayLog.verification_status === 'pending' && <span className="px-4 py-2 bg-gray-500/10 text-gray-700 rounded-lg text-sm font-bold border border-gray-500/20 backdrop-blur-sm">⏳ Pending</span>}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (Islamic Card & Sidebar) */}
          <div className="w-full lg:w-[350px] shrink-0 space-y-6">
            
            {/* 🟢 BEAUTIFUL ISLAMIC HADITH CARD 🟢 */}
            {dailyHadith && (
              <div className="bg-gradient-to-br from-[#F8FAFC] to-[#E2E8F0] border-2 border-[#D4AF37] rounded-3xl p-8 shadow-xl relative overflow-hidden">
                {/* Background Islamic Pattern */}
                <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#0A1628 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                
                {/* Decorative Corners */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]"></div>
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]"></div>
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]"></div>
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]"></div>

                <div className="relative z-10 text-center">
                  <p className="text-[#D4AF37] text-xs font-bold tracking-widest uppercase mb-4">Hadith of the Day</p>
                  <div className="w-12 h-px bg-[#D4AF37] mx-auto mb-6"></div>
                  <p className="text-xl text-[#0A1628] font-[family-name:var(--font-merriweather)] leading-relaxed mb-6">
                    "{dailyHadith.text}"
                  </p>
                  <div className="w-12 h-px bg-[#D4AF37] mx-auto mb-4"></div>
                  <p className="text-gray-600 text-sm font-semibold">{dailyHadith.reference}</p>
                </div>
              </div>
            )}

            {/* Daily Motivation Card (Optional) */}
            <div className="bg-[#0A1628] text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#38BDF8]/10 rounded-bl-full pointer-events-none"></div>
              <p className="text-[#38BDF8] text-xs font-bold tracking-widest uppercase mb-3">Daily Motivation</p>
              <p className="text-lg font-[family-name:var(--font-merriweather)] leading-relaxed mb-4">
                "Success is the sum of small efforts, repeated day in and day out."
              </p>
            </div>

          </div>

        </main>

        {/* Cyber Security News Ribbon */}
        <div className="fixed bottom-0 left-0 w-full bg-[#0A1628] text-white border-t border-[#38BDF8]/30 py-2 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.3)] flex items-center overflow-hidden">
          <div className="bg-[#38BDF8] text-[#0A1628] px-4 py-2 text-xs font-bold shrink-0 z-10 relative shadow-[5px_0_10px_rgba(0,0,0,0.2)]">
            LIVE CYBER UPDATES
          </div>
          <div className="flex-1 overflow-hidden relative">
            <div className="animate-marquee-slow whitespace-nowrap flex gap-10 items-center">
              {cyberNews.length > 0 ? (
                cyberNews.map((news, i) => (
                  <span key={i} className="text-sm font-medium tracking-wide">
                    🔒 {news} <span className="text-gray-500 mx-4">|</span>
                  </span>
                ))
              ) : (
                <span className="text-sm font-medium">Loading latest cyber security updates...</span>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}