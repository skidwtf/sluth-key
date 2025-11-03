import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { key, hwid } = await request.json()

    if (!key) {
      return NextResponse.json({ error: "Key is required" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase.from("keys").select("*").eq("key_value", key)

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        valid: false,
        expired: false,
        used: false,
        hwidMismatch: false,
        message: "Key not found",
      })
    }

    const keyData = data[0]

    // Check if key is expired
    const isExpired = keyData.expiry_date ? new Date(keyData.expiry_date) < new Date() : false

    if (isExpired) {
      return NextResponse.json({
        valid: true,
        expired: true,
        used: keyData.used,
        hwidMismatch: false,
        expiry_date: keyData.expiry_date,
      })
    }

    if (hwid) {
      // If key has no HWID, bind it to this hardware (first use)
      if (!keyData.hwid) {
        const { error: updateError } = await supabase
          .from("keys")
          .update({ hwid, last_used: new Date().toISOString() })
          .eq("key_value", key)

        if (updateError) {
          console.error("[v0] Error binding HWID:", updateError)
        }

        return NextResponse.json({
          valid: true,
          expired: false,
          used: keyData.used,
          hwidMismatch: false,
          created_at: keyData.created_at,
          expiry_date: keyData.expiry_date,
          duration_days: keyData.duration_days,
          hwid_bound: true,
        })
      }

      // If HWID doesn't match, return mismatch error
      if (keyData.hwid !== hwid) {
        return NextResponse.json({
          valid: true,
          expired: false,
          used: keyData.used,
          hwidMismatch: true,
          message: "Key is bound to different hardware",
        })
      }

      // Update last_used timestamp for valid HWID match
      await supabase.from("keys").update({ last_used: new Date().toISOString() }).eq("key_value", key)
    }

    return NextResponse.json({
      valid: true,
      used: keyData.used,
      expired: false,
      hwidMismatch: false,
      created_at: keyData.created_at,
      expiry_date: keyData.expiry_date,
      duration_days: keyData.duration_days,
      used_at: keyData.used_at,
      last_used: keyData.last_used,
    })
  } catch (error) {
    console.error("[v0] Validation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
