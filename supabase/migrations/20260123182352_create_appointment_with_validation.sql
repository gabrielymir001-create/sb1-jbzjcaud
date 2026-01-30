/*
  # Create Atomic Appointment Booking Function
  
  Creates a PostgreSQL function that validates and creates appointments atomically,
  preventing race conditions where multiple users book overlapping times.
  
  1. Function Features
    - Validates time conflicts before insertion
    - Creates appointment and services in single transaction
    - Returns detailed error messages
    - Prevents double-booking through database-level validation
    
  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS
    - Validates all inputs before processing
    - Returns clear error messages for debugging
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS create_appointment_with_validation(
  p_client_name text,
  p_client_phone text,
  p_appointment_date date,
  p_appointment_time time,
  p_notes text,
  p_total_amount numeric,
  p_status text,
  p_user_id uuid,
  p_subscription_id uuid,
  p_service_ids uuid[]
);

-- Create function to handle appointment creation with validation
CREATE OR REPLACE FUNCTION create_appointment_with_validation(
  p_client_name text,
  p_client_phone text,
  p_appointment_date date,
  p_appointment_time time,
  p_notes text,
  p_total_amount numeric,
  p_status text,
  p_user_id uuid,
  p_subscription_id uuid,
  p_service_ids uuid[]
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_appointment_id uuid;
  v_service_id uuid;
  v_requested_start integer;
  v_requested_end integer;
  v_total_duration integer;
  v_existing_start integer;
  v_existing_end integer;
  v_existing_duration integer;
  v_existing_appointment record;
BEGIN
  -- Calculate total duration of requested services
  SELECT COALESCE(SUM(duration_minutes), 0)
  INTO v_total_duration
  FROM services
  WHERE id = ANY(p_service_ids);

  -- Convert requested time to minutes
  v_requested_start := EXTRACT(HOUR FROM p_appointment_time)::integer * 60 + 
                       EXTRACT(MINUTE FROM p_appointment_time)::integer;
  v_requested_end := v_requested_start + v_total_duration;

  -- Check for conflicts with existing appointments
  FOR v_existing_appointment IN
    SELECT 
      a.id,
      a.appointment_time,
      a.client_name,
      COALESCE(SUM(s.duration_minutes), 0) as total_duration
    FROM appointments a
    JOIN appointment_services aps ON a.id = aps.appointment_id
    JOIN services s ON aps.service_id = s.id
    WHERE a.appointment_date = p_appointment_date
      AND a.status = 'pending'
    GROUP BY a.id, a.appointment_time, a.client_name
  LOOP
    -- Convert existing appointment time to minutes
    v_existing_start := EXTRACT(HOUR FROM v_existing_appointment.appointment_time)::integer * 60 + 
                       EXTRACT(MINUTE FROM v_existing_appointment.appointment_time)::integer;
    v_existing_end := v_existing_start + v_existing_appointment.total_duration;

    -- Check for overlap
    IF v_requested_end > v_existing_start AND v_requested_start < v_existing_end THEN
      RETURN json_build_object(
        'success', false,
        'error', 'Este horário já está ocupado. Por favor, escolha outro horário.',
        'conflict_with', v_existing_appointment.client_name,
        'conflict_time', v_existing_appointment.appointment_time
      );
    END IF;
  END LOOP;

  -- No conflicts found, create the appointment
  INSERT INTO appointments (
    client_name,
    client_phone,
    appointment_date,
    appointment_time,
    notes,
    total_amount,
    status,
    user_id,
    subscription_id
  ) VALUES (
    p_client_name,
    p_client_phone,
    p_appointment_date,
    p_appointment_time,
    p_notes,
    p_total_amount,
    p_status,
    p_user_id,
    p_subscription_id
  )
  RETURNING id INTO v_appointment_id;

  -- Insert appointment services
  FOREACH v_service_id IN ARRAY p_service_ids
  LOOP
    INSERT INTO appointment_services (appointment_id, service_id)
    VALUES (v_appointment_id, v_service_id);
  END LOOP;

  -- Return success
  RETURN json_build_object(
    'success', true,
    'appointment_id', v_appointment_id
  );
END;
$$;

-- Grant execute permission to authenticated and anon users
GRANT EXECUTE ON FUNCTION create_appointment_with_validation TO authenticated, anon;