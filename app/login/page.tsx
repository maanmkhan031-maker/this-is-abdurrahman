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
          backgroundImage: "url('/login-bg.png')", // Aap yahan apni pasandeeda image ka path dalain
        }}
      >
        <div className="absolute inset-0 bg-[#0A1628]/80 backdrop-blur-sm"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        
        {/* Glass Login Card */}
        <div className="bg-[#0A1628]/60 backdrop-blur-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] p-8 md:p-10 rounded-3xl relative overflow-hidden">
          
          {/* Glowing Effects inside card */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center mb-8 relative z-10">
            {/* Bismillah & Ayat */}
            <h2 className="text-2xl text-[#E2E8F0] font-[family-name:var(--font-merriweather)] font-bold leading-relaxed mb-4">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </h2>
            <p className="text-white text-xl font-[family-name:var(--font-merriweather)] font-bold mb-1">
              وَقُل رَّبِّ زِدْنِي عِلْمًا
            </p>
            <p className="text-gray-400 text-xs mb-6">
              "Aur kaho: Aye mere Rab! Mere ilm mein izafa farma." (Surah Taha: 114)
            </p>

            {/* Logo / Title */}
            <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-[0_0_20px_rgba(220,38,38,0.5)]">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path></svg>
            </div>
            <h1 className="text-2xl font-[family-name:var(--font-merriweather)] font-bold text-white">
              This Is Abd-ur-Rahman
            </h1>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mt-1">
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
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-white transition-all placeholder-gray-500 pl-10"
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
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-white transition-all placeholder-gray-500 pl-10"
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
              className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white rounded-xl font-bold tracking-wide transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] disabled:opacity-50 mt-2"
            >
              {loading ? "Authenticating..." : "Access System ➔"}
            </button>
          </form>

          <div className="mt-6 text-center relative z-10">
            <span className="text-gray-500 text-sm">OR</span>
            <button onClick={() => router.push("/dashboard")} className="w-full mt-4 py-3 px-4 bg-transparent border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-white/5 transition-colors flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
              Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}