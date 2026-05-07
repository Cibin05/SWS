# 📄 SWS AI — Document Management Dashboard

A full-stack document management system for uploading, processing, and tracking PDF files with real-time notifications.

---

## 🏗️ Tech Stack

### Frontend
- React 19 + TypeScript
- TanStack Router + TanStack Query
- Tailwind CSS v4
- Socket.IO Client
- Axios

### Backend
- Node.js + Express.js
- MongoDB Atlas + Mongoose
- Socket.IO
- Multer (PDF uploads)
- JWT Authentication + bcrypt

---

## 📁 Project Structure

```
├── backend/          # Express API server
│   ├── src/
│   │   ├── config/       # Database connection
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth, error, upload middleware
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API routes
│   │   ├── services/     # Socket.IO & notification services
│   │   └── utils/        # JWT helper
│   ├── uploads/          # Uploaded PDF files (gitignored)
│   └── server.js         # Entry point
│
└── src/              # React frontend
    ├── components/       # UI components
    ├── context/          # Auth, Upload, Notification contexts
    ├── layouts/          # Page layouts
    ├── pages/            # Dashboard, Auth pages
    ├── routes/           # TanStack Router routes
    └── services/         # API + Socket.IO clients
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend Setup
```bash
cd backend
npm install
# Copy and fill in your values:
cp .env.example .env
npm run dev
```

### Frontend Setup
```bash
npm install
npm run dev
```

### Environment Variables (`backend/.env`)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/document-dashboard
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| POST | `/api/upload` | Bulk PDF upload | ✅ |
| POST | `/api/upload/single` | Single PDF upload | ✅ |
| GET | `/api/documents` | List documents | ✅ |
| GET | `/api/documents/:id` | Get document | ✅ |
| DELETE | `/api/documents/:id` | Delete document | ✅ |
| GET | `/api/notifications` | List notifications | ✅ |
| PATCH | `/api/notifications/:id/read` | Mark as read | ✅ |
| PATCH | `/api/notifications/read-all` | Mark all read | ✅ |

---

## ⚡ Real-time Events (Socket.IO)

| Event | Direction | Description |
|-------|-----------|-------------|
| `upload-progress` | Server → Client | Upload stage updates |
| `bulk-upload-complete` | Server → Client | All files processed |
| `new-notification` | Server → Client | New notification pushed |

---

## 📜 License
MIT
