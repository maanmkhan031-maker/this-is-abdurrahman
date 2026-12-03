import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/utils/supabase-server';

export async function POST(req: NextRequest) {
  try {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { logId, topic, level } = await req.json();
    if (!logId || !topic) {
      return NextResponse.json({ error: 'logId and topic required' }, { status: 400 });
    }

    // Check karein ke log isi user ka hai
    const { data: log } = await supabase
      .from('daily_logs')
      .select('id, user_id, what_learned')
      .eq('id', logId)
      .eq('user_id', user.id)
      .single();

    if (!log) {
      return NextResponse.json({ error: 'Log not found' }, { status: 404 });
    }

    // AI Prompt - Yahan hum user ke diye gaye topic ko use kar rahe hain
    const prompt = `You are a strict instructor verifying a student's learning claim.
The student claims to have studied: "${topic}"
Their skill level is: ${level || 2}/5 (1=beginner, 5=expert)

Generate EXACTLY 3 multiple-choice questions to verify understanding of "${topic}".
Rules:
- Specific to the claimed topic "${topic}"
- Match difficulty to level
- 4 options, exactly 1 correct
- Answerable in 10-15 seconds

Return ONLY valid JSON, no markdown, no explanation:
{"questions":[{"question":"...","options":["A","B","C","D"],"correct":0}]}`;

    const aiRes = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
    });

    if (!aiRes.ok) {
      return NextResponse.json({ error: 'AI service failed' }, { status: 502 });
    }

    const aiData = await aiRes.json();
    let rawText = aiData.choices?.[0]?.message?.content || '';

    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        return NextResponse.json({ error: 'AI returned invalid format' }, { status: 502 });
      }
      parsed = JSON.parse(match[0]);
    }

    const questions = parsed.questions;
    if (!Array.isArray(questions) || questions.length !== 3) {
      return NextResponse.json({ error: 'AI returned wrong number of questions' }, { status: 502 });
    }

    for (const q of questions) {
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 ||
          typeof q.correct !== 'number' || q.correct < 0 || q.correct > 3) {
        return NextResponse.json({ error: 'AI returned malformed question' }, { status: 502 });
      }
    }

    const admin = getSupabaseAdmin();
    const { data: quiz, error: insertError } = await admin
      .from('verification_quizzes')
      .insert({
        user_id: user.id,
        log_id: logId,
        questions: questions,
        status: 'pending',
        total_questions: 3,
        cheat_flags: 0,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      return NextResponse.json({ error: 'Failed to save quiz' }, { status: 500 });
    }

    const sanitized = questions.map((q: any) => ({
      question: q.question,
      options: q.options,
    }));

    return NextResponse.json({
      quizId: quiz.id,
      questions: sanitized,
    });

  } catch (err: any) {
    console.error('Generate quiz error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}