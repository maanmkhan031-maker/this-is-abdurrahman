import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/utils/supabase-server';

export async function POST(req: NextRequest) {
  try {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { quizId, answers } = await req.json();

    if (!quizId || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'quizId and answers required' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    const { data: quiz, error } = await admin
      .from('verification_quizzes')
      .select('*')
      .eq('id', quizId)
      .eq('user_id', user.id)
      .single();

    if (error || !quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    if (quiz.status !== 'pending') {
      return NextResponse.json({ error: 'Quiz already submitted' }, { status: 400 });
    }

    const questions = quiz.questions as Array<{ correct: number }>;
    let score = 0;
    const detail = questions.map((q, idx) => {
      const userAns = answers[idx];
      const isCorrect = userAns === q.correct;
      if (isCorrect) score++;
      return { index: idx, userAnswer: userAns, correctAnswer: q.correct, isCorrect };
    });

    const cheatFlags = quiz.cheat_flags || 0;
    let status: string;
    if (cheatFlags >= 2) {
      status = 'failed';
    } else if (score === 3) {
      status = 'verified';
    } else if (score === 2) {
      status = 'partial';
    } else {
      status = 'failed';
    }

    await admin
      .from('verification_quizzes')
      .update({
        status,
        score,
        completed_at: new Date().toISOString(),
      })
      .eq('id', quizId);

    await admin
      .from('daily_logs')
      .update({ verification_status: status })
      .eq('id', quiz.log_id);

    return NextResponse.json({
      score,
      total: 3,
      status,
      cheatFlags,
      detail,
    });

  } catch (err: any) {
    console.error('Submit quiz error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}