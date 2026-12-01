import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/utils/supabase-server';

export async function POST(req: NextRequest) {
  try {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { quizId } = await req.json();
    if (!quizId) return NextResponse.json({ error: 'quizId required' }, { status: 400 });

    const admin = getSupabaseAdmin();
    const { data: quiz } = await admin
      .from('verification_quizzes')
      .select('cheat_flags, user_id')
      .eq('id', quizId)
      .single();

    if (!quiz || quiz.user_id !== user.id) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const newCount = (quiz.cheat_flags || 0) + 1;

    await admin
      .from('verification_quizzes')
      .update({ cheat_flags: newCount })
      .eq('id', quizId);

    return NextResponse.json({ cheatFlags: newCount });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}