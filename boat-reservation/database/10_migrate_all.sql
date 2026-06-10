-- ============================================================
-- COMPREHENSIVE MIGRATION — creates ALL missing DB objects
-- Safe to run: uses PL/SQL checks, won't drop existing data
-- Compatible with SQL Developer (run as Script F5)
-- ============================================================

-- ============================================================
-- 1. SEQUENCES (single block to avoid ORA-17041)
-- ============================================================
DECLARE
  cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_USERS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_USERS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;

  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_BOATS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_BOATS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;

  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_RESERVATIONS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_RESERVATIONS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;

  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_PAYMENTS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_PAYMENTS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;

  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_REVIEWS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_REVIEWS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;

  SELECT COUNT(*) INTO cnt FROM USER_SEQUENCES WHERE SEQUENCE_NAME = 'SEQ_CONTACT';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'CREATE SEQUENCE SEQ_CONTACT START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE'; END IF;
END;
/

-- ============================================================
-- 2. TABLES (single block)
-- ============================================================
DECLARE
  cnt NUMBER;
BEGIN
  -- USERS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'USERS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE USERS (
  user_id       NUMBER PRIMARY KEY,
  full_name     VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) UNIQUE NOT NULL,
  password_hash VARCHAR2(255) NOT NULL,
  phone         VARCHAR2(20),
  role          VARCHAR2(10) DEFAULT ''customer'' CHECK (role IN (''customer'',''admin'')),
  is_verified   NUMBER(1) DEFAULT 0,
  is_banned     NUMBER(1) DEFAULT 0,
  profile_pic   VARCHAR2(255),
  verify_token  VARCHAR2(255),
  reset_token   VARCHAR2(255),
  reset_expires DATE,
  created_at    DATE DEFAULT SYSDATE,
  updated_at    DATE DEFAULT SYSDATE
)'; END IF;

  -- BOATS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'BOATS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE BOATS (
  boat_id       NUMBER PRIMARY KEY,
  name          VARCHAR2(100) NOT NULL,
  boat_type     VARCHAR2(50),
  capacity      NUMBER NOT NULL,
  price_per_hour NUMBER(10,2) NOT NULL,
  location      VARCHAR2(200),
  description   CLOB,
  image_url     VARCHAR2(255),
  status        VARCHAR2(15) DEFAULT ''active'' CHECK (status IN (''active'',''inactive'',''maintenance'')),
  avg_rating    NUMBER(3,2) DEFAULT 0,
  total_reviews NUMBER DEFAULT 0,
  created_at    DATE DEFAULT SYSDATE,
  updated_at    DATE DEFAULT SYSDATE
)'; END IF;

  -- RESERVATIONS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'RESERVATIONS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE RESERVATIONS (
  reservation_id NUMBER PRIMARY KEY,
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  boat_id        NUMBER NOT NULL REFERENCES BOATS(boat_id),
  start_datetime DATE NOT NULL,
  end_datetime   DATE NOT NULL,
  duration_hours NUMBER(5,2),
  passengers     NUMBER NOT NULL,
  total_amount   NUMBER(10,2) NOT NULL,
  status         VARCHAR2(15) DEFAULT ''pending'' CHECK (status IN (''pending'',''confirmed'',''cancelled'',''completed'')),
  cancel_reason  VARCHAR2(500),
  created_at     DATE DEFAULT SYSDATE,
  updated_at     DATE DEFAULT SYSDATE
)'; END IF;

  -- PAYMENTS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'PAYMENTS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE PAYMENTS (
  payment_id     NUMBER PRIMARY KEY,
  reservation_id NUMBER NOT NULL REFERENCES RESERVATIONS(reservation_id),
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  amount         NUMBER(10,2) NOT NULL,
  method         VARCHAR2(30) DEFAULT ''cash'' CHECK (method IN (''cash'',''jazzcash'',''easypaisa'',''card'',''sadapay'',''nayapay'',''bank_account'')),
  status         VARCHAR2(15) DEFAULT ''pending'' CHECK (status IN (''pending'',''paid'',''refunded'',''failed'')),
   transaction_id VARCHAR2(100),
   payment_details VARCHAR2(500),
   paid_at        DATE,
   created_at     DATE DEFAULT SYSDATE
)'; END IF;

  -- REVIEWS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'REVIEWS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE REVIEWS (
  review_id      NUMBER PRIMARY KEY,
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  boat_id        NUMBER NOT NULL REFERENCES BOATS(boat_id),
  reservation_id NUMBER REFERENCES RESERVATIONS(reservation_id),
  rating         NUMBER(1) NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_comment VARCHAR2(1000),
  created_at     DATE DEFAULT SYSDATE
)'; END IF;

  -- CONTACT_MESSAGES
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'CONTACT_MESSAGES';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE CONTACT_MESSAGES (
  contact_id    NUMBER PRIMARY KEY,
  name          VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) NOT NULL,
  subject       VARCHAR2(200) NOT NULL,
  message       CLOB NOT NULL,
  is_read       NUMBER(1) DEFAULT 0,
  created_at    DATE DEFAULT SYSDATE
)'; END IF;

  -- SETTINGS
  SELECT COUNT(*) INTO cnt FROM USER_TABLES WHERE TABLE_NAME = 'SETTINGS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE '
CREATE TABLE SETTINGS (
  key   VARCHAR2(100) PRIMARY KEY,
  value VARCHAR2(500)
)'; END IF;
END;
/

-- ============================================================
-- 2b. ADD COLUMNS (safe for existing tables)
-- ============================================================
DECLARE
  cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO cnt FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'PAYMENTS' AND COLUMN_NAME = 'PAYMENT_DETAILS';
  IF cnt = 0 THEN EXECUTE IMMEDIATE 'ALTER TABLE PAYMENTS ADD (payment_details VARCHAR2(500))'; END IF;
END;
/

-- ============================================================
-- 3. TRIGGERS
-- ============================================================
CREATE OR REPLACE TRIGGER TRG_USERS_ID
BEFORE INSERT ON USERS FOR EACH ROW
BEGIN
  IF :NEW.user_id IS NULL THEN SELECT SEQ_USERS.NEXTVAL INTO :NEW.user_id FROM DUAL; END IF;
  :NEW.created_at := SYSDATE; :NEW.updated_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_USERS_UPDATE
BEFORE UPDATE ON USERS FOR EACH ROW
BEGIN
  :NEW.updated_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_BOATS_ID
BEFORE INSERT ON BOATS FOR EACH ROW
BEGIN
  IF :NEW.boat_id IS NULL THEN SELECT SEQ_BOATS.NEXTVAL INTO :NEW.boat_id FROM DUAL; END IF;
  :NEW.created_at := SYSDATE; :NEW.updated_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_RESERVATIONS_ID
BEFORE INSERT ON RESERVATIONS FOR EACH ROW
BEGIN
  IF :NEW.reservation_id IS NULL THEN SELECT SEQ_RESERVATIONS.NEXTVAL INTO :NEW.reservation_id FROM DUAL; END IF;
  :NEW.duration_hours := (:NEW.end_datetime - :NEW.start_datetime) * 24;
  :NEW.created_at := SYSDATE; :NEW.updated_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_RESERVATION_STATUS
AFTER UPDATE OF status ON RESERVATIONS FOR EACH ROW
BEGIN
  IF :NEW.status = 'completed' THEN UPDATE BOATS SET status = 'active' WHERE boat_id = :NEW.boat_id AND status != 'maintenance'; END IF;
END;
/

CREATE OR REPLACE TRIGGER TRG_PAYMENTS_ID
BEFORE INSERT ON PAYMENTS FOR EACH ROW
BEGIN
  IF :NEW.payment_id IS NULL THEN SELECT SEQ_PAYMENTS.NEXTVAL INTO :NEW.payment_id FROM DUAL; END IF;
  :NEW.created_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_REVIEWS_ID
BEFORE INSERT ON REVIEWS FOR EACH ROW
BEGIN
  IF :NEW.review_id IS NULL THEN SELECT SEQ_REVIEWS.NEXTVAL INTO :NEW.review_id FROM DUAL; END IF;
  :NEW.created_at := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER TRG_UPDATE_BOAT_RATING
FOR INSERT ON REVIEWS
COMPOUND TRIGGER
  TYPE t_boat_ids IS TABLE OF REVIEWS.boat_id%TYPE;
  g_boat_ids t_boat_ids := t_boat_ids();
  AFTER EACH ROW IS
  BEGIN
    g_boat_ids.EXTEND;
    g_boat_ids(g_boat_ids.LAST) := :NEW.boat_id;
  END AFTER EACH ROW;
  AFTER STATEMENT IS
  BEGIN
    IF g_boat_ids.COUNT > 0 THEN
      FORALL i IN 1..g_boat_ids.COUNT
        UPDATE BOATS b SET
          avg_rating = (SELECT AVG(rating) FROM REVIEWS WHERE boat_id = g_boat_ids(i)),
          total_reviews = (SELECT COUNT(*) FROM REVIEWS WHERE boat_id = g_boat_ids(i))
        WHERE b.boat_id = g_boat_ids(i);
    END IF;
  END AFTER STATEMENT;
END;
/

CREATE OR REPLACE TRIGGER TRG_CONTACT_ID
BEFORE INSERT ON CONTACT_MESSAGES FOR EACH ROW
BEGIN
  IF :NEW.contact_id IS NULL THEN
    SELECT SEQ_CONTACT.NEXTVAL INTO :NEW.contact_id FROM DUAL;
  END IF;
  :NEW.created_at := SYSDATE;
END;
/

-- ============================================================
-- 4. VIEWS
-- ============================================================
CREATE OR REPLACE VIEW V_RESERVATION_DETAILS AS
SELECT
  r.reservation_id, u.full_name AS customer_name, u.email AS customer_email,
  b.name AS boat_name, b.boat_type, b.location,
  r.start_datetime, r.end_datetime, r.duration_hours, r.passengers, r.total_amount,
  r.status AS reservation_status,
  p.status AS payment_status, p.method AS payment_method, r.created_at
FROM RESERVATIONS r
JOIN USERS u ON r.user_id = u.user_id
JOIN BOATS b ON r.boat_id = b.boat_id
LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id
;

CREATE OR REPLACE VIEW V_ADMIN_STATS AS
SELECT
  (SELECT COUNT(*) FROM RESERVATIONS WHERE TRUNC(created_at) = TRUNC(SYSDATE)) AS bookings_today,
  (SELECT COUNT(*) FROM RESERVATIONS WHERE TRUNC(created_at,'MM') = TRUNC(SYSDATE,'MM')) AS bookings_this_month,
  (SELECT NVL(SUM(amount),0) FROM PAYMENTS WHERE status='paid' AND TRUNC(created_at,'MM')=TRUNC(SYSDATE,'MM')) AS revenue_this_month,
  (SELECT COUNT(*) FROM USERS WHERE role='customer') AS total_customers,
  (SELECT COUNT(*) FROM BOATS WHERE status='active') AS active_boats,
  (SELECT COUNT(*) FROM RESERVATIONS WHERE status='pending') AS pending_bookings
FROM DUAL
;

-- ============================================================
-- 5. PROCEDURES
-- ============================================================
CREATE OR REPLACE PROCEDURE SP_CREATE_RESERVATION(
  p_user_id IN NUMBER, p_boat_id IN NUMBER, p_start IN DATE, p_end IN DATE,
  p_passengers IN NUMBER, p_reservation_id OUT NUMBER, p_message OUT VARCHAR2
) AS
  v_count NUMBER; v_price NUMBER; v_capacity NUMBER; v_status VARCHAR2(15);
  v_total NUMBER; v_hours NUMBER;
BEGIN
  SELECT price_per_hour, capacity, status INTO v_price, v_capacity, v_status
  FROM BOATS WHERE boat_id = p_boat_id;
  IF v_status != 'active' THEN p_message := 'Boat is not available'; RETURN; END IF;
  IF p_passengers > v_capacity THEN p_message := 'Passengers exceed boat capacity'; RETURN; END IF;
  SELECT COUNT(*) INTO v_count FROM RESERVATIONS
  WHERE boat_id = p_boat_id AND status NOT IN ('cancelled')
  AND (p_start < end_datetime AND p_end > start_datetime);
  IF v_count > 0 THEN p_message := 'Boat already reserved for this time slot'; RETURN; END IF;
  v_hours := (p_end - p_start) * 24; v_total := v_hours * v_price;
  INSERT INTO RESERVATIONS(user_id, boat_id, start_datetime, end_datetime, passengers, total_amount, status)
  VALUES (p_user_id, p_boat_id, p_start, p_end, p_passengers, v_total, 'pending')
  RETURNING reservation_id INTO p_reservation_id;
  COMMIT; p_message := 'Reservation created successfully';
EXCEPTION
  WHEN NO_DATA_FOUND THEN p_message := 'Boat not found';
  WHEN OTHERS THEN ROLLBACK; p_message := 'Error: ' || SQLERRM;
END;
/

CREATE OR REPLACE PROCEDURE SP_CANCEL_RESERVATION(
  p_reservation_id IN NUMBER, p_user_id IN NUMBER, p_reason IN VARCHAR2, p_message OUT VARCHAR2
) AS
  v_status VARCHAR2(15); v_start DATE; v_user_id NUMBER;
BEGIN
  SELECT status, start_datetime, user_id INTO v_status, v_start, v_user_id
  FROM RESERVATIONS WHERE reservation_id = p_reservation_id;
  IF v_user_id != p_user_id THEN p_message := 'Unauthorized'; RETURN; END IF;
  IF v_status = 'cancelled' THEN p_message := 'Already cancelled'; RETURN; END IF;
  IF v_start < SYSDATE + 1 THEN p_message := 'Cannot cancel within 24 hours of start time'; RETURN; END IF;
  UPDATE RESERVATIONS SET status = 'cancelled', cancel_reason = p_reason, updated_at = SYSDATE
  WHERE reservation_id = p_reservation_id;
  COMMIT; p_message := 'Reservation cancelled successfully';
EXCEPTION
  WHEN NO_DATA_FOUND THEN p_message := 'Reservation not found';
  WHEN OTHERS THEN ROLLBACK; p_message := 'Error: ' || SQLERRM;
END;
/

-- ============================================================
-- 6. DEFAULT SETTINGS (only if table is empty)
-- ============================================================
DECLARE
  cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO cnt FROM SETTINGS;
  IF cnt = 0 THEN
    INSERT INTO SETTINGS (key, value) VALUES ('site_name', 'Boat Reserve');
    INSERT INTO SETTINGS (key, value) VALUES ('contact_email', 'usman.uet512@gmail.com');
    INSERT INTO SETTINGS (key, value) VALUES ('contact_phone', '0302-7293877');
    INSERT INTO SETTINGS (key, value) VALUES ('contact_address', 'Lahore, Pakistan');
    INSERT INTO SETTINGS (key, value) VALUES ('cancellation_policy', 'Cancellations made 24 hours before the scheduled start time are eligible for a full refund.');
    INSERT INTO SETTINGS (key, value) VALUES ('terms', 'By using Boat Reserve, you agree to these terms. All bookings are subject to availability.');
    INSERT INTO SETTINGS (key, value) VALUES ('privacy_policy', 'Your personal information is used only for booking processing and is never shared with third parties.');
    INSERT INTO SETTINGS (key, value) VALUES ('easypaisa_account', '03286280974');
    INSERT INTO SETTINGS (key, value) VALUES ('easypaisa_account_name', 'Muhammad Saad');
    INSERT INTO SETTINGS (key, value) VALUES ('jazzcash_account', '03091144792');
    INSERT INTO SETTINGS (key, value) VALUES ('jazzcash_account_name', 'Ali Hamza');
    INSERT INTO SETTINGS (key, value) VALUES ('sadapay_account', '03091144792');
    INSERT INTO SETTINGS (key, value) VALUES ('sadapay_account_name', 'Ali Hamza');
    INSERT INTO SETTINGS (key, value) VALUES ('nayapay_account', '03091144792');
    INSERT INTO SETTINGS (key, value) VALUES ('nayapay_account_name', 'Ali Hamza');
    INSERT INTO SETTINGS (key, value) VALUES ('bank_name', 'Mezan Bank');
    INSERT INTO SETTINGS (key, value) VALUES ('bank_account_title', 'Muhammad Usman');
    INSERT INTO SETTINGS (key, value) VALUES ('bank_account_number', '98400114921474');
    INSERT INTO SETTINGS (key, value) VALUES ('bank_iban', '');
  END IF;
END;
/

-- Add missing payment settings (safe for existing databases)
DECLARE
  cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'easypaisa_account';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('easypaisa_account', '03286280974'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'easypaisa_account_name';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('easypaisa_account_name', 'Muhammad Saad'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'jazzcash_account';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('jazzcash_account', '03091144792'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'jazzcash_account_name';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('jazzcash_account_name', 'Ali Hamza'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'sadapay_account';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('sadapay_account', '03091144792'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'sadapay_account_name';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('sadapay_account_name', 'Ali Hamza'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'nayapay_account';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('nayapay_account', '03091144792'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'nayapay_account_name';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('nayapay_account_name', 'Ali Hamza'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'bank_name';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('bank_name', 'Mezan Bank'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'bank_account_title';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('bank_account_title', 'Muhammad Usman'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'bank_account_number';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('bank_account_number', '98400114921474'); END IF;
  SELECT COUNT(*) INTO cnt FROM SETTINGS WHERE key = 'bank_iban';
  IF cnt = 0 THEN INSERT INTO SETTINGS (key, value) VALUES ('bank_iban', ''); END IF;

  -- Update existing values to new correct ones (for databases that already have old values)
  UPDATE SETTINGS SET value = '03286280974' WHERE key = 'easypaisa_account' AND value != '03286280974';
  UPDATE SETTINGS SET value = 'Muhammad Saad' WHERE key = 'easypaisa_account_name' AND value != 'Muhammad Saad';
  UPDATE SETTINGS SET value = '03091144792' WHERE key = 'jazzcash_account' AND value != '03091144792';
  UPDATE SETTINGS SET value = 'Ali Hamza' WHERE key = 'jazzcash_account_name' AND value != 'Ali Hamza';
  UPDATE SETTINGS SET value = '03091144792' WHERE key = 'sadapay_account' AND value != '03091144792';
  UPDATE SETTINGS SET value = '03091144792' WHERE key = 'nayapay_account' AND value != '03091144792';
  UPDATE SETTINGS SET value = 'Mezan Bank' WHERE key = 'bank_name' AND value != 'Mezan Bank';
  UPDATE SETTINGS SET value = 'Muhammad Usman' WHERE key = 'bank_account_title' AND value != 'Muhammad Usman';
  UPDATE SETTINGS SET value = '98400114921474' WHERE key = 'bank_account_number' AND value != '98400114921474';
END;
/

-- ============================================================
-- 6b. MISSING PROCEDURE: SP_GET_USER_RESERVATIONS
-- ============================================================
CREATE OR REPLACE PROCEDURE SP_GET_USER_RESERVATIONS(
  p_user_id IN NUMBER, p_cursor OUT SYS_REFCURSOR
) AS
BEGIN
  OPEN p_cursor FOR
    SELECT * FROM V_RESERVATION_DETAILS
    WHERE customer_email = (SELECT email FROM USERS WHERE user_id = p_user_id)
    ORDER BY created_at DESC;
END;
/

COMMIT;
