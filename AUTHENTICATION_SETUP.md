# Remote Care Authentication Setup Guide

This guide will walk you through setting up the authentication system for the Remote Care platform using Express.js backend and Supabase database.

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Supabase account (free tier available at https://supabase.com)
- Google OAuth credentials (optional, for Google sign-in)

## Step 1: Supabase Setup

### 1.1 Create a Supabase Project
1. Go to [Supabase](https://supabase.com) and sign up
2. Create a new project (choose a region closest to your users)
3. Note down your **Project URL** and **Anon Key** from Project Settings

### 1.2 Create Database Schema
1. In Supabase, go to SQL Editor
2. Copy the entire content from `server/database/schema.sql`
3. Paste it in the SQL editor and execute

This creates:
- `users` table - stores user credentials and profile information
- `incidents` table - stores reported incidents
- `incident_images` table - stores uploaded images for incidents
- `hospitals` table - stores hospital locations and information
- All necessary indexes for performance
- Row Level Security (RLS) policies for data protection

## Step 2: Backend Setup

### 2.1 Install Dependencies
```bash
cd server
npm install
```

### 2.2 Configure Environment Variables
1. Copy `.env.example` to `.env`
```bash
cp .env.example .env
```

2. Fill in the `.env` file with your values:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key-here
JWT_SECRET=generate-a-random-secret-key
PORT=5000
NODE_ENV=development
```

### 2.3 Start the Backend Server
```bash
npm run dev
```

The server should start on http://localhost:5000

## Step 3: Google OAuth Setup (Optional)

### 3.1 Create Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web Application)
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy your Client ID and Client Secret

### 3.2 Add to Environment Variables
```
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

## Step 4: Frontend Integration

### 4.1 Sign Up Page (`public/signup.html`)
- Form collects: First Name, Last Name, Email, Phone, User Type, Password
- Password must be at least 8 characters
- Passwords must match
- User must agree to terms

### 4.2 Sign In Page (`public/signin.html`)
- Simple email and password login
- "Forgot Password" link (implement password reset in next phase)
- Google sign-in option

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/signup`
Creates a new user account
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+234 (9) 000-0000",
  "userType": "patient|healthcare_provider|admin",
  "password": "SecurePassword123!"
}
```
Response:
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "userType": "patient"
  }
}
```

#### POST `/api/auth/signin`
Authenticates a user
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```
Response: Same as signup response

#### POST `/api/auth/verify`
Verifies a JWT token
```json
{
  "token": "jwt-token-here"
}
```
Response:
```json
{
  "valid": true,
  "user": {
    "id": "uuid",
    "email": "email@example.com"
  }
}
```

## Database Schema Overview

### Users Table
- `id` - UUID (Primary Key)
- `email` - Email address (Unique)
- `first_name` - User's first name
- `last_name` - User's last name
- `phone` - Phone number
- `user_type` - Type: 'patient', 'healthcare_provider', or 'admin'
- `password_hash` - Bcrypt hashed password
- `is_verified` - Email verification status
- `last_login` - Timestamp of last login
- `created_at` - Account creation date

### Incidents Table
- `id` - UUID (Primary Key)
- `user_id` - Reference to users table
- `title` - Incident title
- `description` - Detailed description
- `location` - Location name/address
- `latitude` - Geographic location
- `longitude` - Geographic location
- `status` - 'pending', 'in_progress', 'resolved'
- `assigned_hospital_id` - Assigned hospital
- `created_at` - Report date
- `updated_at` - Last update date

## Security Features

1. **Password Hashing** - Uses bcryptjs with 10 salt rounds
2. **JWT Authentication** - 7-day token expiration
3. **Row Level Security** - Supabase RLS policies enforce data isolation
4. **Environment Variables** - Sensitive data kept in `.env` file
5. **Input Validation** - Server-side validation on all endpoints
6. **CORS** - Configured to accept requests from frontend

## Testing the Authentication Flow

### Sign Up Flow
1. Open `public/signup.html`
2. Fill in all required fields
3. Click "Sign Up"
4. Check browser console for token storage
5. Should redirect to home page on success

### Sign In Flow
1. Open `public/signin.html`
2. Enter email and password
3. Click "Sign In"
4. Should redirect to home page on success

### Verify Token
```bash
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"token": "your-jwt-token-here"}'
```

## Troubleshooting

### Connection refused on localhost:5000
- Make sure backend server is running with `npm run dev`
- Check that PORT 5000 is not in use by another process

### Supabase connection error
- Verify SUPABASE_URL and SUPABASE_KEY in `.env` are correct
- Check that your Supabase project is active

### Password hashing fails
- Ensure bcryptjs is installed: `npm install bcryptjs`
- Clear node_modules and reinstall if issues persist

### CORS errors
- Update CORS_ORIGIN in `.env` to match your frontend URL
- Ensure cors middleware is enabled in server.js

## Next Steps

1. Implement password reset functionality
2. Add email verification system
3. Complete Google OAuth integration
4. Add two-factor authentication
5. Implement user profile management
6. Add incident status notifications

## Support

For issues or questions, please refer to:
- [Supabase Documentation](https://supabase.com/docs)
- [Express.js Documentation](https://expressjs.com)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
