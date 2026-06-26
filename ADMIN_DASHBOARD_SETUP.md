# Admin Dashboard & Incident Reporting - Complete Setup

## Overview
- **Admin Dashboard**: Hospital admins view and manage incident reports
- **Incident Reporting**: Patients can report incidents from the app
- **Automatic Routing**: Incidents automatically assigned to nearest hospital

## Backend Setup (Already Done)

Your backend already has all the routes configured:
- `POST /api/incidents/` - Create new incident report
- `GET /api/incidents/` - Get all incidents (for admin)
- `PATCH /api/incidents/:id/status` - Update incident status
- `GET /api/hospitals/nearby` - Find nearest hospital

## Frontend Files

### 1. Admin Dashboard (`public/admin-dashboard.html`)
**Purpose**: Hospital admins view and manage all incidents

**Features**:
- Real-time incident list with patient info
- Filter by incident type, status, priority
- Click incident to see full details
- Update incident status (open → in_progress → resolved → closed)
- Search incidents by patient name/email
- Logout functionality

**Access**:
1. Go to signup page
2. Select **"Hospital Admin"** as user type
3. Fill in details and sign up
4. Automatically redirected to admin dashboard
5. Can view all reported incidents

### 2. Incident Report Page (`public/incident.html`)
**Purpose**: Patients report incidents

**Features**:
- Auto-detect user location (GPS coordinates)
- Fill incident description and title
- Upload images (optional)
- Auto-routes to nearest hospital
- Requires login to submit

**Access**:
1. User must be logged in
2. Click "Report Incident" or go to `incident.html`
3. Enable location permission
4. Fill form and submit
5. Incident automatically sent to nearest hospital

### 3. Sign Up/Sign In (`public/signin.html`, `public/signup.html`)
**Features**:
- User types: Patient, Doctor, Hospital Admin
- Email/password authentication
- Data saved to MongoDB
- JWT token stored in localStorage

## Testing Walkthrough

### Step 1: Start Backend
```bash
cd server
npm run dev
```

You should see:
```
[v0] Connecting to MongoDB...
[v0] Connected to MongoDB successfully
[v0] Remote Care API running on http://localhost:5000
```

### Step 2: Create Hospital Admin Account
1. Open `signup.html`
2. Fill in:
   - First Name: Test
   - Last Name: Admin
   - Email: admin@hospital.com
   - Phone: +234123456789
   - **User Type: Hospital Admin** ← Important!
   - Password: Password123
3. Click "Sign Up"
4. Should redirect to `admin-dashboard.html`

### Step 3: Create Patient Account
1. Open `signup.html` in new browser tab
2. Fill in:
   - First Name: John
   - Last Name: Patient
   - Email: patient@example.com
   - Phone: +234987654321
   - **User Type: Patient** ← Important!
   - Password: Password123
3. Click "Sign Up"

### Step 4: Report an Incident (as Patient)
1. Click on "Report Incident" or go to `incident.html`
2. Allow location permission when browser asks
3. Fill in:
   - Incident Title: "Medical Emergency"
   - Description: "Experiencing severe headache and fever"
   - Upload images (optional)
4. Click "Submit Report"
5. Should see success message with Incident ID

### Step 5: View Incident (as Admin)
1. Go back to admin dashboard (first tab)
2. Click "Refresh" button
3. Should see the newly submitted incident
4. Click on incident to see full details:
   - Patient name, email, phone
   - Incident description
   - Location (latitude/longitude)
   - Nearest hospital assigned

### Step 6: Update Incident Status
1. In admin dashboard, find the incident
2. Click incident to open modal
3. Change status dropdown to "In Progress"
4. Click "Update Status"
5. Status should update in the table

## Database Structure

### Users Collection
```javascript
{
  firstName: "Test",
  lastName: "Admin",
  email: "admin@hospital.com",
  phone: "+234123456789",
  userType: "hospital_admin", // or "patient", "doctor"
  lastLogin: "2024-01-15T10:30:00Z",
  createdAt: "2024-01-15T10:30:00Z"
}
```

### Incidents Collection
```javascript
{
  reportedBy: "user_id",
  reportedByDetails: { // Populated when fetching
    firstName: "John",
    lastName: "Patient",
    email: "patient@example.com",
    phone: "+234987654321"
  },
  incidentType: "medical_emergency",
  description: "Experiencing severe headache...",
  priority: "high",
  status: "open", // open, in_progress, resolved, closed
  location: {
    latitude: 6.5244,
    longitude: 3.3792,
    address: "Lagos, Nigeria"
  },
  nearestHospital: "hospital_id",
  nearestHospitalDetails: { // Populated when fetching
    name: "Lagos General Hospital",
    phone: "+2341234567890",
    address: "123 Hospital Street"
  },
  createdAt: "2024-01-15T10:30:00Z"
}
```

## API Endpoints Reference

### Incidents

**Create Incident (POST /api/incidents/)**
```javascript
Authorization: Bearer <token>
Body: {
  incidentType: "medical_emergency",
  description: "Detailed description...",
  priority: "high",
  location: {
    latitude: 6.5244,
    longitude: 3.3792,
    address: "Lagos, Nigeria"
  }
}
```

**Get All Incidents (GET /api/incidents/)**
```javascript
Authorization: Bearer <token>
Returns: Array of all incidents with populated user & hospital details
```

**Update Incident Status (PATCH /api/incidents/:id/status)**
```javascript
Authorization: Bearer <token>
Body: { status: "in_progress" }
```

## Troubleshooting

### "Not authorized. Admin access required."
- Make sure you selected "Hospital Admin" during signup
- Check user role in MongoDB:
  ```javascript
  db.users.findOne({ email: "admin@hospital.com" })
  // Should show: userType: "hospital_admin"
  ```

### Incidents not showing in admin dashboard
- Make sure backend is running (`npm run dev`)
- Check browser console (F12) for errors
- Verify token in localStorage:
  ```javascript
  console.log(localStorage.getItem('token'))
  ```

### "Connect backend is running at http://localhost:5000"
- Start backend: `cd server && npm run dev`
- Check if port 5000 is available

### Location not detected
- Browser location permission might be denied
- Check browser's site settings for location permission
- Incident can still be submitted without location

### MongoDB connection error
- Verify MongoDB URI in `server/.env`
- Check MongoDB Atlas cluster is running
- Whitelist your IP in Network Access

## Production Deployment

Before deploying:
1. Change JWT_SECRET to random string
2. Set NODE_ENV=production
3. Update MONGODB_URI for production cluster
4. Update API_URL in frontend files (currently localhost:5000)
5. Deploy backend (Heroku, Railway, Vercel, etc.)
6. Update frontend to point to production API URL
7. Add HTTPS certificates
8. Configure CORS for your domain

