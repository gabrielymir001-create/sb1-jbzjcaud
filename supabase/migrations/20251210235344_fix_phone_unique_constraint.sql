/*
  # Fix phone unique constraint to allow multiple empty values

  1. Changes
    - Drop the existing unique constraint on phone
    - Create a partial unique index that only applies to non-empty phone values
    - This allows multiple users with empty phone values while maintaining uniqueness for actual phone numbers
*/

ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_phone_key;

CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_phone_key 
ON user_profiles(phone) 
WHERE phone IS NOT NULL AND phone != '';
