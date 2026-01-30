/*
  # Add Blocked Time Slots Table

  1. New Tables
    - `blocked_time_slots`
      - `id` (uuid, primary key)
      - `blocked_date` (date) - The date for the blocked time slot
      - `start_time` (time) - Start time of the blocked period
      - `end_time` (time) - End time of the blocked period
      - `reason` (text, optional) - Reason for blocking (e.g., "Almoço", "Manutenção")
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `blocked_time_slots` table
    - Add policy for admins to manage blocked time slots
    - Add policy for authenticated users to view blocked time slots
    
  3. Important Notes
    - Only admins can create, update, or delete blocked time slots
    - All authenticated users can view blocked time slots to prevent booking
    - Blocked times are inclusive (e.g., 12:00-13:00 blocks both 12:00 and 13:00)
*/

-- Create blocked_time_slots table
CREATE TABLE IF NOT EXISTS blocked_time_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blocked_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  reason text DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_blocked_time_slots_date ON blocked_time_slots(blocked_date);

-- Enable RLS
ALTER TABLE blocked_time_slots ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can manage all blocked time slots
CREATE POLICY "Admins can manage blocked time slots"
  ON blocked_time_slots
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Policy: All authenticated users can view blocked time slots
CREATE POLICY "Users can view blocked time slots"
  ON blocked_time_slots
  FOR SELECT
  TO authenticated
  USING (true);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_blocked_time_slots_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blocked_time_slots_updated_at
  BEFORE UPDATE ON blocked_time_slots
  FOR EACH ROW
  EXECUTE FUNCTION update_blocked_time_slots_updated_at();