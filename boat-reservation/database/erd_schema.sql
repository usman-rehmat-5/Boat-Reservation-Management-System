-- ============================================================
-- BOAT RESERVATION ERD SCHEMA (Clean - Only CREATE TABLE)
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

CREATE TABLE REVIEWS (
  review_id      NUMBER PRIMARY KEY,
  user_id        NUMBER NOT NULL REFERENCES USERS(user_id),
  boat_id        NUMBER NOT NULL REFERENCES BOATS(boat_id),
  reservation_id NUMBER REFERENCES RESERVATIONS(reservation_id),
  rating         NUMBER(1) NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_comment VARCHAR2(1000),
  created_at     DATE DEFAULT SYSDATE
);

CREATE TABLE CONTACT_MESSAGES (
  contact_id    NUMBER PRIMARY KEY,
  name          VARCHAR2(100) NOT NULL,
  email         VARCHAR2(150) NOT NULL,
  subject       VARCHAR2(200) NOT NULL,
  message       CLOB NOT NULL,
  is_read       NUMBER(1) DEFAULT 0,
  created_at    DATE DEFAULT SYSDATE
);

CREATE TABLE SETTINGS (
  key   VARCHAR2(100) PRIMARY KEY,
  value VARCHAR2(500)
);
