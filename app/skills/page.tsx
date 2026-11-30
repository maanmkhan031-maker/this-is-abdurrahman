"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function SkillsPage() {
  const [skills, setSkills] = useState<any[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [level, setLevel] = useState(1);
  const [loading, setLoading] = useState(true);
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const fetchSkills = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("skills")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setSkills(data);
      setLoading(false);
    };
    fetchSkills();
  }, [router, supabase]);

  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase.from("skills").insert([
      { user_id: user.id, name: newSkill, level: level }
    ]).select();

    if (!error && data) {
      setSkills([data[0], ...skills]);
      setNewSkill("");
      setLevel(1);
    } else {
      alert("Error adding skill: " + error?.message);
    }
  };

  const deleteSkill = async (id: string) => {
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (!error) {
      setSkills(skills.filter(s => s.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0A1628] font-[family-name:var(--font-merriweather)] font-bold text-xl relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>
        <span className="relative z-10">Loading Skills Matrix...</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-start justify-center bg-[#F8FAFC] p-4 md:p-8 font-[family-name:var(--font-source-sans)] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-4xl relative z-10 mt-10">
        
        <div className="flex justify-between items-center mb-8 border-b border-white/60 pb-4">
          <div>
            <h1 className="text-3xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">My Skills</h1>
            <p className="text-gray-500 text-sm mt-1">Track your progress. Level up.</p>
          </div>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-2 text-sm bg-white/50 backdrop-blur-md border border-white/80 rounded-lg hover:bg-white/80 transition-colors font-semibold text-gray-700 shadow-sm">
            Back to Dashboard
          </button>
        </div>

        {/* Add Skill Form */}
        <form onSubmit={addSkill} className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-6 rounded-2xl mb-10 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Skill Name</label>
            <input 
              type="text" 
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g., React.js, English, Ethical Hacking"
              className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 backdrop-blur-sm transition-all"
              required
            />
          </div>
          <div className="w-full md:w-48">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Level (1-5)</label>
            <select 
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 backdrop-blur-sm transition-all"
            >
              <option value={1}>1 - Beginner</option>
              <option value={2}>2 - Learning</option>
              <option value={3}>3 - Intermediate</option>
              <option value={4}>4 - Advanced</option>
              <option value={5}>5 - Expert</option>
            </select>
          </div>
          <button type="submit" className="w-full md:w-auto px-8 py-3 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-bold transition-colors shadow-md">
            + Add Skill
          </button>
        </form>

        {/* Skills List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {skills.length === 0 ? (
            <p className="text-gray-500 col-span-2 text-center py-10 font-medium">No skills added yet. Add your first skill above!</p>
          ) : (
            skills.map((skill) => (
              <div key={skill.id} className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-6 rounded-2xl flex justify-between items-center group">
                <div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-3">{skill.name}</h3>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div key={star} className={`w-3.5 h-3.5 rounded-full shadow-sm ${star <= skill.level ? 'bg-[#38BDF8]' : 'bg-gray-200'}`}></div>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-500 ml-2">Level {skill.level}</span>
                  </div>
                </div>
                <button 
                  onClick={() => deleteSkill(skill.id)}
                  className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-3 hover:bg-red-50 rounded-xl backdrop-blur-sm"
                  title="Delete Skill"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}