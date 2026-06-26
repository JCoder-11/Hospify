# MongoDB Setup Guide for Remote Care

## Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Start Free"
3. Sign up with email or Google account
4. Verify your email

## Step 2: Create a Cluster

1. Click "Create" after signup
2. Select "M0 Free Tier" (free forever)
3. Choose a cloud provider (AWS recommended)
4. Select region closest to Nigeria (Frankfurt or Ireland works)
5. Click "Create Cluster"
6. Wait 1-2 minutes for cluster to be created

## Step 3: Create Database User

1. Go to "Database Access" in left menu
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Set Username: `remotecare_user`
5. Set strong Password (copy and save it!)
6. Built-in Role: "Atlas admin" (for development)
7. Click "Add User"

## Step 4: Get Connection String

1. Go to "Database" in left menu
2. Click "Connect" on your cluster
3. Select "Connect your application"
4. Choose "Node.js" driver
5. Copy the connection string
6. It looks like: `mongodb+srv://remotecare_user:<password>@cluster0.xxxxx.mongodb.net/remotecare?retryWrites=true&w=majority`
7. Replace `<password>` with your actual password

## Step 5: Add to .env File

Create/Update `server/.env` with:

```
MONGODB_URI=mongodb+srv://remotecare_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/remotecare?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NODE_ENV=development
PORT=5000
```

## Step 6: Whitelist Your IP

1. Go to "Network Access" in left menu
2. Click "Add IP Address"
3. Click "Allow access from anywhere" (for development)
   - Or add your current IP address
4. Click "Confirm"

## Step 7: Test Connection

In terminal:
```bash
cd server
npm install
npm run dev
```

You should see: `Connected to MongoDB successfully`

## Troubleshooting

**"Authentication failed"**
- Double-check password in connection string
- Make sure IP is whitelisted

**"Cannot find module 'mongoose'"**
- Run `npm install mongoose`

**"Connection timeout"**
- Check if your IP is whitelisted in Network Access
- Try "Allow access from anywhere" temporarily

## What MongoDB Stores

After setup, these collections will be created automatically:
- `users` - Patient, Doctor, Hospital Admin accounts
- `incidents` - Incident reports with locations
- `hospitals` - Hospital information and locations
- `sessions` - Active user sessions (optional)

