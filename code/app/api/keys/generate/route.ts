import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateKey } from "@/lib/key-generator"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const durationDays = body.duration || 30 // Default to 30 days

    const supabase = await createClient()

    // Generate a unique key
    let key = generateKey()
    let attempts = 0
    const maxAttempts = 10

    // Ensure uniqueness
    while (attempts < maxAttempts) {
      const { data: existing } = await supabase.from("keys").select("key_value").eq("key_value", key)

      if (!existing || existing.length === 0) break

      key = generateKey()
      attempts++
    }

    if (attempts === maxAttempts) {
      return NextResponse.json({ error: "Failed to generate unique key" }, { status: 500 })
    }

    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + durationDays)

    // Insert the key with expiry
    const { data, error } = await supabase
      .from("keys")
      .insert({
        key_value: key,
        expiry_date: expiryDate.toISOString(),
        duration_days: durationDays,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      key: data.key_value,
      id: data.id,
      created_at: data.created_at,
      expiry_date: data.expiry_date,
      duration_days: data.duration_days,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
