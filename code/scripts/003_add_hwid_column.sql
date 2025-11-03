-- Add HWID column to keys table for hardware binding
ALTER TABLE keys ADD COLUMN IF NOT EXISTS hwid VARCHAR(64) DEFAULT NULL;

-- Add index for faster HWID lookups
CREATE INDEX IF NOT EXISTS idx_keys_hwid ON keys(hwid);

-- Add last_used timestamp to track when key was last validated
ALTER TABLE keys ADD COLUMN IF NOT EXISTS last_used TIMESTAMPTZ DEFAULT NULL;
