/*
  # Add Payment Tracking to Appointments

  1. Changes to `appointments` table
    - Add `status` column (pending, completed, cancelled) - tracks appointment lifecycle
    - Add `payment_method` column (pix, cash, null) - tracks how customer paid
    - Add `completed_at` column (timestamptz) - tracks when service was completed
    - Add default value for status as 'pending'

  2. Security
    - Update existing RLS policies to work with new columns
    - Only admins can mark appointments as completed
    - Only admins can set payment method

  3. Notes
    - This migration is safe to run multiple times (uses IF NOT EXISTS checks)
    - Existing appointments will default to 'pending' status
    - Payment method is optional until appointment is marked as completed
*/

-- Add status column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'status'
  ) THEN
    ALTER TABLE appointments ADD COLUMN status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled'));
  END IF;
END $$;

-- Add payment_method column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE appointments ADD COLUMN payment_method text CHECK (payment_method IN ('pix', 'cash') OR payment_method IS NULL);
  END IF;
END $$;

-- Add completed_at column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE appointments ADD COLUMN completed_at timestamptz;
  END IF;
END $$;

-- Create index for faster queries on status
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

-- Create index for faster queries on completed_at
CREATE INDEX IF NOT EXISTS idx_appointments_completed_at ON appointments(completed_at);

-- Add policy for admins to update appointment status
DROP POLICY IF EXISTS "Admins can mark appointments as completed" ON appointments;
CREATE POLICY "Admins can mark appointments as completed"
  ON appointments
  FOR UPDATE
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