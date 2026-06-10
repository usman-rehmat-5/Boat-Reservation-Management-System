-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user (password: Admin@123)
INSERT INTO USERS (full_name, email, password_hash, role, is_verified)
VALUES ('Admin User', 'admin@boatreserve.com',
'$2a$10$wBdGYSiPuoRaBynGu/eYLuzGztgqeoKLroLUssOH5qx2H2kVvh1/.', 'admin', 1);

-- Admin user (usmanrehmat500, password: usman123!)
INSERT INTO USERS (full_name, email, password_hash, role, is_verified)
VALUES ('Usman Admin', 'usmanrehmat500@gmail.com',
'$2a$10$/ixQoVS9m2pwbamurLVBXuhQblMmsszZUQL8DmTXR7WS4gsV9XQPi', 'admin', 1);

-- Sample boats
INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, status)
VALUES ('Sea Eagle', 'Speedboat', 6, 2500, 'Karachi Marina', 'High-speed boat perfect for thrill seekers.', 'active');

INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, status)
VALUES ('Blue Pearl', 'Yacht', 12, 8000, 'Karachi Port', 'Luxury yacht with full amenities.', 'active');

INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, status)
VALUES ('River King', 'Houseboat', 8, 4500, 'Manchar Lake', 'Comfortable houseboat for families.', 'active');

INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, status)
VALUES ('Sunset Cruise', 'Sailboat', 10, 5000, 'Gwadar', 'Romantic sailboat for sunset cruises.', 'active');

INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, status)
VALUES ('Thunder Wave', 'Speedboat', 4, 3000, 'Lahore Canal', 'Small fast boat for quick rides.', 'maintenance');

COMMIT;
