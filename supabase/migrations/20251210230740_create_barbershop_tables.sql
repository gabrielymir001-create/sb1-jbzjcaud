/*
  # Create Barbershop Booking System

  1. New Tables
    - `services`
      - `id` (uuid, primary key)
      - `name` (text) - Service name
      - `price` (numeric) - Service price in BRL
      - `duration_minutes` (integer) - Estimated duration
      - `created_at` (timestamptz)
    
    - `appointments`
      - `id` (uuid, primary key)
      - `client_name` (text) - Client's full name
      - `client_phone` (text) - Client's phone number
      - `service_id` (uuid) - Reference to services table
      - `appointment_date` (date) - Date of appointment
      - `appointment_time` (time) - Time of appointment
      - `status` (text) - Status: pending, confirmed, cancelled, completed
      - `notes` (text, optional) - Additional notes
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Public can read services
    - Public can create appointments
    - Only authenticated users can view/manage all appointments
*/

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric(10,2) NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30,
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_phone text NOT NULL,
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Services policies (public can read)
CREATE POLICY "Anyone can view services"
  ON services FOR SELECT
  TO public
  USING (true);

-- Appointments policies
CREATE POLICY "Anyone can create appointments"
  ON appointments FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert initial services
INSERT INTO services (name, price, duration_minutes) VALUES
  ('Corte de Cabelo', 35.00, 40),
  ('Barba', 35.00, 30),
  ('Sobrancelha', 10.00, 15),
  ('Hidratação', 25.00, 30),
  ('Limpeza Facial', 100.00, 60),
  ('Limpeza Nasal', 20.00, 15),
  ('Selagem', 50.00, 45),
  ('Progressiva', 60.00, 90),
  ('Pigmentação', 10.00, 20)
ON CONFLICT DO NOTHING;