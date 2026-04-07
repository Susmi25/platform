# Blog Platform with Comments

A full-stack blog platform built with Node.js, Express, MongoDB, and React that allows users to create, edit, delete blog posts and comment on them.

## Features

- **User Authentication**: Registration, login, and JWT-based authentication
- **Blog Posts**: Create, read, update, and delete blog posts
- **Comments**: Add and delete comments on blog posts
- **Responsive Design**: Mobile-friendly interface
- **RESTful APIs**: Backend APIs for all operations

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

### Frontend
- React 18
- React Router for navigation
- Axios for API calls
- Context API for state management
- CSS for styling

## Project Structure

```
blog-platform/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   └── comments.js
│   ├── middleware/
│   │   └── auth.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── PostDetail.js
    │   │   ├── CreatePost.js
    │   │   └── EditPost.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    ├── public/
    │   └── index.html
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   # In backend folder
   cp .env.example .env
   # Edit .env with your configuration
   ```

### 🚀 Running the Application

#### **Option 1: With MongoDB**
```bash
# Terminal 1 - Start backend
cd backend
npm run dev

# Terminal 2 - Start frontend
cd frontend
npm start
```

#### **Option 2: In-Memory (Testing)**
```bash
# Terminal 1 - Start backend with in-memory database
cd backend
npm run memory

# Terminal 2 - Start frontend
cd frontend
npm start
```

### 🌐 Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Technologies Page**: http://localhost:3000/technologies

### 🔑 Default Login Credentials
- **Email**: john@example.com
- **Password**: password123

## 📁 Project Structure

```
blog-platform/
├── backend/                    # Node.js + Express server
│   ├── models/               # Database models (User, Post, Comment, Category)
│   ├── routes/               # API routes (auth, posts, comments, categories)
│   ├── middleware/           # Authentication middleware
│   ├── server.js            # Main server file
│   ├── server-memory.js      # In-memory server for testing
│   └── package.json        # Backend dependencies
├── frontend/                  # React application
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/          # Page components (Home, Login, Technologies, etc.)
│   │   ├── context/        # React Context for authentication
│   │   ├── hooks/          # Custom React hooks
│   │   ├── styles/         # CSS files
│   │   ├── App.js          # Main App component
│   │   └── index.js        # Entry point
│   ├── public/             # Static files
│   └── package.json       # Frontend dependencies
├── README.md               # This file
└── .gitignore            # Git ignore file
```

## 🎯 API Endpoints

### 🔐 **Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### 📝 **Posts**
- `GET /api/posts` - Get all posts (with search/filter support)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post (auth required)
- `PUT /api/posts/:id` - Update post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)
- `PUT /api/posts/:id/like` - Like/unlike post (auth required)

### 💬 **Comments**
- `GET /api/comments/post/:postId` - Get comments for post
- `POST /api/comments` - Add comment (auth required)
- `DELETE /api/comments/:id` - Delete comment (auth required)

### 🏷️ **Categories**
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (auth required)

## 🎨 Features Showcase
2. View blog posts on the home page
3. Click on a post to view details and comments
4. Create new posts using the "Create Post" button
5. Edit or delete your own posts
6. Add comments to posts (login required)
7. Delete your own comments

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Protected routes for sensitive operations
- CORS configuration
- Input validation and sanitization

## Future Enhancements

- User profiles
- Post categories and tags
- Search functionality
- Pagination for posts and comments
- Image upload for posts
- Email notifications
- Admin dashboard
- Social media sharing
- Rich text editor for posts
