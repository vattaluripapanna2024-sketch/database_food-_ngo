CREATE TABLE Users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('donor', 'ngo', 'volunteer')),
  city VARCHAR(80) NOT NULL,
  area VARCHAR(80) NOT NULL,
  address TEXT NOT NULL,
  pincode VARCHAR(12) NOT NULL,
  gps_lat DECIMAL(10, 7),
  gps_lng DECIMAL(10, 7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Donations (
  donation_id SERIAL PRIMARY KEY,
  donor_id INT NOT NULL REFERENCES Users(user_id),
  food_name VARCHAR(120) NOT NULL,
  food_type VARCHAR(20) NOT NULL CHECK (food_type IN ('veg', 'non-veg')),
  quantity INT NOT NULL CHECK (quantity > 0),
  expiry_time TIMESTAMP NOT NULL,
  pickup_address TEXT NOT NULL,
  city VARCHAR(80) NOT NULL,
  area VARCHAR(80) NOT NULL,
  special_notes TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'delivered')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE NGO_Requests (
  request_id SERIAL PRIMARY KEY,
  ngo_id INT NOT NULL REFERENCES Users(user_id),
  food_type VARCHAR(20) NOT NULL CHECK (food_type IN ('veg', 'non-veg')),
  quantity INT NOT NULL CHECK (quantity > 0),
  urgency VARCHAR(20) NOT NULL CHECK (urgency IN ('low', 'medium', 'high')),
  city VARCHAR(80) NOT NULL,
  area VARCHAR(80) NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Volunteers (
  volunteer_id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES Users(user_id),
  vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('bike', 'van', 'truck')),
  capacity INT NOT NULL CHECK (capacity > 0),
  driver_name VARCHAR(120) NOT NULL,
  contact_number VARCHAR(20) NOT NULL
);

CREATE TABLE Delivery (
  delivery_id SERIAL PRIMARY KEY,
  donation_id INT UNIQUE NOT NULL REFERENCES Donations(donation_id),
  request_id INT NOT NULL REFERENCES NGO_Requests(request_id),
  volunteer_id INT NOT NULL REFERENCES Volunteers(volunteer_id),
  vehicle_assigned VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'picked_up', 'in_transit', 'completed')),
  pickup_time TIMESTAMP,
  delivery_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_donations_city_area ON Donations(city, area);
CREATE INDEX idx_requests_city_area ON NGO_Requests(city, area);
