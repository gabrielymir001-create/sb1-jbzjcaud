/*
  # Fix User Profiles - Add Automatic Profile Creation

  1. Changes
    - Drop existing restrictive policies
    - Create function to automatically create user profile on signup
    - Create trigger to call function when new user is created
    - Add policy to allow service role to insert profiles

  2. How it works
    - When a user signs up, their CPF is stored in user_metadata
    - A trigger automatically creates their profile in user_profiles
    - Users can then read and update their own profiles

  3. Security
    - Maintains RLS protection
    - Only service role can auto-create profiles via trigger
    - Users can only access their own profiles
*/

-- Drop existing insert policy to recreate it
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Allow service role to insert profiles (used by trigger)
CREATE POLICY "Service role can insert profiles"
  ON user_profiles
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Allow authenticated users to insert their own profile
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create function to auto-create profile from user metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, cpf)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'cpf', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();