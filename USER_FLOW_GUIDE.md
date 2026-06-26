# Remote Care - Complete User Flow Guide

## System Overview

Remote Care is a healthcare incident management system with three user roles:
1. **Patient** - Reports incidents and accesses healthcare services
2. **Doctor** - Views patient incidents (future enhancement)
3. **Hospital Admin** - Manages all incident reports from their dashboard

---

## Patient Flow (Most Common)

### 1. Patient Signs Up
**Page**: `signup.html`

Steps:
1. User fills in:
   - First Name
   - Last Name
   - Email
   - Phone Number
   - **Select "Patient" as User Type** ← Important!
   - Password (min 8 characters)
2. Click "Create Account"
3. Data saved to MongoDB
4. JWT token generated and stored in localStorage
5. Auto-redirected to `hospital.html` (home/dashboard)

**Result**: Patient account created, user is logged in

---

### 2. Patient Accesses Services
**Page**: `services.html`

Options available:
- Report Incident
- Find Nearest Hospital
- View Health Tips
- Emergency Contacts

**Important**: To access "Report Incident", patient MUST be logged in

---

### 3. Patient Reports Incident
**Page**: `incident.html`

**Authentication Check**: 
- If not logged in → Redirected to signin.html
- If logged in → Can proceed

Steps:
1. Click "Report Incident" on services page
2. `checkAuthAndReport()` function checks:
   - Is token in localStorage?
   - Is user.email present?
3. If YES → Allowed to access incident.html
4. If NO → Alert message: "Please sign in to report an incident..."
5. If NO → Redirected to signin.html

On incident.html:
1. Allow location permission (browser will ask)
2. Fill in incident details:
   - Title (e.g., "Medical Emergency")
   - Description (e.g., "Severe headache and fever")
   - Upload images (optional)
3. Click "Submit Report"
4. Backend receives:
   - User ID (from JWT token)
   - Incident data
   - Patient details (name, email, phone from database)
   - Location coordinates
5. Backend finds nearest hospital
6. Incident created in MongoDB
7. Hospital admin notified (setup ready)
8. Success message shows Incident ID
9. Auto-redirects to services.html

**Result**: Incident reported to hospital with patient contact details

---

### 4. Patient Signs Out
Steps:
1. Click logout button (if available on page)
2. Token and user data removed from localStorage
3. Redirected to signin.html

---

## Hospital Admin Flow

### 1. Admin Signs Up
**Page**: `signup.html`

Steps:
1. Fill in:
   - First Name
   - Last Name
   - Email
   - Phone Number
   - **Select "Hospital Admin" as User Type** ← Important!
   - Password
2. Click "Create Account"
3. Data saved to MongoDB
4. JWT token generated
5. **Auto-redirected to `admin-dashboard.html`** ← Key difference!

**Important**: Only users with `userType: "hospital_admin"` can access admin dashboard

---

### 2. Admin Logs Into Dashboard
**Page**: `admin-dashboard.html`

**Authentication Check**:
```javascript
if (!token || user.userType !== 'hospital_admin') {
    alert('Access denied. Admin access required.');
    window.location.href = 'signin.html';
}
```

If not authorized → Redirected to signin.html

If authorized:
1. Dashboard loads
2. Shows welcome message with admin name
3. Fetches all incidents from backend
4. Displays incidents table:
   - Patient name & email
   - Incident type
   - Priority level (critical, high, medium, low)
   - Current status (open, in_progress, resolved, closed)
   - Date/time reported
   - Location details
5. Shows dashboard stats:
   - Total incidents
   - Open incidents count
   - Critical incidents count

---

### 3. Admin Views Incident Details
Steps:
1. Click on any incident in the table
2. Modal popup shows:
   - **Patient Information**: Name, email, phone, user type
   - **Incident Details**: Type, priority, status, description
   - **Location Information**: Address, latitude, longitude
   - **Nearest Hospital**: Hospital name, phone, address
   - **Status Dropdown**: Change incident status

---

### 4. Admin Updates Incident Status
Steps:
1. Click incident to open details
2. Use "Status Dropdown" in modal
3. Change from:
   - **open** → In Progress (hospital started handling)
   - **in_progress** → Resolved (patient treated)
   - **resolved** → Closed (case completed)
4. Click "Update Status" button
5. Confirmation message shown
6. Dashboard refreshes
7. Status badge updates in table

---

### 5. Admin Searches Incidents
Steps:
1. Use search box at top of dashboard
2. Type patient name or email
3. Table filters in real-time
4. Shows only matching incidents

---

### 6. Admin Refreshes Data
Steps:
1. Click "Refresh" button
2. New incidents loaded from backend
3. Dashboard stats updated
4. Useful after patient reports incident

---

### 7. Admin Logs Out
Steps:
1. Click "Logout" button in sidebar
2. Confirm logout
3. Token and user data removed
4. Redirected to signin.html

---

## Complete User Journey Example

### Scenario: Patient Reports Medical Emergency

**Time 00:00 - Patient Signs Up**
```
Patient opens signup.html
→ Enters: John Doe, john@example.com, +234123456789, Patient, Password123
→ Clicks Create Account
→ Account created in MongoDB: {firstName: "John", userType: "patient", ...}
→ JWT token generated
→ Redirected to hospital.html
```

**Time 00:05 - Patient Needs Help**
```
Patient clicks "Report Incident" on services.html
→ checkAuthAndReport() checks token (exists!) ✓
→ Allows access to incident.html
```

**Time 00:10 - Patient Reports Incident**
```
Patient on incident.html:
→ Browser asks for location permission
→ Patient allows → Gets: Latitude: 6.5244, Longitude: 3.3792
→ Fills form:
  - Title: "Medical Emergency"
  - Description: "Severe abdominal pain"
  - No images uploaded
→ Clicks "Submit Report"
→ Backend receives POST /api/incidents/ with:
  {
    reportedBy: "patient_user_id",
    incidentType: "medical_emergency",
    description: "Severe abdominal pain",
    priority: "high",
    location: {latitude: 6.5244, longitude: 3.3792},
  }
→ Backend populates patient details from user database:
  {reportedByDetails: {firstName: "John", email: "john@example.com", ...}}
→ Backend finds nearest hospital (e.g., Lagos General Hospital)
→ Incident saved to MongoDB
→ Notification sent to hospital admin (email/SMS ready)
→ Success message: "Incident ID: 507f1f77bcf86cd799439011"
→ Redirected to services.html
```

**Time 00:15 - Hospital Admin Sees Incident**
```
Hospital Admin opens admin-dashboard.html
→ JWT check: token exists, userType = "hospital_admin" ✓
→ Dashboard loads
→ Clicks Refresh button
→ Backend returns new incidents including:
  {
    _id: "507f1f77bcf86cd799439011",
    reportedByDetails: {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "+234123456789"
    },
    incidentType: "medical_emergency",
    description: "Severe abdominal pain",
    priority: "high",
    status: "open",
    location: {latitude: 6.5244, longitude: 3.3792, address: "Lagos, Nigeria"},
    createdAt: "2024-01-15T00:10:00Z"
  }
→ Incident appears in table with:
  ✓ Patient: John Doe, john@example.com
  ✓ Type: MEDICAL EMERGENCY
  ✓ Priority: High (orange badge)
  ✓ Status: Open (yellow badge)
  ✓ Time: Jan 15, 00:10
```

**Time 00:20 - Hospital Admin Updates Status**
```
Admin clicks on the incident
→ Modal opens showing all details including patient contact
→ Admin reads: "Patient: John Doe, +234123456789"
→ Admin's medical team can now call patient directly!
→ Admin changes status dropdown to "In Progress"
→ Clicks "Update Status"
→ Incident status updated in MongoDB
→ Badge changes: "open" → "in_progress" (blue badge)
```

**Time 02:00 - Case Resolved**
```
Hospital admin calls John
→ Medical team treats John successfully
→ Admin updates status to "Resolved"
→ Later, changes to "Closed"
→ Patient receives update (future: SMS/email)
```

---

## Key Security Features

### Patient Cannot Access Admin Dashboard
- Only users with `userType: "hospital_admin"` allowed
- Checked via JWT token verification

### Patient Cannot Report Without Signing In
- `checkAuthAndReport()` verifies login
- Prevents anonymous incident reports
- Ensures hospital gets patient contact details

### Hospital Admin Cannot See Patient Details Without Login
- JWT token required
- User role verified
- Unauthorized access redirected to signin

### Data Flow Security
```
Patient Data (Email, Phone) 
  ↓ (Hidden in Frontend)
MongoDB (Encrypted at rest)
  ↓ (JWT protected API)
Admin Dashboard (HTTPS only in production)
  ↓ (Admin can see patient contact)
Hospital Staff (Can call patient directly)
```

---

## API Endpoints Used

### Authentication
- `POST /api/auth/signup` - Create account (Patient or Hospital Admin)
- `POST /api/auth/signin` - Login with email/password

### Incidents (Requires JWT)
- `POST /api/incidents/` - Report incident (Patient)
- `GET /api/incidents/` - Get all incidents (Hospital Admin)
- `PATCH /api/incidents/:id/status` - Update status (Hospital Admin)

### User Profiles (Requires JWT)
- `GET /api/users/profile` - Get user info

---

## Testing Checklist

- [ ] Create patient account (select "Patient" role)
- [ ] Verify patient can access services.html
- [ ] Verify "Report Incident" button requires login
- [ ] Report an incident from services.html
- [ ] Verify incident data saved (check MongoDB)
- [ ] Create hospital admin account (select "Hospital Admin" role)
- [ ] Verify admin redirected to admin-dashboard.html
- [ ] Verify admin can see patient incident with contact details
- [ ] Verify admin can update incident status
- [ ] Verify patient cannot access admin dashboard
- [ ] Verify logout works

---

## Production Deployment Checklist

Before going live:
- [ ] MongoDB cluster set to production tier
- [ ] JWT_SECRET changed to long random string
- [ ] NODE_ENV=production in backend
- [ ] API_URL updated to production domain
- [ ] CORS configured for production domain
- [ ] HTTPS enabled on all pages
- [ ] Email/SMS notifications configured
- [ ] Database backups automated
- [ ] Error monitoring setup (Sentry)
- [ ] Rate limiting configured
- [ ] User input validation on all forms

