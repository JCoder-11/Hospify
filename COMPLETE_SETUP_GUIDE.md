# Remote Care - Complete Setup Guide (MongoDB + Authentication)

## Overview
Remote Care now uses:
- **Database**: MongoDB (replaces Supabase)
- **Authentication**: JWT + Google OAuth
- **Backend**: Express.js
- **Incident Reporting**: Auto-sends to nearest hospital

## Step 1: MongoDB Atlas Setup

### Create MongoDB Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free tier available)
3. Verify email

### Create Cluster
1. Click "Create" 
2. Select "M0 Free Tier" (free forever)
3. Choose AWS region (Frankfurt/Ireland closest to Nigeria)
4. Click "Create Cluster" (wait 1-2 minutes)

### Add Database User
1. Go to "Database Access"
2. Click "Add New Database User"
3. Username: `remotecare_user`
4. Password: Create a strong password (save it!)
5. Role: "Atlas admin"
6. Click "Add User"

### Get Connection String
1. Go to "Databases" → "Connect" on your cluster
2. Select "Connect your application"
3. Choose "Node.js" driver
4. Copy connection string
5. Replace `<password>` with your actual password
6. It looks like:
   ```
   mongodb+srv://remotecare_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/remotecare?retryWrites=true&w=majority
   ```

### Whitelist Your IP
1. Go to "Network Access"
2. Click "Add IP Address"
3. For development: "Allow access from anywhere"
4. Confirm

## Step 2: Configure Environment Variables

1. Open `server/.env`
2. Replace with your MongoDB connection string:
   ```
   MONGODB_URI=mongodb+srv://remotecare_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/remotecare?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_very_long_and_random
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   PORT=5000
   NODE_ENV=development
   ```

## Step 3: Install Dependencies

```bash
cd server
npm install
```

This installs:
- mongoose (MongoDB ORM)
- express (web framework)
- jsonwebtoken (JWT authentication)
- bcryptjs (password hashing)
- cors (cross-origin requests)
- dotenv (environment variables)

## Step 4: Start Backend

```bash
npm run dev
```

You should see:
```
[v0] Connecting to MongoDB...
[v0] Connected to MongoDB successfully
[v0] Remote Care API running on http://localhost:5000
```

## Step 5: Test Health Check

```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{"status":"ok","message":"Remote Care API is running"}
```

## How Authentication Works

### Sign Up Flow
1. User fills signup form (name, email, password, user type)
2. Form sends POST to `/api/auth/signup`
3. Backend creates user in MongoDB
4. Returns JWT token
5. Token stored in localStorage
6. User redirected to dashboard

### Sign In Flow
1. User enters email + password
2. Form sends POST to `/api/auth/signin`
3. Backend finds user and verifies password
4. Returns JWT token
5. Token stored in localStorage
6. User redirected to dashboard

### Google OAuth Flow
1. User clicks "Sign with Google"
2. Google OAuth modal opens
3. After authentication, Google returns:
   - Google ID
   - Email
   - First/Last name
   - Profile picture
4. Backend checks if user exists:
   - If yes: updates Google ID and logs in
   - If no: creates new patient account
5. Returns JWT token
6. User redirected to dashboard

## How Incident Reporting Works

### When User Reports Incident
1. User opens incident report page (requires login)
2. Fills form:
   - Incident type (safety concern, wrong location, etc.)
   - Description
   - Auto-detects location (lat/long)
3. Clicks "Report Incident"
4. Backend:
   - Saves incident to MongoDB
   - Finds nearest hospital using coordinates
   - Sends notification to hospital admins
5. Shows user the nearest hospital info

### Hospital Receives Notification
1. Incident created in database
2. Backend finds hospital admins
3. Sends notification (email/SMS in production)
4. Admins can view incident details:
   - Reporter's info
   - Location
   - Description
   - Priority level
5. Admins can update status (open → in progress → resolved)

## Database Collections

### Users Collection
```javascript
{
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "+2341234567890",
  password: "hashed_password",
  userType: "patient", // patient, doctor, hospital_admin
  googleId: "google_id_if_oauth",
  profilePicture: "url",
  hospitalId: "ObjectId", // only for doctors/admins
  lastLogin: "2024-01-15T10:30:00Z",
  createdAt: "2024-01-15T10:30:00Z"
}
```

### Incidents Collection
```javascript
{
  reportedBy: "ObjectId", // User ID
  incidentType: "safety_concern",
  description: "...",
  location: {
    latitude: 6.5244,
    longitude: 3.3792,
    address: "Lagos, Nigeria"
  },
  nearestHospital: "ObjectId", // Hospital ID
  status: "open", // open, in_progress, resolved, closed
  priority: "critical",
  assignedTo: "ObjectId", // Hospital admin user
  createdAt: "2024-01-15T10:30:00Z"
}
```

### Hospitals Collection
```javascript
{
  name: "Lagos General Hospital",
  phone: "+2341234567890",
  email: "info@lagosgeneeral.com",
  address: "123 Hospital Street",
  city: "Lagos",
  state: "Lagos",
  location: {
    latitude: 6.5244,
    longitude: 3.3792
  },
  services: ["Emergency", "Surgery", "Maternity"],
  admins: ["ObjectId"], // Hospital admin user IDs
  verified: true,
  createdAt: "2024-01-15T10:30:00Z"
}
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/signin` - Login with email/password
- `POST /api/auth/google-auth` - Login with Google

### Incidents (requires login)
- `POST /api/incidents/` - Report incident
- `GET /api/incidents/my-incidents` - Get user's incidents
- `PATCH /api/incidents/:id/status` - Update incident status (admin only)

### Hospitals (public)
- `GET /api/hospitals/` - Get all hospitals
- `GET /api/hospitals/:id` - Get hospital details
- `GET /api/hospitals/nearby/location?latitude=6.5&longitude=3.3` - Find nearby hospitals

### Users (requires login)
- `GET /api/users/profile` - Get user profile
- `PATCH /api/users/profile` - Update profile
- `POST /api/users/change-password` - Change password

## Frontend Integration

Update your HTML files to:

1. **Check authentication on page load**:
```javascript
const token = localStorage.getItem('token');
if (!token) {
  window.location.href = 'signin.html';
}
```

2. **Include token in API calls**:
```javascript
const response = await fetch('http://localhost:5000/api/incidents/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(incidentData)
});
```

3. **Handle 401 responses** (expired token):
```javascript
if (response.status === 401) {
  localStorage.removeItem('token');
  window.location.href = 'signin.html';
}
```

## Troubleshooting

### MongoDB Connection Error
```
Error: authentication failed
```
Solutions:
- Check password in MONGODB_URI
- Verify IP is whitelisted in Network Access
- Check internet connection

### "Cannot find module 'mongoose'"
```bash
npm install mongoose
```

### Port 5000 Already in Use
```bash
# Kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### Google OAuth Not Working
- Check Client ID in signin.html and signup.html
- Verify Google Cloud project has Google+ API enabled
- Check allowed origins in OAuth credentials

## Production Checklist

Before deploying:
- [ ] Change JWT_SECRET to strong random string
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB production cluster (not free tier)
- [ ] Setup HTTPS
- [ ] Configure CORS for your domain
- [ ] Add email/SMS notification service
- [ ] Setup backup strategy for MongoDB
- [ ] Use strong database passwords
- [ ] Enable IP whitelist in MongoDB

