import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/utils/supabase-server';
import { daysInMonth } from '@/utils/date';

export async function POST(req: NextRequest) {
  try {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { monthKey } = await req.json();
    if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) {
      return NextResponse.json({ error: 'Invalid monthKey' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();

    // Check karein ke kya report pehle se save hai
    const { data: existing } = await admin
      .from('monthly_reports')
      .select('*')
      .eq('user_id', user.id)
      .eq('month_key', monthKey)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ report: existing, cached: true });
    }

    // Naya data calculate karein
    const start = `${monthKey}-01`;
    const totalDays = daysInMonth(monthKey);
    const end = `${monthKey}-${String(totalDays).padStart(2, '0')}`;

    const { data: logs } = await admin
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('log_date', start)
      .lte('log_date', end);

    const { data: quizzes } = await admin
      .from('verification_quizzes')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', start + 'T00:00:00')
      .lte('created_at', end + 'T23:59:59');

    const studied = (logs || []).filter(l => l.status === 'studied');
    const wasted = (logs || []).filter(l => l.status === 'wasted');
    const verified = (quizzes || []).filter(q => q.status === 'verified');
    const partial = (quizzes || []).filter(q => q.status === 'partial');

    const totalHours = studied.reduce((s, l) => s + Number(l.hours || 0), 0);
    const practicalCount = studied.filter(l => l.practical_work?.trim()).length;
    const noEntryCount = totalDays - (logs?.length || 0);
    const wastedDays = wasted.length + noEntryCount;
    const consistencyPct = Math.round((studied.length / totalDays) * 100);
    const verificationScore = studied.length > 0
      ? Math.round(((verified.length + partial.length * 0.5) / studied.length) * 100)
      : 0;

    // Longest Streak
    const studiedDates = new Set(studied.map(l => l.log_date));
    let longestStreak = 0, current = 0;
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${monthKey}-${String(d).padStart(2, '0')}`;
      if (studiedDates.has(dateStr)) {
        current++;
        longestStreak = Math.max(longestStreak, current);
      } else {
        current = 0;
      }
    }

    // Top Learnings
    const topLearnings = [...new Set(
      studied.map(l => l.what_learned).filter(Boolean)
    )].slice(0, 5);

    // Verdict
    let verdict: string;
    if (consistencyPct >= 80) verdict = 'Excellent';
    else if (consistencyPct >= 60) verdict = 'Good';
    else if (consistencyPct >= 40) verdict = 'Average';
    else verdict = 'Poor';

    // Previous Month Comparison
    const [y, m] = monthKey.split('-').map(Number);
    const prevMonth = m === 1
      ? `${y - 1}-12`
      : `${y}-${String(m - 1).padStart(2, '0')}`;

    const { data: prevReport } = await admin
      .from('monthly_reports')
      .select('*')
      .eq('user_id', user.id)
      .eq('month_key', prevMonth)
      .maybeSingle();

    const comparison = prevReport ? {
      prev_month: prevMonth,
      studied_diff: studied.length - prevReport.studied_days,
      hours_diff: totalHours - Number(prevReport.total_hours),
      consistency_diff: consistencyPct - prevReport.consistency_pct,
      verification_diff: verificationScore - prevReport.verification_score,
    } : null;

    // Save karein
    const { data: report, error } = await admin
      .from('monthly_reports')
      .insert({
        user_id: user.id,
        month_key: monthKey,
        studied_days: studied.length,
        verified_days: verified.length,
        wasted_days: wastedDays,
        total_hours: totalHours,
        practical_count: practicalCount,
        longest_streak: longestStreak,
        consistency_pct: consistencyPct,
        verification_score: verificationScore,
        top_learnings: topLearnings,
        verdict,
        compared_to_last_month: comparison, // <-- YEH SAHI JAGAH HAI
      })
      .select()
      .single();

    if (error) {
      console.error('Insert report error:', error);
      return NextResponse.json({ error: 'Save failed' }, { status: 500 });
    }

    return NextResponse.json({ report, cached: false });
  } catch (err: any) {
    console.error('Report generate error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}