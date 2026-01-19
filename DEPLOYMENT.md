# FlyingStudio22 Deployment Guide (Kamatera + GitHub)

This guide explains how to deploy FlyingStudio22 from GitHub to a Kamatera VPS.

## 1. Prepare GitHub Repository
1. Create a new repository on GitHub.
2. Download your project from Replit as a ZIP and extract it.
3. Initialize git and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

## 2. Kamatera VPS Setup
Once you have your Linux VPS (Ubuntu recommended):

### Install Prerequisites
```bash
# Update and install Node.js and Postgres
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib git

# Install PM2 to keep the app running
sudo npm install -g pm2
```

### Database Setup
```bash
sudo -u postgres psql
# Inside psql:
CREATE DATABASE flyingstudio;
CREATE USER fstudio WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE flyingstudio TO fstudio;
\q
```

## 3. Deploy the App
```bash
# Clone your repo
git clone <your-github-repo-url>
cd FlyingStudio22

# Install dependencies
npm install

# Create .env file
cat <<EOF > .env
DATABASE_URL=postgres://fstudio:your_password@localhost:5432/flyingstudio
DRIVE_X_PATH=/mnt/storage/DriveX
GALLERY_PATH=/mnt/storage/Gallery
NODE_ENV=production
EOF

# Build and run
npm run db:push
npm run build
pm2 start dist/index.cjs --name "flyingstudio"
```

## 5. Discord Configuration
When moving to Kamatera, you must update your Discord Developer App:
1. Go to **OAuth2** -> **General**.
2. Add a new Redirect URI: `https://<your-kamatera-ip-or-domain>/api/auth/discord/callback`.
3. Ensure this matches the `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` you set in your `.env` file.
