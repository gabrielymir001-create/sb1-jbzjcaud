/*
  # Add user delete policy for appointments

  1. Changes
    - Add policy to allow authenticated users to delete their own appointments
  
  2. Security
    - Users can only delete appointments where user_id matches their auth.uid()
*/

CREATE POLICY "Authenticated users can delete own appointments"
  ON appointments
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
