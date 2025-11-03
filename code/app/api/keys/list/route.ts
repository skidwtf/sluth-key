import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const used = searchParams.get("used")

    const supabase = await createClient()

    let query = supabase.from("keys").select("*").order("created_at", { ascending: false }).limit(limit)

    // Filter by used status if specified
    if (used !== null) {
      query = query.eq("used", used === "true")
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      keys: data,
      count: data.length,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
