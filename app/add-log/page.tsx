"use client";

import { useState, useEffect } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function AddLogPage() {
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("studied");
  const [hours, setHours] = useState("");
  const [whatLearned, setWhatLearned] = useState("");
  const [practicalWork, setPracticalWork] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const supabase = createClient();
  const router = useRouter();

    useEffect(() => {
    setDate(new Date().toISOString().split("T")[0]);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("daily_logs").insert([
      {
        user_id: user.id,
        log_date: date,
        status: status,
        hours: status === "studied" ? parseFloat(hours) : 0,
        what_learned: status === "studied" ? whatLearned : null,
        practical_work: status === "studied" ? practicalWork : null,
        waste_reason: status === "wasted" ? whatLearned : null,
      },
    ]);

    if (error) {
      setMessage("Error: " + error.message);
      setLoading(false);
    } else {
      setMessage("Log successfully saved! Redirecting...");
      setTimeout(() => router.push("/quiz"), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A1628] p-4 md:p-10 text-white font-sans flex justify-center items-center relative overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -ml-20 -mt-20 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -mr-20 -mb-20 pointer-events-none"></div>

      <div className="w-full max-w-3xl bg-[#111f36]/80 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-2xl border border-blue-900/50 relative z-10">
        
        <div className="mb-8 border-b border-blue-900/40 pb-6 text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">Today's Accountability</h1>
          <p className="text-blue-400 text-sm mt-2 font-medium">Be 100% honest. The system is watching.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Date Field */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-5 py-3 bg-[#0A1628] border border-blue-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-white transition-all"
              required
            />
          </div>

          {/* Status Selection - The Motivational Part */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Did you study today?</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStatus("studied")}
                className={`py-4 rounded-xl font-bold text-lg border-2 transition-all duration-300 flex items-center justify-center gap-2 ${
                  status === "studied" 
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] scale-[1.02]" 
                    : "bg-[#0A1628] border-blue-900/50 text-gray-500 hover:border-emerald-500/50 hover:text-emerald-400"
                }`}
              >
                {status === "studied" ? "🔥 I Conquered Today" : "I Studied"}
              </button>
              
              <button
                type="button"
                onClick={() => setStatus("wasted")}
                className={`py-4 rounded-xl font-bold text-lg border-2 transition-all duration-300 flex items-center justify-center gap-2 ${
                  status === "wasted" 
                    ? "bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)] scale-[1.02]" 
                    : "bg-[#0A1628] border-blue-900/50 text-gray-500 hover:border-red-500/50 hover:text-red-400"
                }`}
              >
                {status === "wasted" ? "💀 I Wasted It" : "I Wasted"}
              </button>
            </div>
          </div>

          {/* If Studied */}
          {status === "studied" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Hours Invested</label>
                <input
                  type="number"
                  step="0.5"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full px-5 py-3 bg-[#0A1628] border border-blue-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-gray-600 transition-all"
                  placeholder="e.g., 2.5"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">What did you learn?</label>
                <textarea
                  value={whatLearned}
                  onChange={(e) => setWhatLearned(e.target.value)}
                  className="w-full px-5 py-3 bg-[#0A1628] border border-blue-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-gray-600 transition-all"
                  rows={3}
                  placeholder="e.g., React components and props"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Practical Work (Optional)</label>
                <textarea
                  value={practicalWork}
                  onChange={(e) => setPracticalWork(e.target.value)}
                  className="w-full px-5 py-3 bg-[#0A1628] border border-blue-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-gray-600 transition-all"
                  rows={2}
                  placeholder="e.g., Built a small navbar project"
                />
              </div>
            </div>
          )}

          {/* If Wasted - The Guilt Trip */}
          {status === "wasted" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="bg-red-900/20 border border-red-900/50 p-4 rounded-xl text-red-400 text-sm mb-4">
                ⚠️ Warning: Wasted days are permanently recorded. Your future self will see this. Be honest about why you failed today.
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Why did you waste today?</label>
                <input
                  type="text"
                  value={whatLearned}
                  onChange={(e) => setWhatLearned(e.target.value)}
                  className="w-full px-5 py-3 bg-[#0A1628] border border-red-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-white placeholder-gray-600 transition-all"
                  placeholder="e.g., Sick, Busy, No mood, TikTok..."
                  required
                />
              </div>
            </div>
          )}

          {message && (
            <p className={`text-sm text-center p-3 rounded-lg border font-medium ${message.includes('Error') ? 'bg-red-900/20 text-red-400 border-red-900/50' : 'bg-emerald-900/20 text-emerald-400 border-emerald-900/50'}`}>
              {message}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="w-1/3 py-4 px-4 bg-transparent border border-gray-600 hover:border-gray-400 text-gray-400 hover:text-white rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`w-2/3 py-4 px-4 rounded-xl font-bold text-lg tracking-wide transition-all duration-300 disabled:opacity-50 ${
                status === 'studied' 
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]' 
                  : 'bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)]'
              }`}
            >
              {loading ? "Saving Data..." : status === 'studied' ? "Lock In The Progress ✅" : "Accept Defeat ❌"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}