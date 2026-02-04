import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LIMITS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from("visualizations")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { count } = await supabase
    .from("visualizations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (count && count >= LIMITS.SAVED_VISUALIZATIONS_MAX) {
    return NextResponse.json(
      { error: `Maximum ${LIMITS.SAVED_VISUALIZATIONS_MAX} visualizations allowed` },
      { status: 422 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, equation, visualization_type, parameters, settings, is_public } = body;

  if (!title || !visualization_type) {
    return NextResponse.json(
      { error: "Missing required fields: title, visualization_type" },
      { status: 422 }
    );
  }

  if (equation && equation.length > LIMITS.EQUATION_MAX_LENGTH) {
    return NextResponse.json(
      { error: `Equation exceeds maximum length of ${LIMITS.EQUATION_MAX_LENGTH}` },
      { status: 422 }
    );
  }

  const { data, error } = await supabase
    .from("visualizations")
    .insert({
      user_id: user.id,
      title,
      equation: equation || null,
      visualization_type,
      parameters: parameters || {},
      settings: settings || {},
      is_public: is_public || false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
