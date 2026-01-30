/*
  # Add Time Settings to Barbershop Settings

  1. Changes
    - Add opening_time column (time when barbershop opens)
    - Add closing_time column (time when barbershop closes)
    - Add slot_duration column (duration of each appointment slot in minutes)

  2. Default Values
    - opening_time: 09:00 (9 AM)
    - closing_time: 19:00 (7 PM)
    - slot_duration: 30 minutes
*/

-- Add columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'barbershop_settings' AND column_name = 'opening_time'
  ) THEN
    ALTER TABLE barbershop_settings ADD COLUMN opening_time TEXT DEFAULT '09:00';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'barbershop_settings' AND column_name = 'closing_time'
  ) THEN
    ALTER TABLE barbershop_settings ADD COLUMN closing_time TEXT DEFAULT '19:00';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'barbershop_settings' AND column_name = 'slot_duration'
  ) THEN
    ALTER TABLE barbershop_settings ADD COLUMN slot_duration INTEGER DEFAULT 30;
  END IF;
END $$;

-- Update existing row if it exists
UPDATE barbershop_settings 
SET 
  opening_time = COALESCE(opening_time, '09:00'),
  closing_time = COALESCE(closing_time, '19:00'),
  slot_duration = COALESCE(slot_duration, 30)
WHERE opening_time IS NULL OR closing_time IS NULL OR slot_duration IS NULL;
