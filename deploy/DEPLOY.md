# HashGuard — DigitalOcean Deployment Guide
## Manual deployment via SSH (no Docker)

---

## 1. Create the Droplet

1. Log in to DigitalOcean → **Create** → **Droplets**
2. Choose **Ubuntu 22.04 LTS**
3. Plan: **Basic / Regular** — $6/mo (1 vCPU, 1GB RAM) is fine to start
4. Region: choose closest to your users
5. Authentication: **SSH Keys** (recommended) — add your public key
6. Click **Create Droplet**

Note your droplet's IP address (e.g. `165.22.10.42`).

---

## 2. First Login & Server Hardening

```bash
# Connect as root
ssh root@YOUR_DROPLET_IP

# Create a non-root user
adduser deploy
usermod -aG sudo deploy

# Copy SSH key to new user
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy

# Switch to deploy user for everything else
su - deploy
```

---

## 3. Install Dependencies on the Server

```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node -v   # should show v20.x
npm -v

# Install PM2 globally
sudo npm install -g pm2

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install git (to pull your code)
sudo apt install -y git
```

---

## 4. Configure PostgreSQL

```bash
sudo -u postgres psql

-- Inside psql:
CREATE USER hashguard_user WITH PASSWORD 'your_secure_password';
CREATE DATABASE hashguard_db OWNER hashguard_user;
GRANT ALL PRIVILEGES ON DATABASE hashguard_db TO hashguard_user;
\q
```

---

## 5. Set Up Application Directory

```bash
sudo mkdir -p /var/www/hashguard
sudo chown deploy:deploy /var/www/hashguard
sudo mkdir -p /var/log/hashguard
sudo chown deploy:deploy /var/log/hashguard
```

---

## 6. Transfer Your Code (from your local machine)

```bash
# From your LOCAL machine — run this in the project root

# Option A: rsync (fast, incremental)
rsync -avz --exclude node_modules --exclude dist --exclude .env \
  ./backend/ deploy@YOUR_DROPLET_IP:/var/www/hashguard/backend/

rsync -avz --exclude node_modules --exclude dist \
  ./frontend/ deploy@YOUR_DROPLET_IP:/var/www/hashguard/frontend/

rsync -avz ./deploy/ deploy@YOUR_DROPLET_IP:/var/www/hashguard/deploy/

# Option B: git clone (if your repo is on GitHub)
# ssh deploy@YOUR_DROPLET_IP
# cd /var/www/hashguard
# git clone https://github.com/YOUR_USER/hashguard.git .
```

---

## 7. Configure Backend Environment

```bash
# On the SERVER
cp /var/www/hashguard/backend/.env.example /var/www/hashguard/backend/.env
nano /var/www/hashguard/backend/.env

# Fill in:
# NODE_ENV=production
# PORT=5000
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=hashguard_db
# DB_USER=hashguard_user
# DB_PASSWORD=your_secure_password
# CORS_ORIGINS=https://your-domain.com
# UPLOAD_DIR=/var/www/hashguard/uploads
# MAX_FILE_SIZE_MB=50
```

```bash
# Create uploads dir
mkdir -p /var/www/hashguard/uploads
```

---

## 8. Build & Start the Backend

```bash
cd /var/www/hashguard/backend
npm install
npm run build        # compiles TypeScript → dist/

# Start with PM2
pm2 start /var/www/hashguard/deploy/ecosystem.config.js

# Save PM2 state so it restarts on server reboot
pm2 save
pm2 startup          # follow the printed command to register systemd service

# Check it's running
pm2 status
pm2 logs hashguard-api
```

Test the API:
```bash
curl http://localhost:5000/api/v1/health
# Should return: {"status":"ok", ...}
```

---

## 9. Build the Frontend

```bash
cd /var/www/hashguard/frontend
npm install
npm run build        # outputs to dist/

# Copy built files to web root
sudo mkdir -p /var/www/hashguard/frontend-dist
sudo cp -r dist/* /var/www/hashguard/frontend-dist/
```

---

## 10. Configure Nginx

```bash
# Copy the nginx config
sudo cp /var/www/hashguard/deploy/nginx.conf /etc/nginx/sites-available/hashguard

# Edit it — replace your-domain.com or use the IP for now
sudo nano /etc/nginx/sites-available/hashguard
# Change: root /var/www/hashguard/frontend-dist;
# Change: server_name YOUR_DROPLET_IP;

# Enable the site
sudo ln -s /etc/nginx/sites-available/hashguard /etc/nginx/sites-enabled/

# Remove default site
sudo rm -f /etc/nginx/sites-enabled/default

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

Visit `http://YOUR_DROPLET_IP` — your app should be live!

---

## 11. (Optional) Add a Domain + HTTPS with Certbot

```bash
# Point your domain's A record to YOUR_DROPLET_IP first, then:
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renew is set up automatically. Test it:
sudo certbot renew --dry-run
```

---

## 12. Firewall Setup

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## Redeployment Workflow (after code changes)

```bash
# From your LOCAL machine:
rsync -avz --exclude node_modules --exclude dist --exclude .env \
  ./backend/ deploy@YOUR_DROPLET_IP:/var/www/hashguard/backend/

# On the server:
ssh deploy@YOUR_DROPLET_IP
cd /var/www/hashguard/backend
npm install
npm run build
pm2 restart hashguard-api

# For frontend changes:
# Locally: npm run build → rsync dist/ → server
rsync -avz ./frontend/dist/ deploy@YOUR_DROPLET_IP:/var/www/hashguard/frontend-dist/
```

---

## Useful Commands

```bash
pm2 status                    # app status
pm2 logs hashguard-api        # live logs
pm2 restart hashguard-api     # restart app
sudo systemctl status nginx   # nginx status
sudo tail -f /var/log/nginx/error.log  # nginx errors
sudo -u postgres psql -d hashguard_db  # DB shell
```
