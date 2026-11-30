import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: Request) {
  try {
    // Supabase Admin Client (Service Role Key ke sath)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY! // Yeh key ab hum Netlify mein add kar chuke hain
    );

    const today = new Date().toISOString().split("T")[0];

    // Saare users ko check karein
    const { data: users, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
    if (usersError) throw usersError;

    let wastedCount = 0;

    for (const user of users.users) {
      // Check karein ke aaj ka log mojood hai ya nahi
      const { data: logs } = await supabaseAdmin
        .from("daily_logs")
        .select("id")
        .eq("user_id", user.id)
        .eq("log_date", today);

      // Agar log nahi hai, to wasted day create karein
      if (!logs || logs.length === 0) {
        const { error: insertError } = await supabaseAdmin.from("daily_logs").insert([
          {
            user_id: user.id,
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