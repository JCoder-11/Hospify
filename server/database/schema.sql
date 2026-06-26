-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  user_type VARCHAR(50) NOT NULL, -- 'patient', 'healthcare_provider', 'admin'
  password_hash VARCHAR(255) NOT NULL,
  profile_picture_url TEXT,
  bio TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'resolved', 'in_progress'
  assigned_hospital_id UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create incident_images table
CREATE TABLE IF NOT EXISTS incident_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  beds_available INTEGER,
  emergency_services BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_incidents table (for tracking user's reported incidents)
CREATE TABLE IF NOT EXISTS user_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, incident_id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_incidents_user_id ON incidents(user_id);
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_incidents_hospital_id ON incidents(assigned_hospital_id);
CREATE INDEX idx_incident_images_incident_id ON incident_images(incident_id);
CREATE INDEX idx_hospitals_location ON hospitals(latitude, longitude);

-- Insert sample hospitals (Nigeria based)
INSERT INTO hospitals (name, address, phone, email, latitude, longitude, beds_available, emergency_services) VALUES
('Lagos University Teaching Hospital', 'Idi-Araba, Mushin, Lagos', '+234 (1) 805-5040', 'info@luth.com', 6.5244, 3.3792, 150, TRUE),
('National Hospital Abuja', 'Central Area, Abuja', '+234 (9) 041-2301', 'info@nha.com', 9.0765, 7.3986, 200, TRUE),
('University College Hospital Ibadan', 'Ibadan, Oyo State', '+234 (2) 751-5700', 'info@uch.com', 7.3957, 3.8711, 180, TRUE),
('Ahmadu Bello University Teaching Hospital', 'Zaria, Kaduna State', '+234 (69) 331-441', 'info@abuth.com', 11.1921, 7.6437, 120, TRUE),
('Federal Medical Centre Kano', 'Kano', '+234 (64) 640-188', 'info@fmc-kano.com', 12.0022, 8.6753, 100, TRUE),
('University of Benin Teaching Hospital', 'Ugbowo-Lagos Road, Benin City, Edo State', '+234 803 730 0888', 'info@ubth.org', 6.3939, 5.6145, 850, TRUE),
('Central Hospital Benin City', 'Sapele Road, Benin City, Edo State', '+234 803 333 7211', 'centralhospitalbenin@edostate.gov.ng', 6.3306, 5.6253, 400, TRUE),
('Igbinedion University Teaching Hospital', 'Okada Road, Benin City, Edo State', '+234 803 400 7200', 'info@iuth.org', 6.3392, 5.5917, 250, TRUE),
('St Philomena Catholic Hospital', 'Dawson Road, Benin City, Edo State', '+234 802 345 6600', 'stphilomenahospital@example.com', 6.3478, 5.6266, 180, TRUE),
('Lily Hospitals Benin', 'Sapele Road, Benin City, Edo State', '+234 704 625 7072', 'benin@lilyhospitals.com', 6.3177, 5.6102, 120, TRUE),
('St Camillus Hospital', 'Airport Road, Benin City, Edo State', '+234 803 571 7762', 'stcamillusbenin@example.com', 6.3155, 5.6049, 100, TRUE),
('Faith Mediplex Hospital', 'Airport Road, Benin City, Edo State', '+234 805 609 7040', 'info@faithmediplex.example.com', 6.3198, 5.6032, 90, TRUE),
('St Bridget Hospital', 'Off Airport Road, Benin City, Edo State', '+234 806 389 1506', 'stbridgethospital@example.com', 6.3244, 5.5987, 75, TRUE),
('Raytouch Specialist Hospital', 'Airport Road Axis, Benin City, Edo State', '+234 803 535 0124', 'raytouchhospital@example.com', 6.3079, 5.5996, 65, TRUE);

-- Enable RLS (Row Level Security) for security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_images ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can only see their own data
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id OR auth.jwt() ->> 'user_type' = 'admin');

-- Users can update their own data
CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Users can only see their own incidents
CREATE POLICY "Users can view their own incidents"
  ON incidents FOR SELECT
  USING (user_id = auth.uid() OR auth.jwt() ->> 'user_type' = 'admin');

-- Users can insert their own incidents
CREATE POLICY "Users can create incidents"
  ON incidents FOR INSERT
  WITH CHECK (user_id = auth.uid());
