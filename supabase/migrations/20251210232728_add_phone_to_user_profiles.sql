/*
  # Add phone field to user_profiles table

  1. Changes
    - Add `phone` column to `user_profiles` table
      - Type: text
      - Nullable: false (required field)
      - Unique: true (each phone number must be unique)
    
  2. Notes
    - Phone numbers will be stored without formatting (only digits)
    - This allows users to register with their phone number during signup
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN phone text UNIQUE NOT NULL DEFAULT '';
  END IF;
END $$;