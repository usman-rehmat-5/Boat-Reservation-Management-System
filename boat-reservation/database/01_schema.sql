-- ============================================================
-- BOAT RESERVATION MANAGEMENT SYSTEM
-- Oracle SQL Developer - Schema DDL
-- ============================================================

-- DROP existing tables (safe order with CASCADE)
DROP TABLE REVIEWS CASCADE CONSTRAINTS PURGE;
DROP TABLE PAYMENTS CASCADE CONSTRAINTS PURGE;
DROP TABLE RESERVATIONS CASCADE CONSTRAINTS PURGE;
DROP TABLE BOATS CASCADE CONSTRAINTS PURGE;
DROP TABLE USERS CASCADE CONSTRAINTS PURGE;
DROP TABLE CONTACT_MESSAGES CASCADE CONSTRAINTS PURGE;
DROP TABLE SETTINGS CASCADE CONSTRAINTS PURGE;

-- DROP sequences
DROP SEQUENCE SEQ_USERS;
DROP SEQUENCE SEQ_BOATS;
DROP SEQUENCE SEQ_RESERVATIONS;
DROP SEQUENCE SEQ_PAYMENTS;
DROP SEQUENCE SEQ_REVIEWS;
DROP SEQUENCE SEQ_CONTACT;

-- ============================================================
-- SEQUENCES
-- ============================================================
CREATE SEQUENCE SEQ_USERS     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_BOATS     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_RESERVATIONS START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_PAYMENTS  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_REVIEWS   START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_CONTACT  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE USERS (
  user_id       NUMBER PRIMARY KEY,
  full_name     VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) UNIQUE NOT NULL,
  password_hash VARCHAR2(255) NOT NULL,
  phone         VARCHAR2(20),
  role          VARCHAR2(10) DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  is_verified   NUMBER(1) DEFAULT 0,
  is_banned     NUMBER(1) DEFAULT 0,
  profile_pic   VARCHAR2(255),
  verify_token  VARCHAR2(255),
  reset_token   VARCHAR2(255),
  reset_expires DATE,
  created_at    DATE DEFAULT SYSDATE,
  updated_at    DATE DEFAULT SYSDATE
);

-- ============================================================
-- BOATS TABLE
-- ============================================================
CREATE TABLE BOATS (
  boat_id       NUMBER PRIMARY KEY,
  name          VARCHAR2(100) NOT NULL,
  boat_type     VARCHAR2(50),
  capacity      NUMBER NOT NULL,
  price_per_hour NUMBER(10,2) NOT NULL,
  location      VARCHAR2(200),
  description   CLOB,
  image_url     VARCHAR2(255),
  status        VARCHAR2(15) DEFAULT 'active' CHECK (status IN ('active','inactive','maintenance')),
  avg_rating    NUMBER(3,2) DEFAULT 0,
  total_reviews NUMBER DEFAULT 0,
  created_at    DATE DEFAULT SYSDATE,
  updated_at    DATE DEFAULT SYSDATE
);

-- ============================================================
-- RESERVATIONS TABLE
-- ============================================================
CREATE TABLE RESERVATIONS (
  reservation_id NUMBER PRIMARY KEY,
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  boat_id        NUMBER NOT NULL REFERENCES BOATS(boat_id),
  start_datetime DATE NOT NULL,
  end_datetime   DATE NOT NULL,
  duration_hours NUMBER(5,2),
  passengers     NUMBER NOT NULL,
  total_amount   NUMBER(10,2) NOT NULL,
  status         VARCHAR2(15) DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled','completed')),
  cancel_reason  VARCHAR2(500),
  created_at     DATE DEFAULT SYSDATE,
  updated_at     DATE DEFAULT SYSDATE
);

-- ============================================================
-- PAYMENTS TABLE
-- ============================================================
CREATE TABLE PAYMENTS (
  payment_id     NUMBER PRIMARY KEY,
  reservation_id NUMBER NOT NULL REFERENCES RESERVATIONS(reservation_id),
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  amount         NUMBER(10,2) NOT NULL,
  method         VARCHAR2(30) DEFAULT 'cash' CHECK (method IN ('cash','jazzcash','easypaisa','card','sadapay','nayapay','bank_account')),
  status         VARCHAR2(15) DEFAULT 'pending' CHECK (status IN ('pending','paid','refunded','failed')),
  transaction_id VARCHAR2(100),
  payment_details VARCHAR2(500),
  paid_at        DATE,
  created_at     DATE DEFAULT SYSDATE
);

-- ============================================================
-- REVIEWS TABLE
-- ============================================================
CREATE TABLE REVIEWS (
  review_id      NUMBER PRIMARY KEY,
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  boat_id        NUMBER NOT NULL REFERENCES BOATS(boat_id),
  reservation_id NUMBER REFERENCES RESERVATIONS(reservation_id),
  rating         NUMBER(1) NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_comment VARCHAR2(1000),
  created_at     DATE DEFAULT SYSDATE
);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-ID for USERS
CREATE OR REPLACE TRIGGER TRG_USERS_ID
BEFORE INSERT ON USERS FOR EACH ROW
BEGIN
  IF :NEW.user_id IS NULL THEN
    SELECT SEQ_USERS.NEXTVAL INTO :NEW.user_id FROM DUAL;
  END IF;
  :NEW.created_at := SYSDATE;
  :NEW.updated_at := SYSDATE;
END;
/

-- Auto-update updated_at for USERS
CREATE OR REPLACE TRIGGER TRG_USERS_UPDATE
BEFORE UPDATE ON USERS FOR EACH ROW
BEGIN
  :NEW.updated_at := SYSDATE;
END;
/

-- Auto-ID for BOATS
CREATE OR REPLACE TRIGGER TRG_BOATS_ID
BEFORE INSERT ON BOATS FOR EACH ROW
BEGIN
  IF :NEW.boat_id IS NULL THEN
    SELECT SEQ_BOATS.NEXTVAL INTO :NEW.boat_id FROM DUAL;
  END IF;
  :NEW.created_at := SYSDATE;
  :NEW.updated_at := SYSDATE;
END;
/

-- Auto-ID for RESERVATIONS + calculate duration
CREATE OR REPLACE TRIGGER TRG_RESERVATIONS_ID
BEFORE INSERT ON RESERVATIONS FOR EACH ROW
BEGIN
  IF :NEW.reservation_id IS NULL THEN
    SELECT SEQ_RESERVATIONS.NEXTVAL INTO :NEW.reservation_id FROM DUAL;
  END IF;
  :NEW.duration_hours := (:NEW.end_datetime - :NEW.start_datetime) * 24;
  :NEW.created_at := SYSDATE;
  :NEW.updated_at := SYSDATE;
END;
/

-- Update reservation status -> update boat availability
CREATE OR REPLACE TRIGGER TRG_RESERVATION_STATUS
AFTER UPDATE OF status ON RESERVATIONS FOR EACH ROW
BEGIN
  IF :NEW.status = 'completed' THEN
    UPDATE BOATS SET status = 'active' WHERE boat_id = :NEW.boat_id AND status != 'maintenance';
  END IF;
END;
/

-- Auto-ID for PAYMENTS
CREATE OR REPLACE TRIGGER TRG_PAYMENTS_ID
BEFORE INSERT ON PAYMENTS FOR EACH ROW
BEGIN
  IF :NEW.payment_id IS NULL THEN
    SELECT SEQ_PAYMENTS.NEXTVAL INTO :NEW.payment_id FROM DUAL;
  END IF;
  :NEW.created_at := SYSDATE;
END;
/

-- Auto-ID for REVIEWS + update boat avg rating
CREATE OR REPLACE TRIGGER TRG_REVIEWS_ID
BEFORE INSERT ON REVIEWS FOR EACH ROW
BEGIN
  IF :NEW.review_id IS NULL THEN
    SELECT SEQ_REVIEWS.NEXTVAL INTO :NEW.review_id FROM DUAL;
  END IF;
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

-- ============================================================
-- CONTACT MESSAGES TABLE
-- ============================================================
CREATE TABLE CONTACT_MESSAGES (
  contact_id    NUMBER PRIMARY KEY,
  name          VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) NOT NULL,
  subject       VARCHAR2(200) NOT NULL,
  message       CLOB NOT NULL,
  is_read       NUMBER(1) DEFAULT 0,
  created_at    DATE DEFAULT SYSDATE
);

-- Auto-ID for CONTACT_MESSAGES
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
-- VIEWS
-- ============================================================

CREATE OR REPLACE VIEW V_RESERVATION_DETAILS AS
SELECT
  r.reservation_id,
  u.full_name AS customer_name,
  u.email AS customer_email,
  b.name AS boat_name,
  b.boat_type,
  b.location,
  r.start_datetime,
  r.end_datetime,
  r.duration_hours,
  r.passengers,
  r.total_amount,
  r.status AS reservation_status,
  p.status AS payment_status,
  p.method AS payment_method,
  r.created_at
FROM RESERVATIONS r
JOIN USERS u ON r.user_id = u.user_id
JOIN BOATS b ON r.boat_id = b.boat_id
LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id;

CREATE OR REPLACE VIEW V_ADMIN_STATS AS
SELECT
  (SELECT COUNT(*) FROM RESERVATIONS WHERE TRUNC(created_at) = TRUNC(SYSDATE)) AS bookings_today,
  (SELECT COUNT(*) FROM RESERVATIONS WHERE TRUNC(created_at,'MM') = TRUNC(SYSDATE,'MM')) AS bookings_this_month,
  (SELECT NVL(SUM(amount),0) FROM PAYMENTS WHERE status='paid' AND TRUNC(created_at,'MM')=TRUNC(SYSDATE,'MM')) AS revenue_this_month,
  (SELECT COUNT(*) FROM USERS WHERE role='customer') AS total_customers,
  (SELECT COUNT(*) FROM BOATS WHERE status='active') AS active_boats,
  (SELECT COUNT(*) FROM RESERVATIONS WHERE status='pending') AS pending_bookings
FROM DUAL;

-- ============================================================
-- SETTINGS TABLE (key-value store)
-- ============================================================
CREATE TABLE SETTINGS (
  key   VARCHAR2(100) PRIMARY KEY,
  value VARCHAR2(500)
);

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

COMMIT;
