/*
  # Fix Subscription Trigger

  1. Changes
    - Update trigger function to handle subscription updates more robustly
    - Remove any potential issues with row level security
    - Ensure trigger runs correctly with SECURITY DEFINER
  
  2. Security
    - Function runs as SECURITY DEFINER to bypass RLS
    - Only updates the specific subscription referenced in the appointment
*/

-- Drop and recreate the function with better error handling
CREATE OR REPLACE FUNCTION decrement_subscription_appointments()
RETURNS TRIGGER AS $$
DECLARE
  subscription_exists boolean;
BEGIN
  -- Only decrement if appointment has a subscription_id and status is pending
  IF NEW.subscription_id IS NOT NULL AND NEW.status = 'pending' THEN
    -- Check if subscription exists and has appointments remaining
    SELECT EXISTS(
      SELECT 1 FROM subscriptions 
      WHERE id = NEW.subscription_id 
      AND appointments_remaining > 0
    ) INTO subscription_exists;
    
    -- If it exists and has appointments remaining, decrement
    IF subscription_exists THEN
      UPDATE subscriptions
      SET 
        appointments_remaining = appointments_remaining - 1,
        updated_at = now()
      WHERE id = NEW.subscription_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate restore function as well
CREATE OR REPLACE FUNCTION restore_subscription_appointments()
RETURNS TRIGGER AS $$
DECLARE
  subscription_exists boolean;
BEGIN
  -- Only restore if appointment had a subscription_id and status was pending or confirmed
  IF OLD.subscription_id IS NOT NULL AND (OLD.status = 'pending' OR OLD.status = 'confirmed') THEN
    -- Check if subscription exists
    SELECT EXISTS(
      SELECT 1 FROM subscriptions 
      WHERE id = OLD.subscription_id 
      AND appointments_remaining < appointments_total
    ) INTO subscription_exists;
    
    -- If it exists and hasn't reached max, restore
    IF subscription_exists THEN
      UPDATE subscriptions
      SET 
        appointments_remaining = appointments_remaining + 1,
        updated_at = now()
      WHERE id = OLD.subscription_id;
    END IF;
  END IF;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure triggers are set up correctly
DROP TRIGGER IF EXISTS trigger_decrement_subscription ON appointments;
CREATE TRIGGER trigger_decrement_subscription
  AFTER INSERT ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION decrement_subscription_appointments();

DROP TRIGGER IF EXISTS trigger_restore_subscription ON appointments;
CREATE TRIGGER trigger_restore_subscription
  BEFORE DELETE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION restore_subscription_appointments();
