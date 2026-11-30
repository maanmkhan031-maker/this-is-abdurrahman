"use client";

import { useState, useEffect } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function QuizPage() {
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [timeLeft, setTimeLeft] = useState(12);
  
  const supabase = createClient();
  const router = useRouter();

  // ANTI-CHEAT
  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      alert("Cheating detected: Copy is disabled!");
    };
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleVisibilityChange = () => {
      if (document.hidden) {
        alert("Warning: Tab switching is not allowed during the test!");
      }
    };

    document.addEventListener("copy", handleCopy);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // TIMER LOGIC
  useEffect(() => {
    if (questions.length > 0 && !finished && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && questions.length > 0 && !finished) {
      handleAnswer(-1); 
    }
  }, [timeLeft, questions, finished]);

  const generateQuiz = async () => {
    if (!topic) return alert("Please enter a topic first");
    setLoading(true);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); 

      const res = await fetch("/api/quiz", {
        method: "POST",
        body: JSON.stringify({ topic, level: 3 }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      const data = await res.json();
      if (data.success) {
        setQuestions(data.questions);
        setTimeLeft(12); 
      } else {
        alert("AI Error: " + (data.error || "Try again."));
      }
    } catch (err: any) {
      alert("Connection Timeout: AI is taking too long. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (selectedIndex: number) => {
    let newScore = score;
    if (selectedIndex !== -1 && selectedIndex === questions[currentQ].correct) {
      newScore = score + 1;
      setScore(newScore);
    }

    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setTimeLeft(12); 
    } else {
      setFinished(true);
      await saveResult(newScore);
    }
  };

  const saveResult = async (finalScore: number) => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      let status = "failed";
      if (finalScore === 3) status = "verified";
      else if (finalScore === 2) status = "partial";

      const today = new Date().toISOString().split("T")[0];
      
      await supabase
        .from("daily_logs")
        .update({ verification_status: status })
        .eq("user_id", user.id)
        .eq("log_date", today);
        
      await supabase.from("verification_quizzes").insert({
        user_id: user.id,
        log_id: crypto.randomUUID(),
        questions: questions,
        score: finalScore,
        status: status
      });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] font-[family-name:var(--font-source-sans)] relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>
        <div className="relative z-10 text-[#0A1628] font-bold text-xl font-[family-name:var(--font-merriweather)] animate-pulse">
          AI is generating your test... 🤖
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 md:p-8 font-[family-name:var(--font-source-sans)] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-xl relative z-10">
        
        {/* Topic Input Screen */}
        {questions.length === 0 && !finished && (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8 md:p-10 rounded-2xl">
            <h2 className="text-2xl font-[family-name:var(--font-merriweather)] font-bold mb-4 text-[#0A1628] text-center">AI Verification Test</h2>
            <p className="text-gray-600 mb-6 text-sm text-center">Enter the topic you just studied to prove your knowledge.</p>
            <input 
              type="text" 
              placeholder="e.g., React Hooks" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-3 bg-white/50 border border-white/80 rounded-lg mb-6 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#38BDF8] transition-all backdrop-blur-sm"
            />
            <button onClick={generateQuiz} className="w-full py-3 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-bold transition-colors shadow-md">
              Generate Quiz
            </button>
          </div>
        )}

        {/* Questions Screen */}
        {questions.length > 0 && !finished && (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-8 md:p-10 rounded-2xl">
            <div className="flex justify-between items-center mb-6 border-b border-white/60 pb-4">
              <p className="text-sm font-bold text-[#0A1628]">Question {currentQ + 1} of {questions.length}</p>
              <div className={`px-3 py-1 rounded-full font-bold text-sm border ${timeLeft <= 3 ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-white/50 text-[#0A1628] border-white/80'}`}>
                ⏱️ {timeLeft}s
              </div>
            </div>
            <h2 className="text-xl font-bold mb-6 text-gray-900">{questions[currentQ].question}</h2>
            <div className="space-y-3">
              {questions[currentQ].options.map((option: string, index: number) => (
                <button 
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className="w-full text-left px-5 py-4 bg-white/50 border border-white/80 rounded-xl hover:bg-white/80 hover:border-[#38BDF8] transition-all text-gray-800 font-medium backdrop-blur-sm"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Result Screen */}
        {finished && (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-10 rounded-2xl text-center">
            <h2 className="text-3xl font-[family-name:var(--font-merriweather)] font-bold mb-4 text-[#0A1628]">Test Completed!</h2>
            <p className="text-gray-600 mb-6 font-medium">You scored {score} out of {questions.length}</p>
            
            <div className={`text-2xl font-bold mb-8 ${score >= 2 ? 'text-emerald-600' : 'text-red-600'}`}>
              {score === 3 ? "✅ Fully Verified" : score === 2 ? "⚠️ Partially Verified" : "❌ Verification Failed"}
            </div>

            {saving && <p className="text-[#0A1628] mb-4 animate-pulse font-bold">Saving to database...</p>}

            <button onClick={() => router.push("/dashboard")} className="w-full py-3 bg-[#0A1628] hover:bg-[#1E293B] text-white rounded-lg font-bold transition-colors shadow-md">
              Back to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
}