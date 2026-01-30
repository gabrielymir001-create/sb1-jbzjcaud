/*
  # Restore Subscription Appointments on Cancel

  1. Function
    - Restores `appointments_remaining` when appointment with subscription_id is deleted
    - Only restores for pending/confirmed appointments (not completed/cancelled)
  
  2. Trigger
    - Fires BEFORE DELETE on appointments
    - Calls function to restore subscription usage
*/

-- Create function to restore subscription appointments
CREATE OR REPLACE FUNCTION restore_subscription_appointments()
RETURNS TRIGGER AS $$
BEGIN
  -- Only restore if appointment had a subscription_id and status was pending or confirmed
  IF OLD.subscription_id IS NOT NULL AND (OLD.status = 'pending' OR OLD.status = 'confirmed') THEN
    UPDATE subscriptions
    SET 
      appointments_remaining = appointments_remaining + 1,
      updated_at = now()
    WHERE id = OLD.subscription_id
      AND appointments_remaining < appointments_total;
  END IF;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if it exists and recreate
DROP TRIGGER IF EXISTS trigger_restore_subscription ON appointments;

CREATE TRIGGER trigger_restore_subscription
  BEFORE DELETE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION restore_subscription_appointments();
