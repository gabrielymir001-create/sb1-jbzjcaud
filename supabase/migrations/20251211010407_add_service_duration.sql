/*
  # Add duration to services

  1. Changes
    - Add duration_minutes column to services table
    - Set default durations for existing services:
      - Corte de Cabelo: 20 minutes
      - Barba: 20 minutes
      - Progressiva: 60 minutes (1 hour)
  
  2. Security
    - No RLS changes needed
*/

-- Add duration_minutes column
ALTER TABLE services 
ADD COLUMN IF NOT EXISTS duration_minutes INTEGER NOT NULL DEFAULT 20;

-- Update specific service durations
UPDATE services 
SET duration_minutes = 20 
WHERE name = 'Corte de Cabelo';

UPDATE services 
SET duration_minutes = 20 
WHERE name = 'Barba';

UPDATE services 
SET duration_minutes = 60 
WHERE name = 'Progressiva';
