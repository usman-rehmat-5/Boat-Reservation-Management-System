-- Indexes for better JOIN performance
CREATE INDEX idx_reservations_user_id ON RESERVATIONS(user_id);
CREATE INDEX idx_reservations_boat_id ON RESERVATIONS(boat_id);
CREATE INDEX idx_reservations_status ON RESERVATIONS(status);
CREATE INDEX idx_payments_user_id ON PAYMENTS(user_id);
CREATE INDEX idx_payments_reservation_id ON PAYMENTS(reservation_id);
CREATE INDEX idx_payments_status ON PAYMENTS(status);
CREATE INDEX idx_reviews_user_id ON REVIEWS(user_id);
CREATE INDEX idx_reviews_boat_id ON REVIEWS(boat_id);
CREATE INDEX idx_users_verify_token ON USERS(verify_token);
CREATE INDEX idx_users_reset_token ON USERS(reset_token);
