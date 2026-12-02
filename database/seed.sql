-- Smart Parking Management System Seed Data

-- Insert admin user (password: admin123)
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('Admin User', 'admin@smartparking.com', '$2a$10$ew5ktdj1aTPn9.z1GqcCDeBdyWZMTrS2tg6xrmJuHtf2.Q33NHLoC', '9876543210', 'ADMIN');

-- Insert regular users (password: user123)
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('John Doe', 'john@example.com', '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG', '9876543211', 'USER'),
('Jane Smith', 'jane@example.com', '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG', '9876543212', 'USER'),
('Bob Wilson', 'bob@example.com', '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG', '9876543213', 'USER');

-- Insert parking locations
INSERT INTO parking_locations (name, address, total_slots, hourly_rate) VALUES
('City Center Parking', '123 Main Street, Downtown', 40, 50.00),
('Mall Parking Complex', '456 Shopping Avenue, Mall Road', 60, 40.00),
('Airport Parking Zone', '789 Airport Road, Terminal 1', 80, 80.00);

-- Insert parking slots for City Center Parking (location_id = 1)
-- Floor 1 - Two-wheelers (A section)
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(1, 'A1', 1, 'two-wheeler', 'available'),
(1, 'A2', 1, 'two-wheeler', 'available'),
(1, 'A3', 1, 'two-wheeler', 'available'),
(1, 'A4', 1, 'two-wheeler', 'available'),
(1, 'A5', 1, 'two-wheeler', 'available'),
(1, 'A6', 1, 'two-wheeler', 'maintenance'),
(1, 'A7', 1, 'two-wheeler', 'available'),
(1, 'A8', 1, 'two-wheeler', 'available'),
(1, 'A9', 1, 'two-wheeler', 'available'),
(1, 'A10', 1, 'two-wheeler', 'available');

-- Floor 1 - Four-wheelers (B section)
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(1, 'B1', 1, 'four-wheeler', 'available'),
(1, 'B2', 1, 'four-wheeler', 'available'),
(1, 'B3', 1, 'four-wheeler', 'available'),
(1, 'B4', 1, 'four-wheeler', 'available'),
(1, 'B5', 1, 'four-wheeler', 'available'),
(1, 'B6', 1, 'four-wheeler', 'available'),
(1, 'B7', 1, 'four-wheeler', 'available'),
(1, 'B8', 1, 'four-wheeler', 'available'),
(1, 'B9', 1, 'four-wheeler', 'maintenance'),
(1, 'B10', 1, 'four-wheeler', 'available');

-- Floor 2 - Four-wheelers (C section)
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(1, 'C1', 2, 'four-wheeler', 'available'),
(1, 'C2', 2, 'four-wheeler', 'available'),
(1, 'C3', 2, 'four-wheeler', 'available'),
(1, 'C4', 2, 'four-wheeler', 'available'),
(1, 'C5', 2, 'four-wheeler', 'available'),
(1, 'C6', 2, 'four-wheeler', 'available'),
(1, 'C7', 2, 'four-wheeler', 'available'),
(1, 'C8', 2, 'four-wheeler', 'available'),
(1, 'C9', 2, 'four-wheeler', 'available'),
(1, 'C10', 2, 'four-wheeler', 'available');

-- Floor 2 - Two-wheelers (D section)
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(1, 'D1', 2, 'two-wheeler', 'available'),
(1, 'D2', 2, 'two-wheeler', 'available'),
(1, 'D3', 2, 'two-wheeler', 'available'),
(1, 'D4', 2, 'two-wheeler', 'available'),
(1, 'D5', 2, 'two-wheeler', 'available'),
(1, 'D6', 2, 'two-wheeler', 'available'),
(1, 'D7', 2, 'two-wheeler', 'available'),
(1, 'D8', 2, 'two-wheeler', 'available'),
(1, 'D9', 2, 'two-wheeler', 'available'),
(1, 'D10', 2, 'two-wheeler', 'available');

-- Insert parking slots for Mall Parking Complex (location_id = 2)
-- Floor 1
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(2, 'A1', 1, 'two-wheeler', 'available'),
(2, 'A2', 1, 'two-wheeler', 'available'),
(2, 'A3', 1, 'two-wheeler', 'available'),
(2, 'A4', 1, 'two-wheeler', 'available'),
(2, 'A5', 1, 'two-wheeler', 'available'),
(2, 'A6', 1, 'two-wheeler', 'available'),
(2, 'A7', 1, 'two-wheeler', 'available'),
(2, 'A8', 1, 'two-wheeler', 'available'),
(2, 'A9', 1, 'two-wheeler', 'available'),
(2, 'A10', 1, 'two-wheeler', 'available'),
(2, 'B1', 1, 'four-wheeler', 'available'),
(2, 'B2', 1, 'four-wheeler', 'available'),
(2, 'B3', 1, 'four-wheeler', 'available'),
(2, 'B4', 1, 'four-wheeler', 'available'),
(2, 'B5', 1, 'four-wheeler', 'available'),
(2, 'B6', 1, 'four-wheeler', 'available'),
(2, 'B7', 1, 'four-wheeler', 'available'),
(2, 'B8', 1, 'four-wheeler', 'available'),
(2, 'B9', 1, 'four-wheeler', 'available'),
(2, 'B10', 1, 'four-wheeler', 'available');

-- Floor 2
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(2, 'C1', 2, 'four-wheeler', 'available'),
(2, 'C2', 2, 'four-wheeler', 'available'),
(2, 'C3', 2, 'four-wheeler', 'available'),
(2, 'C4', 2, 'four-wheeler', 'available'),
(2, 'C5', 2, 'four-wheeler', 'available'),
(2, 'C6', 2, 'four-wheeler', 'available'),
(2, 'C7', 2, 'four-wheeler', 'available'),
(2, 'C8', 2, 'four-wheeler', 'available'),
(2, 'C9', 2, 'four-wheeler', 'available'),
(2, 'C10', 2, 'four-wheeler', 'available'),
(2, 'D1', 2, 'two-wheeler', 'available'),
(2, 'D2', 2, 'two-wheeler', 'available'),
(2, 'D3', 2, 'two-wheeler', 'available'),
(2, 'D4', 2, 'two-wheeler', 'available'),
(2, 'D5', 2, 'two-wheeler', 'available'),
(2, 'D6', 2, 'two-wheeler', 'available'),
(2, 'D7', 2, 'two-wheeler', 'available'),
(2, 'D8', 2, 'two-wheeler', 'available'),
(2, 'D9', 2, 'two-wheeler', 'available'),
(2, 'D10', 2, 'two-wheeler', 'available');

-- Floor 3
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(2, 'E1', 3, 'four-wheeler', 'available'),
(2, 'E2', 3, 'four-wheeler', 'available'),
(2, 'E3', 3, 'four-wheeler', 'available'),
(2, 'E4', 3, 'four-wheeler', 'available'),
(2, 'E5', 3, 'four-wheeler', 'available'),
(2, 'E6', 3, 'four-wheeler', 'available'),
(2, 'E7', 3, 'four-wheeler', 'available'),
(2, 'E8', 3, 'four-wheeler', 'available'),
(2, 'E9', 3, 'four-wheeler', 'available'),
(2, 'E10', 3, 'four-wheeler', 'available'),
(2, 'F1', 3, 'two-wheeler', 'available'),
(2, 'F2', 3, 'two-wheeler', 'available'),
(2, 'F3', 3, 'two-wheeler', 'available'),
(2, 'F4', 3, 'two-wheeler', 'available'),
(2, 'F5', 3, 'two-wheeler', 'available'),
(2, 'F6', 3, 'two-wheeler', 'available'),
(2, 'F7', 3, 'two-wheeler', 'available'),
(2, 'F8', 3, 'two-wheeler', 'available'),
(2, 'F9', 3, 'two-wheeler', 'available'),
(2, 'F10', 3, 'two-wheeler', 'available');

-- Insert parking slots for Airport Parking Zone (location_id = 3)
-- Floor 1
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(3, 'A1', 1, 'four-wheeler', 'available'),
(3, 'A2', 1, 'four-wheeler', 'available'),
(3, 'A3', 1, 'four-wheeler', 'available'),
(3, 'A4', 1, 'four-wheeler', 'available'),
(3, 'A5', 1, 'four-wheeler', 'available'),
(3, 'A6', 1, 'four-wheeler', 'available'),
(3, 'A7', 1, 'four-wheeler', 'available'),
(3, 'A8', 1, 'four-wheeler', 'available'),
(3, 'A9', 1, 'four-wheeler', 'available'),
(3, 'A10', 1, 'four-wheeler', 'available'),
(3, 'B1', 1, 'four-wheeler', 'available'),
(3, 'B2', 1, 'four-wheeler', 'available'),
(3, 'B3', 1, 'four-wheeler', 'available'),
(3, 'B4', 1, 'four-wheeler', 'available'),
(3, 'B5', 1, 'four-wheeler', 'available'),
(3, 'B6', 1, 'four-wheeler', 'available'),
(3, 'B7', 1, 'four-wheeler', 'available'),
(3, 'B8', 1, 'four-wheeler', 'available'),
(3, 'B9', 1, 'four-wheeler', 'available'),
(3, 'B10', 1, 'four-wheeler', 'available');

-- Floor 2
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(3, 'C1', 2, 'four-wheeler', 'available'),
(3, 'C2', 2, 'four-wheeler', 'available'),
(3, 'C3', 2, 'four-wheeler', 'available'),
(3, 'C4', 2, 'four-wheeler', 'available'),
(3, 'C5', 2, 'four-wheeler', 'available'),
(3, 'C6', 2, 'four-wheeler', 'available'),
(3, 'C7', 2, 'four-wheeler', 'available'),
(3, 'C8', 2, 'four-wheeler', 'available'),
(3, 'C9', 2, 'four-wheeler', 'available'),
(3, 'C10', 2, 'four-wheeler', 'available'),
(3, 'D1', 2, 'two-wheeler', 'available'),
(3, 'D2', 2, 'two-wheeler', 'available'),
(3, 'D3', 2, 'two-wheeler', 'available'),
(3, 'D4', 2, 'two-wheeler', 'available'),
(3, 'D5', 2, 'two-wheeler', 'available'),
(3, 'D6', 2, 'two-wheeler', 'available'),
(3, 'D7', 2, 'two-wheeler', 'available'),
(3, 'D8', 2, 'two-wheeler', 'available'),
(3, 'D9', 2, 'two-wheeler', 'available'),
(3, 'D10', 2, 'two-wheeler', 'available');

-- Floor 3
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(3, 'E1', 3, 'four-wheeler', 'available'),
(3, 'E2', 3, 'four-wheeler', 'available'),
(3, 'E3', 3, 'four-wheeler', 'available'),
(3, 'E4', 3, 'four-wheeler', 'available'),
(3, 'E5', 3, 'four-wheeler', 'available'),
(3, 'E6', 3, 'four-wheeler', 'available'),
(3, 'E7', 3, 'four-wheeler', 'available'),
(3, 'E8', 3, 'four-wheeler', 'available'),
(3, 'E9', 3, 'four-wheeler', 'available'),
(3, 'E10', 3, 'four-wheeler', 'available'),
(3, 'F1', 3, 'two-wheeler', 'available'),
(3, 'F2', 3, 'two-wheeler', 'available'),
(3, 'F3', 3, 'two-wheeler', 'available'),
(3, 'F4', 3, 'two-wheeler', 'available'),
(3, 'F5', 3, 'two-wheeler', 'available'),
(3, 'F6', 3, 'two-wheeler', 'available'),
(3, 'F7', 3, 'two-wheeler', 'available'),
(3, 'F8', 3, 'two-wheeler', 'available'),
(3, 'F9', 3, 'two-wheeler', 'available'),
(3, 'F10', 3, 'two-wheeler', 'available');

-- Floor 4
INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type, status) VALUES
(3, 'G1', 4, 'four-wheeler', 'available'),
(3, 'G2', 4, 'four-wheeler', 'available'),
(3, 'G3', 4, 'four-wheeler', 'available'),
(3, 'G4', 4, 'four-wheeler', 'available'),
(3, 'G5', 4, 'four-wheeler', 'available'),
(3, 'G6', 4, 'four-wheeler', 'available'),
(3, 'G7', 4, 'four-wheeler', 'available'),
(3, 'G8', 4, 'four-wheeler', 'available'),
(3, 'G9', 4, 'four-wheeler', 'available'),
(3, 'G10', 4, 'four-wheeler', 'available'),
(3, 'H1', 4, 'two-wheeler', 'available'),
(3, 'H2', 4, 'two-wheeler', 'available'),
(3, 'H3', 4, 'two-wheeler', 'available'),
(3, 'H4', 4, 'two-wheeler', 'available'),
(3, 'H5', 4, 'two-wheeler', 'available'),
(3, 'H6', 4, 'two-wheeler', 'available'),
(3, 'H7', 4, 'two-wheeler', 'available'),
(3, 'H8', 4, 'two-wheeler', 'available'),
(3, 'H9', 4, 'two-wheeler', 'available'),
(3, 'H10', 4, 'two-wheeler', 'available');

-- Update total_slots counts
UPDATE parking_locations SET total_slots = (SELECT COUNT(*) FROM parking_slots WHERE location_id = parking_locations.id);
