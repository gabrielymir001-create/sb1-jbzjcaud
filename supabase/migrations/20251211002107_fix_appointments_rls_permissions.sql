/*
  # Fix appointments RLS permissions

  1. Changes
    - Drop existing policies and recreate them with proper permissions
    - Ensure anonymous users can create appointments without checking user_profiles
    - Fix permission denied error for table users

  2. Security
    - Anyone (authenticated or anonymous) can create appointments
    - Users can view their own appointments
    - Admins can view all appointments
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "Anyone can create appointments" ON appointments;
DROP POLICY IF EXISTS "Users can view own appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can view all appointments" ON appointments;
DROP POLICY IF EXISTS "Users can update own appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can update all appointments" ON appointments;
DROP POLICY IF EXISTS "Anyone can create appointment services" ON appointment_services;
DROP POLICY IF EXISTS "Users can view own appointment services" ON appointment_services;
DROP POLICY IF EXISTS "Admins can view all appointment services" ON appointment_services;

-- Appointments policies
CREATE POLICY "Public can create appointments"
  ON appointments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view own appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Authenticated users can update own appointments"
  ON appointments
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update all appointments"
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
  WITH CHECK (true);

-- Appointment services policies
CREATE POLICY "Public can create appointment services"
  ON appointment_services
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view own appointment services"
  ON appointment_services
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = appointment_services.appointment_id
      AND appointments.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all appointment services"
  ON appointment_services
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );
