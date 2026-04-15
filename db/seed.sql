INSERT INTO Users (name, email, password, role, city, area, address, pincode)
VALUES
('Sree Lakshmi Foods', 'donor@foodshare.local', '$2b$08$demo', 'donor', 'Chennai', 'Adyar', '12 Gandhi Nagar, Adyar', '600020'),
('Hope Child Care NGO', 'ngo@foodshare.local', '$2b$08$demo', 'ngo', 'Chennai', 'T Nagar', '44 Pondy Bazaar Road', '600017'),
('Ravi Kumar', 'volunteer@foodshare.local', '$2b$08$demo', 'volunteer', 'Chennai', 'Velachery', '88 100ft Bypass Road', '600042');

INSERT INTO Volunteers (user_id, vehicle_type, capacity, driver_name, contact_number)
VALUES (3, 'van', 120, 'Ravi Kumar', '9840012345');

INSERT INTO Donations (donor_id, food_name, food_type, quantity, expiry_time, pickup_address, city, area, special_notes, status)
VALUES
(1, 'Vegetable Meals', 'veg', 80, CURRENT_TIMESTAMP + INTERVAL '4 hours', '12 Gandhi Nagar, Adyar', 'Chennai', 'Adyar', 'Contains nuts', 'pending'),
(1, 'Rice and Curry', 'veg', 40, CURRENT_TIMESTAMP + INTERVAL '6 hours', '12 Gandhi Nagar, Adyar', 'Chennai', 'Adyar', 'No onion', 'pending'),
(1, 'Egg Biryani', 'non-veg', 35, CURRENT_TIMESTAMP + INTERVAL '2 hours', '12 Gandhi Nagar, Adyar', 'Chennai', 'Adyar', NULL, 'pending');

INSERT INTO NGO_Requests (ngo_id, food_type, quantity, urgency, city, area, address)
VALUES
(2, 'veg', 50, 'high', 'Chennai', 'T Nagar', '44 Pondy Bazaar Road'),
(2, 'non-veg', 20, 'medium', 'Chennai', 'Velachery', '44 Pondy Bazaar Road'),
(2, 'veg', 25, 'low', 'Chennai', 'Adyar', '44 Pondy Bazaar Road');
