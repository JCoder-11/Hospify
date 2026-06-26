# Remote Care - API Keys Setup Guide

## Framework Stack
**Frontend:** Vanilla HTML5, CSS3, and JavaScript (No framework)
**Backend:** Node.js + Express.js
**Database:** Supabase (PostgreSQL)
**Authentication:** JWT tokens + Google OAuth 2.0
**Maps:** Google Maps API

---

## 1. Supabase API Keys Setup

You already have your Supabase URL. Now you need the API keys:

### Step 1: Get Anon Key
1. Go to [supabase.com](https://supabase.com) and log in
2. Select your project "Remote Care"
3. Click **Settings** (bottom left)
4. Click **API** in the left menu
5. Copy the **`anon` key** (public key)
6. Paste it into `.env` file as `SUPABASE_KEY`

### Step 2: Get Service Role Key
1. In the same **Settings > API** page
2. Scroll down to find **`service_role` key** (secret key)
3. Copy it
4. Paste it into `.env` file as `SUPABASE_SERVICE_ROLE_KEY`

### Step 3: Verify Connection
```bash
cd server
npm install
npm run dev
```

Check if you see: `Server running on port 5000`
And: `Supabase connected successfully`

---

## 2. Google Maps API Key Setup

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click **Select a Project** (top left)
3. Click **NEW PROJECT**
4. Name it: `Remote Care Maps`
5. Click **CREATE**

### Step 2: Enable Google Maps API
1. Wait for project to be created
2. Search for **"Maps JavaScript API"**
3. Click it and press **ENABLE**

### Step 3: Create API Key
1. Go to **Credentials** (left menu)
2. Click **+ CREATE CREDENTIALS**
3. Choose **API Key**
4. Copy the key and paste into `.env` as `GOOGLE_MAPS_API_KEY`

### Step 4: Restrict API Key (Security)
1. Click on your API key in Credentials
2. Under **Application restrictions**, select **HTTP referrers**
3. Add: `http://localhost:*`
4. Under **API restrictions**, click **Restrict key**
5. Select only **Maps JavaScript API**
6. Click **SAVE**

### Step 5: Use in Hospital Map Page
The `hospital-map.html` file already has the Google Maps integration. Just update the script src:

Find this line in `hospital-map.html`:
```html
<script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyDemoKey123456789"></script>
```

Replace `AIzaSyDemoKey123456789` with your actual API key from Step 3.

---

## 3. Google OAuth Setup (for Sign In/Sign Up)

### Step 1: Create OAuth Credential
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Make sure you're in your **Remote Care** project
3. Go to **Credentials** (left menu)
4. Click **+ CREATE CREDENTIALS**
5. Choose **OAuth 2.0 Client ID**
6. If asked, configure consent screen first:
   - Choose **External**
   - Fill in app name: `Remote Care`
   - Add your email
   - Click **SAVE AND CONTINUE**

### Step 2: Configure OAuth 2.0
1. After setting up consent screen, create credential again
2. Choose **Web application**
3. Under **Authorized origins**, add:
   - `http://localhost:3000`
   - `http://localhost:5000`
4. Under **Authorized redirect URIs**, add:
   - `http://localhost:5000/api/auth/google/callback`
5. Click **CREATE**
6. Copy your **Client ID** and **Client Secret**

### Step 3: Update .env File
```
GOOGLE_CLIENT_ID=your-copied-client-id
GOOGLE_CLIENT_SECRET=your-copied-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Step 4: Update Frontend Files
Replace `YOUR_GOOGLE_CLIENT_ID_HERE` in:
- `public/signin.html` (line with `client_id:`)
- `public/signup.html` (line with `client_id:`)

With your actual Client ID from Step 2.

---

## Quick Checklist

```
☐ Supabase Anon Key copied to .env
☐ Supabase Service Role Key copied to .env
☐ Google Maps API Key copied to .env
☐ Google Maps API Key added to hospital-map.html script
☐ Google OAuth Client ID copied to .env
☐ Google OAuth Client Secret copied to .env
☐ Google Client ID added to signin.html
☐ Google Client ID added to signup.html
☐ Backend running: npm run dev in server/
☐ Frontend accessible at http://localhost:3000
```

---

## Testing

### Test Authentication
1. Open http://localhost:3000/signup.html
2. Sign up with email and password
3. Check Supabase dashboard > Authentication > Users
4. You should see your new user

### Test Google Sign In
1. Click "Sign In with Google" button
2. Select your Google account
3. Should redirect to hospital.html with token stored

### Test Google Maps
1. Go to http://localhost:3000/hospital-map.html
2. Enable location on browser
3. Should show map with your location and nearest hospitals

---

## Troubleshooting

**Error: "Supabase connection failed"**
- Check SUPABASE_URL and SUPABASE_KEY in .env
- Make sure keys are copied correctly (no extra spaces)
- Restart backend: `npm run dev`

**Error: "Google is not defined"**
- Check that Google SDK scripts are loaded in HTML head
- Verify Client ID is correct (not placeholder text)
- Check browser console for errors

**Error: "Map not displaying"**
- Verify Google Maps API key is in .env and hospital-map.html
- Check that Maps JavaScript API is enabled in Google Cloud Console
- Try using incognito window (clears cache)

---

## Environment Variables Summary

| Variable | Where to Get | Used For |
|----------|--------------|----------|
| `SUPABASE_URL` | Supabase Settings > API | Database connection |
| `SUPABASE_KEY` | Supabase Settings > API (anon key) | Frontend auth requests |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Settings > API (service_role) | Backend database operations |
| `GOOGLE_MAPS_API_KEY` | Google Cloud Console > Credentials | Hospital map display |
| `GOOGLE_CLIENT_ID` | Google Cloud Console > OAuth | User sign in/up |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console > OAuth | Backend OAuth handling |
| `JWT_SECRET` | Create your own | Session token signing |

