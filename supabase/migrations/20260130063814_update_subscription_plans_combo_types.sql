/*
  # Update Subscription Plans to Support Combo Types

  1. Changes
    - Migrate existing 'cabelo_barba' plans to 'combo_premium'
    - Update plan constraint to include all combo types:
      - cabelo: Unlimited haircuts plan
      - combo_basico: Basic combo with 4 haircuts + services
      - combo_extra: Extra combo with 4 haircuts + premium services
      - combo_premium: Premium combo with 4 haircuts + 4 beards + services
    - Remove old plan types (mensal, trimestral, semestral, anual, cabelo_barba)
    
  2. Security
    - Maintain existing RLS policies
*/

-- Drop existing plan constraint first
DO $$
BEGIN
  ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_check;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

-- Update existing cabelo_barba plans to combo_premium
UPDATE subscriptions 
SET plan = 'combo_premium' 
WHERE plan = 'cabelo_barba';

-- Add new constraint with updated plan types
ALTER TABLE subscriptions 
ADD CONSTRAINT subscriptions_plan_check 
CHECK (plan IN ('cabelo', 'combo_basico', 'combo_extra', 'combo_premium'));
