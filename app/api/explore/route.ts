import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = (page - 1) * limit;
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "";

  let query = supabase
    .from("visualizations")
    .select("id, title, equation, visualization_type, created_at, user_id", { count: "exact" })
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(`title.ilike.%${search}%,equation.ilike.%${search}%`);
  }

  if (type) {
    query = query.eq("visualization_type", type);
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const vizData = data || [];
  
  const userIds = [...new Set(vizData.map(v => v.user_id))];
  const { data: profilesData } = await supabase
    .from("profiles")
    .select("id, username")
    .in("id", userIds);

  const profilesMap = new Map(profilesData?.map(p => [p.id, p]) || []);

  const enrichedData = vizData.map(viz => ({
    ...viz,
    profiles: profilesMap.get(viz.user_id) || null,
  }));

  return NextResponse.json({
    data: enrichedData,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}
