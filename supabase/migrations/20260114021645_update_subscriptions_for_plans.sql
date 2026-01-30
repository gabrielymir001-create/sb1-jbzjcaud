/*
  # Update Subscriptions Table for Plan Types

  1. Changes
    - Add 'pending' status for subscription requests awaiting payment confirmation
    - Update plan types to match 'cabelo' and 'cabelo_barba' plans
    - Add 'client_name' field for subscription requests
    - Add constraint updates for new plan types

  2. Security
    - Maintain existing RLS policies
*/

-- Drop existing constraints if they exist
DO $$
BEGIN
  -- Drop plan constraint if exists
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'subscriptions_plan_check' 
    AND table_name = 'subscriptions'
  ) THEN
    ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_plan_check;
  END IF;
  
  -- Drop status constraint if exists  
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'subscriptions_status_check' 
    AND table_name = 'subscriptions'
  ) THEN
    ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_status_check;
  END IF;
END $$;

-- Add client_name column if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscriptions' AND column_name = 'client_name'
  ) THEN
    ALTER TABLE subscriptions ADD COLUMN client_name text;
  END IF;
END $$;

-- Add new constraints with updated values
ALTER TABLE subscriptions 
ADD CONSTRAINT subscriptions_plan_check 
CHECK (plan IN ('cabelo', 'cabelo_barba', 'mensal', 'trimestral', 'semestral', 'anual'));

ALTER TABLE subscriptions 
ADD CONSTRAINT subscriptions_status_check 
CHECK (status IN ('pending', 'active', 'cancelled', 'expired'));

-- Make start_date and end_date nullable for pending subscriptions
ALTER TABLE subscriptions ALTER COLUMN start_date DROP NOT NULL;
ALTER TABLE subscriptions ALTER COLUMN end_date DROP NOT NULL;
