# Civic Eye 👁️
> **A unified, evidence-based road safety incident reporting and tracking platform.**

Civic Eye empowers citizens to report road hazards, traffic violations, and accidents with photo/video evidence, GPS coordinates, and detailed descriptions, while providing authorities and administrators with real-time incident validation, dispatch oversight, and analytics.

**Live app:** [civic-eye-amber.vercel.app](https://civic-eye-amber.vercel.app)

---

## 🚀 Features

- **Evidence-Based Reporting**: Capture and submit incident photos and videos with automatic validation and size limits.
- **Interactive Geospatial Mapping**: Pinpoint incident locations using interactive map pickers and coordinate geocoding.
- **Incident Categorization**: Structured classification covering overspeeding, rash driving, accidents, drunk driving, and hit-and-run incidents.
- **Citizen Dashboard**: Track personal submissions, review status history, and monitor progress in real-time.
- **Admin Command Center**: Triage incoming reports, verify evidence, update incident statuses, and coordinate field responses.
- **Security & RBAC**: Role-based access control with JSON Web Token (JWT) authentication and bcrypt password hashing.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router 7, Tailwind CSS, Lucide Icons, Axios |
| **Backend** | Node.js, Express.js, Multer (multipart evidence uploads), Morgan |
| **Database** | MongoDB, Mongoose ODM |
| **Deployment** | Vercel (Frontend & Serverless Functions), MongoDB Atlas (Cloud Database) |

---

## 📁 Repository Structure

```text
Civiceye(react)/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # AuthContext & state providers
│   │   ├── pages/              # Citizen & Admin application pages
│   │   ├── services/           # Axios API service integrations
│   │   └── utils/              # Formatters, constants, media resolution
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vercel.json             # SPA routing rewrite rules
│   └── vite.config.js
├── server/                     # Express.js REST API Server
│   ├── config/                 # MongoDB connection & connection pooling
│   ├── controllers/            # Incident, auth, category, & admin logic
│   ├── middleware/             # JWT auth, Multer upload, error handlers
│   ├── models/                 # Mongoose schemas (User, Report, Category)
│   ├── routes/                 # API endpoint routers
│   ├── uploads/                # Evidence media storage
│   ├── utils/                  # Data seeding & JWT token helpers
│   └── server.js               # Express application entrypoint
├── api/
│   └── index.js                # Vercel Serverless Function bridge
├── vercel.json                 # Monorepo build & routing configuration
└── package.json                # Workspace root scripts & dependencies
```

---

## 💻 Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a cloud MongoDB Atlas URI)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Install dependencies
```bash
# In client
cd client
npm install

# In server
cd ../server
npm install
```

### 3. Environment Variables
Create `.env` in `client/`:
```env
VITE_API_URL=/api
```

Create `.env` in `server/`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/civiceye
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=50
```

### 4. Run Development Servers
From the repository root:
```bash
# Start backend server (port 5000)
npm run server:dev

# In a separate terminal, start frontend (port 5173)
npm run client
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🚢 How to Push to GitHub

If you haven't yet created a GitHub repository:

1. Go to [GitHub](https://github.com/new) and create a **new repository** (e.g. `civiceye`).
   *(Do NOT initialize with a README, .gitignore, or license, as we already have them).*
2. In your terminal, run:

```bash
# Add your GitHub repository remote
git remote add origin https://github.com/<your-username>/<your-repo-name>.git

# Rename branch to main if needed
git branch -M main

# Push code to GitHub
git push -u origin main
```

---

## 🌐 How to Deploy to Vercel

### Step 1: Set up MongoDB Atlas (Cloud Database)
Because local `127.0.0.1` is not accessible from the cloud, you need a free cloud MongoDB database:
1. Sign up for free at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a free **M0 Shared Cluster**.
3. Under **Network Access**, add IP Address `0.0.0.0/0` (allow access from anywhere, required for dynamic serverless IPs).
4. Under **Database Access**, create a database user and password.
5. Click **Connect** > **Drivers** to copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/civiceye?retryWrites=true&w=majority
   ```

### Step 2: Deploy on Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New...** > **Project**.
2. Select your GitHub account and import your `civiceye` repository.
3. Configure **Environment Variables** in the Vercel project settings:
   - `MONGO_URI`: Required for the production API. Use your MongoDB Atlas connection string from Step 1. `MONGODB_URI` is also supported.
   - `JWT_SECRET`: A secure random string for signing JWT tokens.
   - `JWT_EXPIRES_IN`: `7d`
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: `https://<your-vercel-app-name>.vercel.app` (or leave blank to automatically accept Vercel domains)
4. Click **Deploy**.
5. Vercel will automatically build the React client and configure the Serverless `/api/*` endpoints!

---

## 🔒 Security Best Practices
- Private credentials and secret keys are stored exclusively in environment variables and are excluded by `.gitignore`.
- Password hashes are computed using `bcryptjs` with salt rounds.
- JWT tokens authenticate requests across protected routes (`/api/reports/new`, `/api/admin/*`).
- File uploads are validated by MIME type (JPEG, PNG, WebP, MP4, WebM) and payload size limits.

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
