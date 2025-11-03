// Generate a random key in format: fent-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}
export function generateKey(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"

  const generateSegment = () => {
    let segment = ""
    for (let i = 0; i < 4; i++) {
      segment += chars[Math.floor(Math.random() * chars.length)]
    }
    return segment
  }

  return `fent-${generateSegment()}-${generateSegment()}-${generateSegment()}`
}
