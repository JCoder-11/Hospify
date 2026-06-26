# Google Maps API Setup Guide

## Why Google Maps Isn't Working

The hospital-map.html file uses a **dummy API key** (`AIzaSyDemoKey123456789`) that doesn't actually work. You need to create your own API key from Google Cloud Console.

## Step-by-Step Setup

### 1. Go to Google Cloud Console
- Visit: https://console.cloud.google.com
- Sign in with your Google account
- Create a new project (if you don't have one)
- Name it: **"Remote Care"**

### 2. Enable Maps JavaScript API
- In the top search bar, search for **"Maps JavaScript API"**
- Click on it
- Click the **"ENABLE"** button
- Wait for it to enable (takes 30 seconds)

### 3. Create an API Key
- Go to **"Credentials"** in the left menu
- Click **"+ CREATE CREDENTIALS"** button
- Select **"API Key"**
- Copy your API key (you'll see a dialog with your key)

### 4. Restrict Your API Key (Optional but Recommended)
- Click on your new API key in the Credentials list
- Scroll down to **"Application restrictions"**
- Select **"HTTP referrers (web sites)"**
- Add these URLs:
  ```
  http://localhost:3000/*
  http://localhost:5000/*
  http://127.0.0.1/*
  ```
- Click **"Save"**

### 5. Add API Key to Your Website
- Open `public/hospital-map.html` in your editor
- Find this line (near the bottom):
  ```html
  <script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyDemoKey123456789" async defer onerror="window.gm_authFailure()"></script>
  ```
- Replace `AIzaSyDemoKey123456789` with your actual API key
- Save the file

### 6. Test It
- Refresh your browser
- Go to the "Find Hospital" page
- The map should now load!

## Troubleshooting

### "Google Maps Did Not Load" Message Still Shows
1. Make sure you copied the entire API key (it's usually very long)
2. Hard refresh your browser: **Ctrl+Shift+R** (Windows) or **Cmd+Shift+R** (Mac)
3. Check browser console for errors: **F12 → Console tab**
4. Look for `[v0]` log messages

### "The API project does not have this API enabled"
- You didn't enable "Maps JavaScript API"
- Go back to step 2 and enable it

### "This API key is not authorized to use this service"
- The API key restrictions are too strict
- Go to Credentials → Your key → Remove application restrictions
- Or add localhost URLs as shown in step 4

### API Key Works But Shows "Google Maps is not loaded"
- There's likely a JavaScript error
- Open DevTools (F12)
- Check Console tab for red error messages
- Share the error in the browser console

## What API Key Allows
Your API key will allow:
- ✓ Display interactive maps
- ✓ Show hospital markers
- ✓ Calculate distances
- ✓ Display hospital information

## Security Note
- This key is for **localhost development only**
- Before deploying to production, create a separate key with only your domain URL
- Never commit your real API key to GitHub
