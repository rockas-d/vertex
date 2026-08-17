import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LIMITS } from "@/lib/constants";
import type { Visualization, VisualizationUpdate } from "@/lib/supabase/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("visualizations")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Visualization not found" }, { status: 404 });
  }

  const visualization = data as Visualization;
  
  if (!visualization.is_public && (!user || visualization.user_id !== user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ data: visualization });
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("visualizations")
    .select("user_id")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Visualization not found" }, { status: 404 });
  }

  const existingViz = existing as Pick<Visualization, "user_id">;
  if (existingViz.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, equation, visualization_type, parameters, settings, is_public } = body;

  if (equation && equation.length > LIMITS.EQUATION_MAX_LENGTH) {
    return NextResponse.json(
      { error: `Equation exceeds maximum length of ${LIMITS.EQUATION_MAX_LENGTH}` },
      { status: 422 }
    );
  }

  const updateData: VisualizationUpdate = {};
  if (title !== undefined) updateData.title = title;
  if (equation !== undefined) updateData.equation = equation;
  if (visualization_type !== undefined) updateData.visualization_type = visualization_type;
  if (parameters !== undefined) updateData.parameters = parameters;
  if (settings !== undefined) updateData.settings = settings;
  if (is_public !== undefined) updateData.is_public = is_public;

  const { data, error } = await supabase
    .from("visualizations")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("visualizations")
    .select("user_id")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Visualization not found" }, { status: 404 });
  }

  const existingViz = existing as Pick<Visualization, "user_id">;
  if (existingViz.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("visualizations")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
