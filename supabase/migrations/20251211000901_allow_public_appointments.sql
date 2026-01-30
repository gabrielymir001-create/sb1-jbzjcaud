/*
  # Allow public appointments

  1. Changes
    - Update RLS policies for `appointments` table to allow public booking
    - Update RLS policies for `appointment_services` table to allow public booking
    - Keep existing authenticated user policies
    - Allow anyone to create appointments (both authenticated and anonymous)

  2. Security
    - Anonymous users can create appointments
    - Users can only view/update their own appointments if authenticated
    - Admins can view/update all appointments
*/

DROP POLICY IF EXISTS "Authenticated users can create appointments" ON appointments;
DROP POLICY IF EXISTS "Users can create appointment services" ON appointment_services;

CREATE POLICY "Anyone can create appointments"
  ON appointments
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can create appointment services"
  ON appointment_services
  FOR INSERT
  TO public
  WITH CHECK (true);