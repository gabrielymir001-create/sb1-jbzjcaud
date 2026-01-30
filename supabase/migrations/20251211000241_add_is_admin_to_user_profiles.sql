/*
  # Add is_admin column to user_profiles

  1. Changes
    - Add `is_admin` boolean column to `user_profiles` table
    - Default value is false
    - Add index on is_admin for faster admin queries

  2. Security
    - Admins can be identified by is_admin = true
    - Regular users have is_admin = false by default
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN is_admin boolean DEFAULT false NOT NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_profiles_is_admin ON user_profiles(is_admin);