import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/utils/supabase-server';

export async function POST(req: NextRequest) {
  try {
    // 1. Auth check (User logged in hai ya nahi)
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Body parse (Frontend se data aaya)
    const { logId, topic, level } = await req.json();
    if (!logId || !topic) {
      return NextResponse.json({ error: 'logId and topic required' }, { status: 400 });
    }

    // 3. Check karein ke log isi user ka hai
    const { data: log } = await supabase
      .from('daily_logs')
      .select('id, user_id, what_learned')
      .eq('id', logId)
      .eq('user_id', user.id)
      .single();

    if (!log) {
      return NextResponse.json({ error: 'Log not found' }, { status: 404 });
    }

    // 4. AI Prompt
    const prompt = `You are a cybersecurity instructor verifying a student's learning claim.
Topic: "${topic}"
Student level: ${level || 2}/5 (1=beginner, 5=expert)

Generate EXACTLY 3 multiple-choice questions to verify understanding.
Rules:
- Specific to the claimed topic
- Match difficulty to level
- 4 options, exactly 1 correct
- Answerable in 10-15 seconds

Return ONLY valid JSON, no markdown, no explanation:
{"questions":[{"question":"...","options":["A","B","C","D"],"correct":0}]}`;

    // 5. AI Call (Pollinations)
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

    // 6. Markdown saaf karein
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    // 7. JSON parse karein (fallback ke sath)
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

    // 8. Har sawal ko validate karein
    for (const q of questions) {
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 ||
          typeof q.correct !== 'number' || q.correct < 0 || q.correct > 3) {
        return NextResponse.json({ error: 'AI returned malformed question' }, { status: 502 });
      }
    }

    // 9. Database mein save karein (SAHI JAWABON KE SATH) - Admin client
    const admin = getSupabaseAdmin();
    const { data: quiz, error: insertError } = await admin
      .from('verification_quizzes')
      .insert({
        user_id: user.id,
        log_id: logId,
        questions: questions, // Yahan sahi jawab bhi save ho rahe hain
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

    // 10. Frontend ko sirf sawal bhejein (BINA SAHI JAWAB KE)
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