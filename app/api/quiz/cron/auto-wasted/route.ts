import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPakistanDate } from "@/utils/date";

export async function GET(req: NextRequest) {
  try {
    // 1. Security Check: URL Parameter + Header (Dono check)
    const { searchParams } = new URL(req.url);
    const keyParam = searchParams.get('key');
    const authHeader = req.headers.get('authorization');

    const secret = 'my_super_secret_key_123';
    
    const isUrlValid = keyParam === secret;
    const isHeaderValid = authHeader === `Bearer ${secret}`;

    // Agar dono mein se koi ek bhi sahi hai, to allow karein
    if (!isUrlValid && !isHeaderValid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Supabase Admin Client
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Aaj ki Pakistan date
    const today = getPakistanDate();

    // 4. Users check karein (Profile se)
    const { data: users, error: usersError } = await supabaseAdmin.from("profiles").select("id");
    if (usersError) throw usersError;

    // Agar profiles table khali hai (kyunki single user app hai), to Auth se user uthayen
    let userIds = users?.map(u => u.id) || [];
    
    if (userIds.length === 0) {
      const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
      if (authError) throw authError;
      userIds = authUsers.users.map(u => u.id);
    }

    let wastedCount = 0;

    for (const userId of userIds) {
      // Check karein ke aaj ka log mojood hai ya nahi
      const { data: logs } = await supabaseAdmin
        .from("daily_logs")
        .select("id")
        .eq("user_id", userId)
        .eq("log_date", today);

      // Agar log nahi hai, to wasted day create karein
      if (!logs || logs.length === 0) {
        const { error: insertError } = await supabaseAdmin.from("daily_logs").insert([
          {
            user_id: userId,
            log_date: today,
            status: "wasted",
            waste_reason: "No entry - Auto marked as wasted",
            verification_status: "failed"
          }
        ]);
        
        if (!insertError) wastedCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Processed. ${wastedCount} wasted days auto-marked.` 
    });

  } catch (error: any) {
    console.error("Cron Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}