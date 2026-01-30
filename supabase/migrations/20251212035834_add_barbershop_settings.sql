/*
  # Add Barbershop Settings Table

  1. New Tables
    - `barbershop_settings`
      - `id` (uuid, primary key)
      - `accepting_bookings` (boolean) - Controls if new bookings are allowed
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `barbershop_settings` table
    - Add policy for anyone to read settings (needed to check booking status)
    - Add policy for admins to update settings
  
  3. Data
    - Insert default settings with accepting_bookings = true
*/

CREATE TABLE IF NOT EXISTS barbershop_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  accepting_bookings boolean DEFAULT true NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE barbershop_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view settings"
  ON barbershop_settings
  FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can update settings"
  ON barbershop_settings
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

INSERT INTO barbershop_settings (accepting_bookings)
VALUES (true)
ON CONFLICT DO NOTHING;