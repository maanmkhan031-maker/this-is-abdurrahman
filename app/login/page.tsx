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
    <div className="min-h-screen relative flex items-center justify-center p-4 md:p-8 font-[family-name:var(--font-source-sans)] overflow-hidden">
      
      {/* Background Image with Dark Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ 
          backgroundImage: "url('/login-bg.png')", 
        }}
      >
        <div className="absolute inset-0 bg-[#0A1628]/70 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        
        {/* Glass Login Card */}
        <div className="bg-[#0A1628]/80 backdrop-blur-xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] p-8 md:p-10 rounded-3xl relative overflow-hidden">
          
          {/* Glowing Effects inside card */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center mb-8 relative z-10">
            {/* Bismillah & Ayat */}
            <h2 className="text-3xl text-white font-[family-name:var(--font-merriweather)] font-bold leading-relaxed mb-4">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </h2>
            <p className="text-white text-2xl font-[family-name:var(--font-merriweather)] font-bold mb-2">
              وَقُل رَّبِّ زِدْنِي عِلْمًا
            </p>
            <p className="text-gray-400 text-xs mb-6">
              "Aur kaho: Aye mere Rab! Mere ilm mein izafa farma." (Surah Taha: 114)
            </p>

            {/* Logo / Title */}
            <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-900 rounded-xl flex items-center justify-center text-white mx-auto mb-4 shadow-[0_0_20px_rgba(220,38,38,0.5)]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path></svg>
            </div>
            <h1 className="text-2xl font-[family-name:var(--font-merriweather)] font-bold text-white">
              This Is Abd-ur-Rahman
            </h1>
            <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest mt-1">
              Student Portal
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 relative z-10">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1">Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white/90 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 transition-all placeholder-gray-500 pl-10"
                  placeholder="student@university.edu"
                  required
                />
                <svg className="w-5 h-5 text-gray-500 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white/90 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 transition-all placeholder-gray-500 pl-10"
                  placeholder="••••••••"
                  required
                />
                <svg className="w-5 h-5 text-gray-500 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              </div>
            </div>

            {message && (
              <p className="text-red-400 text-sm text-center bg-red-900/30 p-3 rounded-lg border border-red-500/30 font-medium">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white rounded-lg font-bold tracking-wide transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] disabled:opacity-50 mt-4"
            >
              {loading ? "Authenticating..." : "Access System ➔"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}