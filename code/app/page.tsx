"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Copy, Check, Key, Clock, Cpu } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface KeyData {
  id: string
  key_value: string
  created_at: string
  used: boolean
  expiry_date?: string
  duration_days?: number
  hwid?: string
  last_used?: string
}

export default function KeyGenPage() {
  const [key, setKey] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [keys, setKeys] = useState<KeyData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [duration, setDuration] = useState<string>("30")

  useEffect(() => {
    fetchKeys()
  }, [])

  const fetchKeys = async () => {
    try {
      const response = await fetch("/api/keys/list?limit=50&used=false")
      const data = await response.json()
      if (data.success) {
        setKeys(data.keys)
      }
    } catch (error) {
      console.error("Error fetching keys:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateKey = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch("/api/keys/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ duration: Number.parseInt(duration) }),
      })
      const data = await response.json()

      if (data.success) {
        setKey(data.key)
        setCopied(null)
        fetchKeys()
      }
    } catch (error) {
      console.error("Error generating key:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = (keyValue: string) => {
    navigator.clipboard.writeText(keyValue)
    setCopied(keyValue)
    setTimeout(() => setCopied(null), 2000)
  }

  const getExpiryInfo = (keyData: KeyData) => {
    if (!keyData.expiry_date) return null

    const expiryDate = new Date(keyData.expiry_date)
    const now = new Date()
    const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysLeft < 0) return { text: "Expired", color: "text-red-500" }
    if (daysLeft === 0) return { text: "Expires today", color: "text-orange-500" }
    if (daysLeft === 1) return { text: "1 day left", color: "text-yellow-500" }
    return { text: `${daysLeft} days left`, color: "text-muted-foreground" }
  }

  const resetHwid = async (keyValue: string) => {
    try {
      const response = await fetch("/api/keys/reset-hwid", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key: keyValue }),
      })
      const data = await response.json()

      if (data.success) {
        fetchKeys()
        alert("HWID reset successfully. Key can now be bound to new hardware.")
      }
    } catch (error) {
      console.error("Error resetting HWID:", error)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 rounded-[3px] bg-card border-border">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <Key className="w-6 h-6 text-foreground" />
            <h2 className="text-xl font-semibold text-foreground">Slith Key Generator</h2>
          </div>

          {key && (
            <div className="w-full">
              <div className="flex items-center gap-2 bg-muted p-4 rounded-[3px] border border-border">
                <code className="flex-1 font-mono text-sm text-foreground break-all">{key}</code>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => copyToClipboard(key)}
                  className="shrink-0 rounded-[3px]"
                >
                  {copied === key ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          )}

          <div className="w-full flex gap-3">
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger className="w-40 rounded-[3px]">
                <Clock className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-[3px]">
                <SelectItem value="1">1 Day</SelectItem>
                <SelectItem value="7">7 Days</SelectItem>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
                <SelectItem value="180">180 Days</SelectItem>
                <SelectItem value="365">1 Year</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={generateKey} disabled={isGenerating} className="flex-1 rounded-[3px]" size="lg">
              {isGenerating ? "Generating..." : "Generate Key"}
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            <p>Format: fent-xxxx-xxxx-xxxx</p>
          </div>

          {keys.length > 0 && (
            <div className="w-full mt-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Generated Keys ({keys.length})</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {keys.map((keyData) => {
                  const expiryInfo = getExpiryInfo(keyData)
                  return (
                    <div
                      key={keyData.id}
                      className="flex items-center gap-2 bg-muted/50 p-3 rounded-[3px] border border-border/50"
                    >
                      <div className="flex-1 min-w-0">
                        <code className="font-mono text-xs text-foreground/90 break-all block">
                          {keyData.key_value}
                        </code>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          {expiryInfo && (
                            <span className={`text-xs ${expiryInfo.color} flex items-center gap-1`}>
                              <Clock className="w-3 h-3" />
                              {expiryInfo.text}
                              {keyData.duration_days && ` (${keyData.duration_days}d)`}
                            </span>
                          )}
                          {keyData.hwid && (
                            <span className="text-xs text-blue-500 flex items-center gap-1">
                              <Cpu className="w-3 h-3" />
                              HWID: {keyData.hwid.substring(0, 8)}...
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => copyToClipboard(keyData.key_value)}
                          className="shrink-0 rounded-[3px] h-8 w-8"
                        >
                          {copied === keyData.key_value ? (
                            <Check className="w-3 h-3 text-green-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                        {keyData.hwid && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => resetHwid(keyData.key_value)}
                            className="shrink-0 rounded-[3px] h-8 w-8"
                            title="Reset HWID binding"
                          >
                            <Cpu className="w-3 h-3 text-orange-500" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {isLoading && <div className="text-sm text-muted-foreground">Loading keys...</div>}
        </div>
      </Card>
    </div>
  )
}
