/*
  # Add delete policies for appointments

  1. Changes
    - Add DELETE policy for appointments (admins only)
    - Add DELETE policy for appointment_services (admins only)
    - Add UPDATE policy for appointment_services (admins only)

  2. Security
    - Only admins can delete appointments
    - Only admins can delete appointment_services
    - Only admins can update appointment_services
*/

-- Delete policies for appointments
CREATE POLICY "Admins can delete appointments"
  ON appointments
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Delete policies for appointment_services
CREATE POLICY "Admins can delete appointment services"
  ON appointment_services
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Update policies for appointment_services
CREATE POLICY "Admins can update appointment services"
  ON appointment_services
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
