/*
  # Allow Users to Request Subscriptions

  1. Changes
    - Add INSERT policy for authenticated users to create their own subscription requests
    - Users can only create subscriptions for themselves

  2. Security
    - Users can only insert subscriptions where user_id matches their own auth.uid()
*/

CREATE POLICY "Users can request own subscriptions"
  ON subscriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
