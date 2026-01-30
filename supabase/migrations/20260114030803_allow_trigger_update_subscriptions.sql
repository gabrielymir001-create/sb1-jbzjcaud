/*
  # Allow System Updates to Subscriptions

  1. Changes
    - Add policy to allow authenticated users to update their own subscriptions
    - This allows the trigger to decrement appointments_remaining when user creates appointment
  
  2. Security
    - Users can only update their own subscriptions
    - USING clause ensures they can only update rows they own
    - WITH CHECK clause ensures user_id cannot be changed
*/

-- Allow users to update their own subscriptions (for trigger to work)
DO $$
BEGIN
  -- Drop the policy if it exists
  DROP POLICY IF EXISTS "Users can update own subscription usage" ON subscriptions;
  
  -- Create the policy
  CREATE POLICY "Users can update own subscription usage"
    ON subscriptions
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
END $$;
