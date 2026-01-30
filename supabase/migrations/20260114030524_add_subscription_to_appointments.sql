/*
  # Add Subscription Support to Appointments

  1. Changes to appointments table
    - Add `subscription_id` column (nullable UUID, foreign key to subscriptions)
    - Links appointments to subscription plans
  
  2. Function to decrement subscription appointments
    - Automatically decrements `appointments_remaining` when appointment is created with subscription_id
    - Only decrements for appointments with status 'pending'
  
  3. Trigger
    - Fires after INSERT on appointments
    - Calls function to decrement subscription usage
  
  4. Security
    - No RLS changes needed (inherits existing policies)
*/

-- Add subscription_id column to appointments if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'appointments' AND column_name = 'subscription_id'
  ) THEN
    ALTER TABLE appointments ADD COLUMN subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create function to decrement subscription appointments
CREATE OR REPLACE FUNCTION decrement_subscription_appointments()
RETURNS TRIGGER AS $$
BEGIN
  -- Only decrement if appointment has a subscription_id and status is pending
  IF NEW.subscription_id IS NOT NULL AND NEW.status = 'pending' THEN
    UPDATE subscriptions
    SET 
      appointments_remaining = appointments_remaining - 1,
      updated_at = now()
    WHERE id = NEW.subscription_id
      AND appointments_remaining > 0;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if it exists and recreate
DROP TRIGGER IF EXISTS trigger_decrement_subscription ON appointments;

CREATE TRIGGER trigger_decrement_subscription
  AFTER INSERT ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION decrement_subscription_appointments();

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_subscription_id ON appointments(subscription_id);
