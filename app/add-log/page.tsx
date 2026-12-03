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
  const [selectedSkill, setSelectedSkill] = useState("");
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const supabase = createClient();
  const router = useRouter();

  // Date automatically aaj ki set karein (Pakistan Time)
  useEffect(() => {
    const today = new Date();
    const pktOffset = 5 * 60 * 60 * 1000;
    const pkt = new Date(today.getTime() + pktOffset);
    setDate(pkt.toISOString().split("T")[0]);

    // Skills fetch karein
    const fetchSkills = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("skills")
          .select("*")
          .eq("user_id", user.id);
        if (data) setSkillsList(data);
      }
    };
    fetchSkills();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    // 1. Daily Log insert karein
    const { error } = await supabase.from("daily_logs").insert([
      {
        user_id: user.id,
        log_date: date,
        status: status,
        hours: status === "studied" ? parseFloat(hours) : 0,
        what_learned: status === "studied" ? whatLearned : null,
        practical_work: status === "studied" ? practicalWork : null,
        skill_id: status === "studied" && selectedSkill ? selectedSkill : null,
        waste_reason: status === "wasted" ? whatLearned : null,
      },
    ]);

    if (error) {
      setMessage("Error: " + error.message);
      setLoading(false);
      return;
    }

    // 2. Agar skill select ki gayi hai, to us skill ka level update karein
    if (status === "studied" && selectedSkill) {
      const { data: skillData } = await supabase
        .from("skills")
        .select("level")
        .eq("id", selectedSkill)
        .single();

      if (skillData) {
        let newLevel = skillData.level;
        const addedLevel = Math.floor(parseFloat(hours) / 5);
        newLevel = Math.min(5, newLevel + addedLevel);

        await supabase
          .from("skills")
          .update({ level: newLevel })
          .eq("id", selectedSkill);
      }
    }

    setMessage("Log successfully saved! Redirecting...");
    setTimeout(() => router.push("/quiz"), 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 md:p-8 font-[family-name:var(--font-source-sans)] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-2xl relative z-10">
        
        <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8 md:p-10 rounded-2xl">
          
          <div className="mb-8 border-b border-white/60 pb-4 text-center">
            <h1 className="text-2xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">Log Your Progress</h1>
            <p className="text-gray-500 text-sm mt-1">Be honest with yourself. No shortcuts.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* DATE FIELD - Auto Selected */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Date (Auto-Selected)</label>
                <input
                  type="date"
                  value={date}
                  readOnly
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg text-gray-600 cursor-not-allowed transition-all backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all backdrop-blur-sm"
                >
                  <option value="studied">Studied ✅</option>
                  <option value="wasted">Wasted ❌</option>
                </select>
              </div>
            </div>

            {status === "studied" ? (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Hours Studied</label>
                  <input
                    type="number"
                    step="0.5"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                    placeholder="e.g., 2.5"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">What did you learn?</label>
                  <textarea
                    value={whatLearned}
                    onChange={(e) => setWhatLearned(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                    rows={3}
                    placeholder="e.g., React components and props"
                    required
                  />
                </div>
                
                {/* Skill Selection Box - ALL ENGLISH */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4">
                  <label className="block text-sm font-semibold text-blue-800 mb-2">Which skill does this topic belong to? (Optional)</label>
                  <select
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="w-full px-4 py-3 bg-white/80 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all backdrop-blur-sm"
                  >
                    <option value="">-- Do not link to any skill --</option>
                    {skillsList.map((skill) => (
                      <option key={skill.id} value={skill.id}>{skill.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Practical Work (Optional)</label>
                  <textarea
                    value={practicalWork}
                    onChange={(e) => setPracticalWork(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                    rows={2}
                    placeholder="e.g., Built a small navbar project"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Waste Reason</label>
                <input
                  type="text"
                  value={whatLearned}
                  onChange={(e) => setWhatLearned(e.target.value)}
                  className="w-full px-4 py-3 bg-white/50 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                  placeholder="e.g., Sick, Busy, No mood"
                  required
                />
              </div>
            )}

            {message && (
              <p className={`text-sm text-center p-3 rounded-lg border font-medium backdrop-blur-sm ${message.includes('Error') ? 'bg-red-50/80 text-red-600 border-red-200' : 'bg-emerald-50/80 text-emerald-600 border-emerald-200'}`}>
                {message}
              </p>
            )}

            <div className="flex gap-4 pt-4 border-t border-white/60">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-1/3 py-3 px-4 bg-white/50 border border-white/80 hover:bg-white/80 text-gray-700 rounded-lg font-semibold transition-colors backdrop-blur-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 py-3 px-4 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-bold transition-colors disabled:opacity-50 shadow-md"
              >
                {loading ? "Saving..." : "Save & Start Quiz"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}