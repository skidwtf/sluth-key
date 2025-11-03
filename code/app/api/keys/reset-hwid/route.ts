import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Admin endpoint to reset HWID binding for a key
export async function POST(request: Request) {
  try {
    const { key } = await request.json()

    if (!key) {
      return NextResponse.json({ error: "Key is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Reset HWID to NULL to allow rebinding
    const { error } = await supabase.from("keys").update({ hwid: null }).eq("key_value", key)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "HWID unbound from key. Key can now be bound to new hardware.",
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
