"use client";

import { useState, useEffect } from "react";
import { createClient } from "../../utils/supabase";
import { useRouter } from "next/navigation";

export default function QuizPage() {
  const [topic, setTopic] = useState("");
  const [quizId, setQuizId] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("");
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  
  const [timeLeft, setTimeLeft] = useState(12);
  
  const supabase = createClient();
  const router = useRouter();

  // ANTI-CHEAT
  useEffect(() => {
    if (!quizId) return;

    const sendFlag = async () => {
      await fetch('/api/quiz/flag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizId }),
      }).catch(() => {});
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      sendFlag();
      alert("Cheating detected: Copy is disabled and logged!");
    };
    
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    
    const handleVisibilityChange = () => {
      if (document.hidden) {
        sendFlag();
        alert("Warning: Tab switching is not allowed! This has been logged.");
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
  }, [quizId]);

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
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Ab hum date check nahi karenge, balke user ka LATEST log uthayenge
    const { data: logs, error } = await supabase
      .from("daily_logs")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error || !logs || logs.length === 0) {
      alert("No logs found. Please fill the form first.");
      return router.push("/add-log");
    }

    const latestLogId = logs[0].id;

    setLoading(true);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); 

      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        body: JSON.stringify({ logId: latestLogId, topic, level: 3 }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      const data = await res.json();
      if (data.questions) {
        setQuestions(data.questions);
        setQuizId(data.quizId);
        setUserAnswers([]);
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
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentQ] = selectedIndex;
    setUserAnswers(updatedAnswers);

    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setTimeLeft(12); 
    } else {
      setFinished(true);
      await submitQuiz(updatedAnswers);
    }
  };

  const submitQuiz = async (finalAnswers: number[]) => {
    setSaving(true);
    try {
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: quizId,
          answers: finalAnswers,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert('Submit fail: ' + err.error);
        return;
      }

      const result = await res.json();
      setScore(result.score);
      setStatus(result.status);
    } catch (err) {
      alert('Network error');
    } finally {
      setSaving(false);
    }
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
      
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-200/50 rounded-full blur-[100px] z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-200/50 rounded-full blur-[100px] z-0"></div>

      <div className="w-full max-w-xl relative z-10">
        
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

        {finished && (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-10 rounded-2xl text-center">
            <h2 className="text-3xl font-[family-name:var(--font-merriweather)] font-bold mb-4 text-[#0A1628]">Test Completed!</h2>
            <p className="text-gray-600 mb-6 font-medium">You scored {score} out of {questions.length}</p>
            
            <div className={`text-2xl font-bold mb-8 ${status === 'verified' ? 'text-emerald-600' : status === 'partial' ? 'text-yellow-600' : 'text-red-600'}`}>
              {status === 'verified' ? "✅ Fully Verified" : status === 'partial' ? "⚠️ Partially Verified" : "❌ Verification Failed"}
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