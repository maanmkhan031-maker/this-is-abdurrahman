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
  
  const supabase = createClient();
  const router = useRouter();

  // ANTI-CHEAT: Copy, Right-Click, Tab-Switch Block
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

  const generateQuiz = async () => {
    if (!topic) return alert("Please enter a topic first");
    setLoading(true);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 second timeout

      const res = await fetch("/api/quiz", {
        method: "POST",
        body: JSON.stringify({ topic, level: 3 }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      const data = await res.json();
      if (data.success) {
        setQuestions(data.questions);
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
    if (selectedIndex === questions[currentQ].correct) {
      newScore = score + 1;
      setScore(newScore);
    }

    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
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

  if (loading) return <div className="min-h-screen bg-[#0A1628] text-white flex items-center justify-center">AI is generating your test... 🤖</div>;

  return (
    <div className="min-h-screen bg-[#0A1628] text-white flex flex-col items-center justify-center p-4">
      
      {/* Topic Input Screen */}
      {questions.length === 0 && !finished && (
        <div className="bg-[#111f36] p-8 rounded-2xl border border-blue-900/50 w-full max-w-md">
          <h2 className="text-2xl font-bold mb-4">AI Verification Test</h2>
          <p className="text-gray-400 mb-4 text-sm">Enter the topic you just studied to prove your knowledge.</p>
          <input 
            type="text" 
            placeholder="e.g., React Hooks" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-4 py-3 bg-[#0A1628] border border-blue-900/50 rounded-lg mb-4 text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={generateQuiz} className="w-full py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-500">
            Generate Quiz
          </button>
        </div>
      )}

      {/* Questions Screen */}
      {questions.length > 0 && !finished && (
        <div className="bg-[#111f36] p-8 rounded-2xl border border-blue-900/50 w-full max-w-xl">
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-blue-400 font-bold">Question {currentQ + 1} of {questions.length}</p>
            <p className="text-sm text-gray-400">Be Honest.</p>
          </div>
          <h2 className="text-xl font-bold mb-6">{questions[currentQ].question}</h2>
          <div className="space-y-3">
            {questions[currentQ].options.map((option: string, index: number) => (
              <button 
                key={index}
                onClick={() => handleAnswer(index)}
                className="w-full text-left px-5 py-3 bg-[#0A1628] border border-blue-900/50 rounded-lg hover:bg-blue-900/30 hover:border-blue-500 transition-colors"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result Screen */}
      {finished && (
        <div className="bg-[#111f36] p-10 rounded-2xl border border-blue-900/50 w-full max-w-md text-center">
          <h2 className="text-3xl font-bold mb-4">Test Completed!</h2>
          <p className="text-gray-400 mb-6">You scored {score} out of {questions.length}</p>
          
          <div className={`text-2xl font-bold mb-8 ${score >= 2 ? 'text-emerald-400' : 'text-red-400'}`}>
            {score === 3 ? "✅ Fully Verified" : score === 2 ? "⚠️ Partially Verified" : "❌ Verification Failed"}
          </div>

          {saving && <p className="text-blue-400 mb-4 animate-pulse">Saving to database...</p>}

          <button onClick={() => router.push("/dashboard")} className="w-full py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-500">
            Back to Dashboard
          </button>
        </div>
      )}

    </div>
  );
}