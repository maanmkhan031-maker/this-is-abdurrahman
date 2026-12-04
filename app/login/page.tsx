"use client";

import { useState, useEffect } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  const supabase = createClient();
  const router = useRouter();

  // Theme Toggle Logic
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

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
    <div className={`min-h-screen relative flex flex-col font-[family-name:var(--font-source-sans)] overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#0A1628]' : 'bg-slate-100'}`}>
      
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ 
          backgroundImage: "url('/login-bg.png')", 
        }}
      >
        <div className={`absolute inset-0 transition-colors duration-500 ${isDarkMode ? 'bg-[#0A1628]/80' : 'bg-white/80 backdrop-blur-sm'}`}></div>
      </div>

      {/* Top Header */}
      <header className={`relative z-10 w-full px-6 py-4 flex justify-between items-center backdrop-blur-md border-b transition-colors duration-500 ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-white/40 border-gray-200'}`}>
        <div className="flex items-center gap-4">
          {/* Profile Picture with Name */}
          <img 
            src="/profile.jpg" 
            alt="Abd-ur-Rahman" 
            className="w-12 h-12 rounded-full border-2 border-red-500 object-cover shadow-lg"
          />
          <div>
            <h1 className={`font-bold text-base tracking-wide transition-colors ${isDarkMode ? 'text-white' : 'text-[#0A1628]'}`}>
              This Is Abd-ur-Rahman
            </h1>
            <p className={`text-xs transition-colors ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Student Dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className={`flex items-center gap-4 text-sm font-medium transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <button className="hover:text-red-500 transition-colors">Monthly Report</button>
            <span className="opacity-30">|</span>
            <button className="hover:text-red-500 transition-colors">My Skills</button>
            <span className="opacity-30">|</span>
            <button className="text-red-500 hover:text-red-600 transition-colors flex items-center gap-1">
              Logout <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </nav>

          {/* Light/Dark Mode Toggle Button */}
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-white/10 text-yellow-400 hover:bg-white/20' : 'bg-black/5 text-slate-700 hover:bg-black/10'}`}
            title="Toggle Light/Dark Mode"
          >
            {isDarkMode ? (
              // Sun Icon (for light mode)
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            ) : (
              // Moon Icon (for dark mode)
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Login Area */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        
        <div className="w-full max-w-md">
          
          {/* Login Card */}
          <div className={`backdrop-blur-2xl border shadow-[0_0_50px_rgba(0,0,0,0.3)] p-8 md:p-10 rounded-[2rem] relative overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#0A1628]/80 border-white/10' : 'bg-white/80 border-gray-200'}`}>
            
            {/* Glowing Effects inside card */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="text-center mb-8 relative z-10">
              <h2 className={`text-3xl font-[family-name:var(--font-merriweather)] font-bold leading-relaxed mb-4 transition-colors ${isDarkMode ? 'text-white' : 'text-[#0A1628]'}`}>
                بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
              </h2>
              <p className={`text-xl font-[family-name:var(--font-merriweather)] font-bold mb-2 transition-colors ${isDarkMode ? 'text-white' : 'text-[#0A1628]'}`}>
                وَقُل رَّبِّ زِدْنِي عِلْمًا
              </p>
              <p className={`text-xs mb-6 transition-colors ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                "Aur kaho: Aye mere Rab! Mere ilm mein izafa farma." (Surah Taha: 114)
              </p>

              <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path></svg>
              </div>
              <h1 className={`text-2xl font-[family-name:var(--font-merriweather)] font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-[#0A1628]'}`}>
                This Is Abd-ur-Rahman
              </h1>
              <p className={`text-[10px] font-semibold uppercase tracking-widest mt-1 transition-colors ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Student Portal
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 relative z-10">
              <div>
                <label className={`block text-sm font-semibold mb-1 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-all placeholder-gray-500 pl-10 ${isDarkMode ? 'bg-white/90 border-transparent text-gray-900' : 'bg-slate-50 border-gray-300 text-gray-900'}`}
                    placeholder="student@university.edu"
                    required
                  />
                  <svg className="w-5 h-5 text-gray-500 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-1 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-all placeholder-gray-500 pl-10 ${isDarkMode ? 'bg-white/90 border-transparent text-gray-900' : 'bg-slate-50 border-gray-300 text-gray-900'}`}
                    placeholder="••••••••"
                    required
                  />
                  <svg className="w-5 h-5 text-gray-500 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
              </div>

              {message && (
                <p className="text-red-400 text-sm text-center bg-red-900/30 p-2 rounded-lg border border-red-500/30 font-medium">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white rounded-lg font-bold tracking-wide transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
              >
                {loading ? "Authenticating..." : "Access System"} 
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}