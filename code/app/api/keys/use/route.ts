import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { key, metadata } = await request.json()

    if (!key) {
      return NextResponse.json({ error: "Key is required" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: existingKey, error: fetchError } = await supabase.from("keys").select("*").eq("key_value", key)

    if (fetchError || !existingKey || existingKey.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Key not found",
        },
        { status: 404 },
      )
    }

    const keyRecord = existingKey[0]

    if (keyRecord.used) {
      return NextResponse.json(
        {
          success: false,
          message: "Key already used",
          used_at: keyRecord.used_at,
        },
        { status: 400 },
      )
    }

    // Mark key as used
    const { data, error } = await supabase
      .from("keys")
      .update({
        used: true,
        used_at: new Date().toISOString(),
        metadata: metadata || null,
      })
      .eq("key_value", key)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Key marked as used",
      used_at: data.used_at,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
