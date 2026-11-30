"use client";

import { useState } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const supabase = createClient();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    // Background with soft glowing orbs for Glass effect
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 md:p-8 font-[family-name:var(--font-source-sans)] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-md relative z-10">
        
        {/* Transparent Glass Card */}
        <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8 rounded-2xl relative overflow-hidden">
          
          {/* Bismillah - Elegant Style */}
          <div className="text-center mb-6 border-b border-white/60 pb-6">
            <h2 className="text-2xl text-[#0A1628] font-[family-name:var(--font-merriweather)] font-bold leading-relaxed mb-1">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </h2>
          </div>

          <div className="text-center mb-8">
            {/* Ayat & Translation */}
            <p className="text-[#0A1628] text-xl font-[family-name:var(--font-merriweather)] font-bold mb-1">
              وَقُل رَّبِّ زِدْنِي عِلْمًا
            </p>
            <p className="text-gray-600 text-xs font-medium leading-relaxed mb-1">
              "Aur kaho: Aye mere Rab! Mere ilm mein izafa farma."
            </p>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-6">
              (Surah Taha: 114)
            </p>

            {/* Brand Name */}
            <div className="w-12 h-12 bg-[#0A1628] text-white rounded-xl flex items-center justify-center text-2xl font-bold mx-auto mb-3 shadow-lg">
              A
            </div>
            <h1 className="text-2xl font-[family-name:var(--font-merriweather)] font-bold text-[#0A1628]">
              This Is Abd-ur-Rahman
            </h1>
            <p className="text-gray-500 mt-2 text-xs font-bold uppercase tracking-widest">
              Student Portal
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                placeholder="student@university.edu"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#38BDF8] text-gray-900 transition-all placeholder-gray-400 backdrop-blur-sm"
                placeholder="••••••••"
                required
              />
            </div>

            {message && (
              <p className="text-red-600 text-sm text-center bg-red-50/80 p-3 rounded-lg border border-red-200 font-medium backdrop-blur-sm">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 mt-2 shadow-md"
            >
              {loading ? "Authenticating..." : "Access System"}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}