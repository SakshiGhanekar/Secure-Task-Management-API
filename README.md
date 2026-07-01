# TaskVault - Secure Task Management API

TaskVault is a secure, scalable, and fully functional Task Management REST API developed for the Backend Developer Internship assignment. It features JWT Authentication, Role-Based Access Control (Admin/User), and full CRUD operations for Tasks. It includes a complete React frontend dashboard to interact with all endpoints.

## 🚀 Tech Stack

### Backend
- **Node.js & Express.js**
- **MongoDB (Mongoose)** for Database
- **JWT & bcryptjs** for Authentication
- **express-validator** for Input Validation
- **Helmet, CORS, Morgan** for Security & Logging
- **Swagger & YAML** for API Documentation

### Frontend
- **React.js (Vite)**
- **Tailwind CSS**
- **Axios** for API requests
- **React Router DOM**
- **React Hot Toast & Icons**

## 📋 Features Delivered
- **User Authentication:** Registration, Login, and Password Update with bcrypt hashing.
- **Role-Based Authorization:** Secure routes for standard `User` and exclusive routes for `Admin`.
- **Task Management:** Create, Read, Update, and Delete tasks. Users can only access their own tasks.
- **Admin Dashboard:** Admins can view all users, view all tasks globally, delete users, and delete any task.
- **Pagination, Filtering, & Sorting:** Tasks API supports `?page=X&limit=Y`, filtering by `status` and `priority`, searching by text, and sorting by `dueDate`.
- **API Versioning & Standardization:** All routes use `/api/v1` and strictly return standard JSON responses `{ success, message, data, errors }`.
- **Global Error Handling:** Custom error middleware that catches all exceptions and validates inputs globally.

## 🛠 Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd "Secure Task Management API"
```

### 2. Environment Variables (.env)
Create a `.env` file inside the `backend` folder:
```env
PORT=5000
MONGO_URI=mongodb+srv://<your_username>:<your_password>@cluster0...
JWT_SECRET=supersecretjwtkey_pleasechangeinproduction
JWT_EXPIRE=30d
NODE_ENV=development
```

### 3. Install Dependencies
This project uses a root `package.json` to concurrently run the frontend and backend.
```bash
# In the root directory, install all dependencies:
npm install
npm run install:all
```

### 4. Run the Application
```bash
# This will start the Express Backend (Port 5000) and React Frontend (Port 5173) concurrently
npm run dev
```

## 📖 API Documentation (Swagger)
Once the server is running, you can view the complete interactive OpenAPI Swagger documentation by visiting:
**http://localhost:5000/api-docs**

### API List
**Auth Routes**
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user profile
- `PUT /api/v1/auth/password` - Update user password

**Task Routes**
- `GET /api/v1/tasks` - Get all tasks (supports pagination & filtering)
- `GET /api/v1/tasks/:id` - Get single task
- `POST /api/v1/tasks` - Create a new task
- `PUT /api/v1/tasks/:id` - Update a task
- `DELETE /api/v1/tasks/:id` - Delete a task

**Admin Routes**
- `GET /api/v1/admin/users` - View all users
- `DELETE /api/v1/admin/users/:id` - Delete a user
- `GET /api/v1/admin/tasks` - View all tasks
- `DELETE /api/v1/admin/tasks/:id` - Delete any task

## 🖼️ Screenshots
*(Add your project screenshots here before final submission)*
- `Dashboard View`: Overview of tasks and statistics
- `AI Assistant`: Chat interface with Gemini
- `Settings`: Theme and configuration options

## 🚀 Deployment
**Backend (Render / Railway):**
1. Add your `.env` variables to the hosting provider.
2. Set build command to `npm install` and start command to `node backend/server.js`.

**Frontend (Vercel / Netlify):**
1. Set the build command to `npm run build` in the `frontend` directory.
2. Set `VITE_API_URL` to your deployed backend URL.

## ⚡ Postman Collection
A fully configured Postman Collection (`TaskVault.postman_collection.json`) is included in the root directory. You can import this directly into Postman to test all endpoints.

## 📂 Project Structure
```text
TaskVault/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route logic (auth, tasks, admin)
│   ├── docs/            # Swagger YAML specs
│   ├── middleware/      # Auth & Error middlewares
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── utils/           # Helper functions (Response formatter)
│   ├── validators/      # Express-validators rules
│   └── app.js & server.js
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios configuration & interceptors
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # React Context for global state (Auth, Tasks)
│   │   ├── pages/       # Dashboard, AdminDashboard, Auth Pages
│   │   └── App.jsx
└── TaskVault.postman_collection.json
```
