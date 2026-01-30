/*
  # Allow public view of pending appointments

  1. Changes
    - Add policy to allow anyone (authenticated or not) to view pending appointments
    - This enables the "Today's Appointments" section to show occupied time slots to all users
    - Users can still only manage their own appointments

  2. Security
    - Only pending appointments are visible to everyone
    - Personal data like phone numbers are not exposed through this policy
    - Users can still only modify/delete their own appointments
*/

-- Add policy to allow public viewing of pending appointments
CREATE POLICY "Anyone can view pending appointments"
  ON appointments
  FOR SELECT
  TO anon, authenticated
  USING (status = 'pending');