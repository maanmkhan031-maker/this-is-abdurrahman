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

  if (loading) return <div className="min-h-screen bg-[#0A1628] text-white flex items-center justify-center">Loading Skills...</div>;

  return (
    <div className="min-h-screen bg-[#0A1628] p-4 md:p-10 text-white font-sans">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-8 border-b border-blue-900/40 pb-4">
          <div>
            <h1 className="text-3xl font-bold">My Skills</h1>
            <p className="text-gray-400 text-sm mt-1">Track your progress. Level up.</p>
          </div>
          <button onClick={() => router.push("/dashboard")} className="px-4 py-2 text-sm bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors">
            Back to Dashboard
          </button>
        </div>

        {/* Add Skill Form */}
        <form onSubmit={addSkill} className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 mb-8 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-400 mb-2">Skill Name</label>
            <input 
              type="text" 
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g., React.js, English, Ethical Hacking"
              className="w-full px-4 py-3 bg-[#0A1628] border border-blue-900/50 rounded-lg focus:outline-none focus:border-blue-500 text-white"
              required
            />
          </div>
          <div className="w-full md:w-32">
            <label className="block text-sm font-medium text-gray-400 mb-2">Level (1-5)</label>
            <select 
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full px-4 py-3 bg-[#0A1628] border border-blue-900/50 rounded-lg focus:outline-none focus:border-blue-500 text-white"
            >
              <option value={1}>1 - Beginner</option>
              <option value={2}>2 - Learning</option>
              <option value={3}>3 - Intermediate</option>
              <option value={4}>4 - Advanced</option>
              <option value={5}>5 - Expert</option>
            </select>
          </div>
          <button type="submit" className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold transition-colors">
            + Add Skill
          </button>
        </form>

        {/* Skills List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.length === 0 ? (
            <p className="text-gray-500 col-span-2 text-center py-10">No skills added yet. Add your first skill above!</p>
          ) : (
            skills.map((skill) => (
              <div key={skill.id} className="bg-[#111f36] p-6 rounded-2xl border border-blue-900/30 flex justify-between items-center group shadow-lg">
                <div>
                  <h3 className="text-xl font-bold text-white">{skill.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div key={star} className={`w-3 h-3 rounded-full ${star <= skill.level ? 'bg-blue-500' : 'bg-gray-700'}`}></div>
                      ))}
                    </div>
                    <span className="text-sm text-gray-400">Level {skill.level}</span>
                  </div>
                </div>
                <button 
                  onClick={() => deleteSkill(skill.id)}
                  className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-500/10 rounded-lg"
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