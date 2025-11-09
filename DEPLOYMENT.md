# Deployment Guide

This guide covers different deployment options for your Express TypeScript Drizzle API.

## 📋 Table of Contents

- [Vercel Deployment](#vercel-deployment)
- [Railway Deployment](#railway-deployment)
- [Docker Deployment](#docker-deployment)
- [VPS Deployment](#vps-deployment)

## 🚀 Vercel Deployment

Perfect for serverless deployment with automatic scaling.

### Prerequisites

- Vercel account
- Neon/Supabase PostgreSQL database
- Upstash Redis account

### Step 1: Setup Database

#### Option A: Neon (Recommended)

1. Go to [Neon](https://neon.tech/)
2. Create new project
3. Copy connection string
4. Run migrations:

```bash
DATABASE_URL="postgresql://..." npm run db:migrate
DATABASE_URL="postgresql://..." npm run db:seed
```

#### Option B: Supabase

1. Go to [Supabase](https://supabase.com/)
2. Create new project
3. Go to Settings → Database
4. Copy connection string (use connection pooling)
5. Run migrations as above

### Step 2: Setup Redis

1. Go to [Upstash Redis](https://upstash.com/)
2. Create new database
3. Copy `UPSTASH_REDIS_URL` and `UPSTASH_REDIS_TOKEN`

### Step 3: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

### Step 4: Configure Environment Variables

In Vercel dashboard, add these environment variables:

```env
NODE_ENV=production
DATABASE_URL=postgresql://...
UPSTASH_REDIS_URL=https://...
UPSTASH_REDIS_TOKEN=...
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
API_PREFIX=/api/v1
SWAGGER_ENABLED=true
CORS_ORIGIN=*
```

### Step 5: Deploy to Production

```bash
vercel --prod
```

Your API will be available at: `https://your-app.vercel.app`

### Notes

- Vercel has 10-second execution limit for Hobby plan
- Use Edge Functions for faster cold starts
- Neon has connection pooling built-in
- Upstash Redis is serverless-optimized

## 🚂 Railway Deployment

Easy deployment with managed PostgreSQL and Redis.

### Step 1: Create Railway Account

Go to [Railway](https://railway.app/) and sign up.

### Step 2: Deploy from GitHub

1. Click "New Project"
2. Choose "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect and deploy

### Step 3: Add PostgreSQL

1. Click "New" → "Database" → "Add PostgreSQL"
2. Railway automatically sets `DATABASE_URL`

### Step 4: Add Redis

1. Click "New" → "Database" → "Add Redis"
2. Railway automatically sets `REDIS_URL`

### Step 5: Configure Environment Variables

Add these in Railway dashboard:

```env
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
API_PREFIX=/api/v1
SWAGGER_ENABLED=true
CORS_ORIGIN=*
```

### Step 6: Run Migrations

In Railway dashboard, add deployment command:

```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run db:migrate && npm run db:seed && npm start"
  }
}
```

### Notes

- Railway provides $5 free credit monthly
- Automatic HTTPS and custom domains
- Built-in monitoring and logs
- No cold starts

## 🐳 Docker Deployment

Deploy using Docker containers to any platform.

### Build and Run Locally

```bash
# Build image
docker build -t express-api:latest .

# Run container
docker run -d \
  --name express-api \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e JWT_SECRET="your-secret" \
  -e JWT_REFRESH_SECRET="your-refresh-secret" \
  express-api:latest
```

### Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Deploy to Docker Hub

```bash
# Login
docker login

# Tag image
docker tag express-api:latest username/express-api:latest

# Push
docker push username/express-api:latest
```

### Deploy to DigitalOcean App Platform

1. Push Docker image to Docker Hub
2. Create new app in DigitalOcean
3. Select Docker Hub as source
4. Configure environment variables
5. Deploy

## 🖥️ VPS Deployment

Deploy to a Virtual Private Server (DigitalOcean, Linode, AWS EC2).

### Prerequisites

- Ubuntu 22.04 LTS server
- Domain name (optional)
- SSH access

### Step 1: Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL 16
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update
sudo apt install -y postgresql-16

# Install Redis
sudo apt install -y redis-server

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

### Step 2: Setup Database

```bash
# Create database and user
sudo -u postgres psql

CREATE DATABASE app_db;
CREATE USER app_user WITH ENCRYPTED PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE app_db TO app_user;
\q
```

### Step 3: Clone and Setup Application

```bash
# Clone repository
cd /var/www
sudo git clone <your-repo-url> api
sudo chown -R $USER:$USER /var/www/api
cd api

# Install dependencies
npm install

# Create .env file
cp .env.example .env
nano .env  # Edit with your configuration

# Build application
npm run build

# Run migrations
npm run db:migrate
npm run db:seed
```

### Step 4: Setup PM2

```bash
# Start application
pm2 start dist/server.js --name api

# Setup PM2 startup
pm2 startup
pm2 save

# Monitor
pm2 monit
```

### Step 5: Setup Nginx

```bash
sudo nano /etc/nginx/sites-available/api
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 6: Setup SSL (Optional)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Step 7: Setup Firewall

```bash
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

## 📊 Monitoring & Logging

### PM2 Monitoring

```bash
# View logs
pm2 logs api

# Monitor resources
pm2 monit

# Status
pm2 status
```

### Application Logs

```bash
# Application logs
tail -f /var/www/api/logs/app.log

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

## 🔄 CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Deploy to VPS
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/api
            git pull
            npm install
            npm run build
            npm run db:migrate
            pm2 restart api
```

## 🚨 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connection
psql -h localhost -U app_user -d app_db
```

### Redis Connection Issues

```bash
# Check Redis status
sudo systemctl status redis

# Test connection
redis-cli ping
```

### Application Not Starting

```bash
# Check PM2 logs
pm2 logs api --lines 100

# Check port availability
sudo lsof -i :3000
```

## 📈 Performance Optimization

1. **Enable Redis caching**
   - Ensure Redis is connected
   - Monitor cache hit rates

2. **Database optimization**
   - Add indexes for frequently queried fields
   - Use connection pooling
   - Monitor slow queries

3. **Enable compression**
   - Already enabled in app.ts
   - Nginx gzip compression

4. **CDN for static assets**
   - Use Cloudflare or similar
   - Cache API responses when appropriate

## 🔐 Security Checklist

- [ ] Use strong JWT secrets (min 32 characters)
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up firewall
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity
- [ ] Use environment variables for secrets
- [ ] Implement rate limiting
- [ ] Regular backups

## 💾 Backup Strategy

### Database Backup

```bash
# Backup
pg_dump -U app_user app_db > backup_$(date +%Y%m%d).sql

# Restore
psql -U app_user app_db < backup_20240101.sql
```

### Automated Backups

```bash
# Add to crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * pg_dump -U app_user app_db > /backups/db_$(date +\%Y\%m\%d).sql
```

## 📞 Support

For deployment issues, check:
- Application logs
- Database logs
- Server logs
- Network configuration

Create an issue in the repository for help.
