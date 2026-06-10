-- DEPRECATED: The compound trigger is already in 01_schema.sql
-- Keeping only for reference. DO NOT RUN separately.
-- Fix ORA-04091: mutating table error in TRG_UPDATE_BOAT_RATING
-- Changes from row-level trigger to compound trigger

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

COMMIT;
