# Debt Recovery Case Management

Monorepo MVP for debt recovery agencies to upload, assign, track, and report case collections.

## Structure

- `client/` React + Vite + Tailwind frontend
- `server/` Node.js + Express API
- `database/` MySQL schema and seed scripts

## Build Order Implemented

1. `database/schema.sql` and `database/seed.sql`
2. Express app, DB connection, auth + middleware
3. Users, uploads, cases, dashboard, mappings routes
4. Vite + Tailwind setup, auth context, axios instance
5. Login, routing skeleton, RoleGuard
6. Dashboard, case list, case detail
7. Executive mobile card UI
8. Upload and mapping pages
9. Users page

## Local Setup

### 1) Database

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

### 2) Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 3) Client

```bash
cd client
npm install
npm run dev
```

## API Notes

- Access token expiry: 8h
- Refresh token expiry: 7d (httpOnly cookie)
- Case update rules:
  - `ptp`, `paid` require `date` and `amount`
  - all other statuses require `notes`
- Pagination defaults to `limit=25`
- Uploaded source files remain immutable in `server/uploads/`
- Case status history is tracked in `case_status_logs`

## AWS EC2 Deployment Guide (Ubuntu 22.04)

### 1) Provision EC2

- Launch `t2.micro` Ubuntu 22.04 instance
- Open inbound ports: `22`, `80`, `443` (optional)

### 2) Install dependencies

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs mysql-server nginx
sudo npm install -g pm2
```

### 3) Configure MySQL

```bash
sudo mysql
CREATE DATABASE debt_recovery;
EXIT;
mysql -u root -p debt_recovery < database/schema.sql
mysql -u root -p debt_recovery < database/seed.sql
```

### 4) Clone and install

```bash
git clone <your-repo-url> debt-recovery
cd debt-recovery
cd server && npm install
cd ../client && npm install
```

### 5) Build frontend

```bash
cd client
npm run build
```

### 6) Configure backend env

Create `server/.env` using values from `server/.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=debt_recovery
JWT_SECRET=strong_random_secret
JWT_REFRESH_SECRET=strong_random_refresh_secret
CLIENT_URL=http://your-ec2-ip
```

### 7) Run backend with PM2

```bash
cd server
pm2 start server.js --name debt-recovery-api
pm2 save
pm2 startup
```

### 8) Configure Nginx

Create `/etc/nginx/sites-available/debt-recovery`:

```nginx
server {
    listen 80;
    server_name _;

    root /home/ubuntu/debt-recovery/client/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and restart:

```bash
sudo ln -s /etc/nginx/sites-available/debt-recovery /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Security / Behavior Rules Enforced

- Role checks at backend middleware per route (403 for unauthorized)
- Passwords hashed with bcrypt salt rounds 10
- Monetary fields are `DECIMAL(15,2)`
- Date fields stored as `DATE`
- Original imported fields in `cases` are never mutated during status updates

## Default Seed Login

- `admin@test.com` / `Admin@123`