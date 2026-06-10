-- ============================================================
-- DEPRECATED: This column is already in 01_schema.sql
-- Keeping only for reference. DO NOT RUN separately.
-- ============================================================
-- MIGRATION: Add payment_details column to PAYMENTS table
-- Stores method-specific payment information as JSON string
-- ============================================================

ALTER TABLE PAYMENTS ADD (payment_details VARCHAR2(500));

COMMIT;
