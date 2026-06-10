-- ============================================================
-- STORED PROCEDURES
-- ============================================================

-- 1. CREATE RESERVATION
CREATE OR REPLACE PROCEDURE SP_CREATE_RESERVATION(
  p_user_id       IN NUMBER,
  p_boat_id       IN NUMBER,
  p_start         IN DATE,
  p_end           IN DATE,
  p_passengers    IN NUMBER,
  p_reservation_id OUT NUMBER,
  p_message       OUT VARCHAR2
) AS
  v_count       NUMBER;
  v_price       NUMBER;
  v_capacity    NUMBER;
  v_status      VARCHAR2(15);
  v_total       NUMBER;
  v_hours       NUMBER;
BEGIN
  -- Check boat exists and active
  SELECT price_per_hour, capacity, status
  INTO v_price, v_capacity, v_status
  FROM BOATS WHERE boat_id = p_boat_id;

  IF v_status != 'active' THEN
    p_message := 'Boat is not available';
    RETURN;
  END IF;

  IF p_passengers > v_capacity THEN
    p_message := 'Passengers exceed boat capacity';
    RETURN;
  END IF;

  -- Check no overlapping reservation
  SELECT COUNT(*) INTO v_count FROM RESERVATIONS
  WHERE boat_id = p_boat_id
  AND status NOT IN ('cancelled')
  AND (p_start < end_datetime AND p_end > start_datetime);

  IF v_count > 0 THEN
    p_message := 'Boat already reserved for this time slot';
    RETURN;
  END IF;

  -- Calculate total
  v_hours := (p_end - p_start) * 24;
  v_total := v_hours * v_price;

  INSERT INTO RESERVATIONS(user_id, boat_id, start_datetime, end_datetime, passengers, total_amount, status)
  VALUES (p_user_id, p_boat_id, p_start, p_end, p_passengers, v_total, 'pending')
  RETURNING reservation_id INTO p_reservation_id;

  COMMIT;
  p_message := 'Reservation created successfully';
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    p_message := 'Boat not found';
  WHEN OTHERS THEN
    ROLLBACK;
    p_message := 'Error: ' || SQLERRM;
END;
/

-- 2. CANCEL RESERVATION
CREATE OR REPLACE PROCEDURE SP_CANCEL_RESERVATION(
  p_reservation_id IN NUMBER,
  p_user_id        IN NUMBER,
  p_reason         IN VARCHAR2,
  p_message        OUT VARCHAR2
) AS
  v_status    VARCHAR2(15);
  v_start     DATE;
  v_user_id   NUMBER;
BEGIN
  SELECT status, start_datetime, user_id
  INTO v_status, v_start, v_user_id
  FROM RESERVATIONS WHERE reservation_id = p_reservation_id;

  IF v_user_id != p_user_id THEN
    p_message := 'Unauthorized';
    RETURN;
  END IF;

  IF v_status = 'cancelled' THEN
    p_message := 'Already cancelled';
    RETURN;
  END IF;

  IF v_status = 'completed' THEN
    p_message := 'Cannot cancel a completed tour';
    RETURN;
  END IF;

  IF v_start < SYSDATE + 1 THEN
    p_message := 'Cannot cancel within 24 hours of start time';
    RETURN;
  END IF;

  UPDATE RESERVATIONS
  SET status = 'cancelled', cancel_reason = p_reason, updated_at = SYSDATE
  WHERE reservation_id = p_reservation_id;

  COMMIT;
  p_message := 'Reservation cancelled successfully';
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    p_message := 'Reservation not found';
  WHEN OTHERS THEN
    ROLLBACK;
    p_message := 'Error: ' || SQLERRM;
END;
/

-- 3. GET USER RESERVATIONS (cursor)
CREATE OR REPLACE PROCEDURE SP_GET_USER_RESERVATIONS(
  p_user_id IN NUMBER,
  p_cursor  OUT SYS_REFCURSOR
) AS
BEGIN
  OPEN p_cursor FOR
    SELECT * FROM V_RESERVATION_DETAILS
    WHERE customer_email = (SELECT email FROM USERS WHERE user_id = p_user_id)
    ORDER BY created_at DESC;
END;
/

COMMIT;
