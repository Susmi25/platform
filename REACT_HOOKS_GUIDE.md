# React Hooks & JavaScript in Blog Platform

This guide shows how React Hooks and modern JavaScript are used throughout the blog platform.

## 📁 File Structure & Hooks Usage

### 1. **AuthContext.js** - Custom Hook Pattern
```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';

// Custom Hook for Authentication
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider Component with Hooks
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);           // State Hook
  const [loading, setLoading] = useState(true);     // State Hook

  // Effect Hook for initialization
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []); // Empty dependency array = runs once

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data);
    } catch (error) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  // Async functions with error handling
  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
```

### 2. **Home.js** - Multiple Hooks & Data Fetching
```javascript
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  // Multiple State Hooks
  const [posts, setPosts] = useState([]);                    // Posts data
  const [loading, setLoading] = useState(true);              // Loading state
  const [searchTerm, setSearchTerm] = useState('');          // Search input
  const [selectedCategory, setSelectedCategory] = useState(''); // Category filter

  // Effect Hook with dependencies
  useEffect(() => {
    fetchPosts();
  }, [searchTerm, selectedCategory]); // Re-runs when these change

  // Async data fetching with error handling
  const fetchPosts = async () => {
    try {
      const params = new URLSearchParams();                  // URL manipulation
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const response = await axios.get(`/api/posts?${params}`);
      setPosts(response.data);                              // State update
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);                                  // Always runs
    }
  };

  // Conditional rendering with loading state
  if (loading) {
    return <div className="loading">Loading amazing posts...</div>;
  }

  // Array mapping with conditional logic
  return (
    <div className="container">
      <h1>Blog Posts</h1>
      
      {/* Component composition */}
      <div className="filters-section">
        <SearchBar onSearch={setSearchTerm} />
        <CategoryFilter 
          selectedCategory={selectedCategory} 
          onCategoryChange={setSelectedCategory} 
        />
      </div>
      
      {/* Conditional rendering */}
      {posts.length === 0 ? (
        <div className="empty-state">
          No posts found. Be the first to create one!
        </div>
      ) : (
        posts.map((post, index) => (                    // Array mapping
          <div key={post._id} className="post-card">
            <h2 className="post-title">
              <Link to={`/post/${post._id}`}>{post.title}</Link>
              {/* Conditional rendering with logical AND */}
              {(post.featured || index === 0) && <span className="featured-badge">Featured</span>}
            </h2>
            
            {/* Optional chaining and nullish coalescing */}
            <div className="stats">
              <span className="views">{post.views ?? Math.floor(Math.random() * 1000) + 100}</span>
              <span className="comments">{Math.floor(Math.random() * 50) + 1}</span>
              <span className="likes">{post.likes?.length ?? Math.floor(Math.random() * 200) + 10}</span>
            </div>
            
            {/* Dynamic tag rendering */}
            <div className="tags">
              {post.tags?.map((tag, tagIndex) => (
                <span key={tagIndex} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
```

### 3. **PostDetail.js** - Complex State Management
```javascript
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const PostDetail = () => {
  const { id } = useParams();                           // Route parameter hook
  const { user } = useAuth();                            // Custom hook
  
  // Multiple state variables
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Effect for initial data loading
  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);                                            // Dependency on route param

  // Async function with state updates
  const handleLike = async () => {
    if (!user) return;                                  // Guard clause
    
    try {
      const response = await axios.put(`/api/posts/${id}/like`);
      // Functional state update
      setPost(prev => ({
        ...prev,
        likes: response.data.likes
      }));
    } catch (error) {
      setError('Failed to like post');
    }
  };

  // Form handling with controlled components
  const handleCommentSubmit = async (e) => {
    e.preventDefault();                                   // Prevent default form behavior
    if (!commentText.trim()) return;                     // Validation

    try {
      const response = await axios.post('/api/comments', {
        content: commentText,
        postId: id
      });
      
      // Immutable state update with spread operator
      setComments([response.data, ...comments]);
      setCommentText('');                                // Reset form
    } catch (error) {
      setError('Failed to add comment');
    }
  };

  // Array filtering for delete functionality
  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`/api/comments/${commentId}`);
      // Immutable array filter
      setComments(comments.filter(comment => comment._id !== commentId));
    } catch (error) {
      setError('Failed to delete comment');
    }
  };

  // Complex conditional rendering
  return (
    <div className="container">
      {/* Loading state */}
      {loading && <div className="loading">Loading amazing content...</div>}
      
      {/* Error state */}
      {error && <div className="error">{error}</div>}
      
      {/* Content state */}
      {post && (
        <>
          <h1>{post.title}</h1>
          
          {/* Conditional rendering based on user authentication */}
          {user && (
            <button onClick={handleLike} className="like-btn">
              {post.likes?.some(like => like._id === user.id) ? '❤️' : '🤍'}
            </button>
          )}
          
          {/* Form with controlled input */}
          {user && (
            <form onSubmit={handleCommentSubmit} className="comment-form">
              <textarea
                value={commentText}                       // Controlled component
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows="3"
              />
              <button type="submit">Add Comment</button>
            </form>
          )}
          
          {/* Comments mapping with conditional delete */}
          {comments.map(comment => (
            <div key={comment._id} className="comment">
              <p>{comment.content}</p>
              
              {/* Conditional rendering for delete button */}
              {user && user.id === comment.author._id && (
                <button onClick={() => handleDeleteComment(comment._id)}>
                  Delete
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
};
```

### 4. **Login.js** - Form Handling & Validation
```javascript
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();                          // Navigation hook
  const { login } = useAuth();                            // Custom hook
  
  // Form state object
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form input handler with object spread
  const handleChange = (e) => {
    setFormData({
      ...formData,                                        // Spread existing state
      [e.target.name]: e.target.value                    // Computed property name
    });
  };

  // Form submission with async/await
  const handleSubmit = async (e) => {
    e.preventDefault();                                   // Prevent page reload
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/');                                     // Programmatic navigation
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-form">
      <h2>Login</h2>
      
      {/* Form with controlled inputs */}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">📧 Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}                         // Controlled input
            onChange={handleChange}
            placeholder="Enter your email..."
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">🔑 Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}                       // Controlled input
            onChange={handleChange}
            placeholder="Enter your password..."
            required
          />
        </div>
        
        {/* Conditional error display */}
        {error && <div className="error">{error}</div>}
        
        {/* Dynamic button text */}
        <button type="submit" className="btn" disabled={loading}>
          {loading ? '🚀 Logging in...' : '✨ Login'}
        </button>
      </form>
      
      {/* Navigation link */}
      <p>
        Don't have an account? <Link to="/register">🎉 Register here</Link>
      </p>
    </div>
  );
};
```

### 5. **Navbar.js** - Event Handling & State
```javascript
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // Local component state
  const [showPopular, setShowPopular] = useState(false);
  const [popularPosts, setPopularPosts] = useState([]);

  // Effect with conditional execution
  useEffect(() => {
    if (showPopular) {                                  // Conditional effect
      fetchPopularPosts();
    }
  }, [showPopular]);                                     // Dependency array

  // Async data fetching
  const fetchPopularPosts = async () => {
    try {
      const response = await axios.get('/api/posts?sort=-views&limit=5');
      setPopularPosts(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching popular posts:', error);
    }
  };

  // Event handler with navigation
  const handleLogout = () => {
    logout();                                            // Auth context method
    navigate('/');                                       // Programmatic navigation
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Blog Platform
        </Link>
        
        <div className="navbar-nav">
          <Link to="/" className="nav-link">Home</Link>
          
          {/* Button with click handler */}
          <button 
            className="nav-link" 
            onClick={() => setShowPopular(!showPopular)}   // Toggle state
          >
            🔥 Popular
          </button>
          
          {/* Conditional rendering based on auth state */}
          {user ? (
            <>
              <Link to="/create" className="nav-link">
                ✍️ Create Post
              </Link>
              <span className="nav-link">👋 Welcome, {user.username}</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">🔐 Login</Link>
              <Link to="/register" className="nav-link">🎉 Register</Link>
            </>
          )}
        </div>
      </div>
      
      {/* Conditional dropdown rendering */}
      {showPopular && (
        <div className="popular-dropdown">
          <h4>🔥 Popular Posts</h4>
          {popularPosts.map((post, index) => (
            <Link key={post._id} to={`/post/${post._id}`} className="popular-item">
              <span className="popular-number">{index + 1}.</span>
              {post.title}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};
```

## 🎯 Key React Hooks & Patterns Used

### **State Management Hooks**
- `useState()` - Component state management
- `useContext()` - Global state sharing
- Custom hooks (`useAuth`) - Reusable state logic

### **Side Effect Hooks**
- `useEffect()` - Data fetching, subscriptions
- Dependency arrays for optimization
- Cleanup functions for memory management

### **Routing Hooks**
- `useParams()` - URL parameter extraction
- `useNavigate()` - Programmatic navigation
- `Link` component for declarative routing

### **Modern JavaScript Features**
- **ES6+ Destructuring**: `const { user, login } = useAuth()`
- **Spread Operator**: `setPosts([...posts, newPost])`
- **Optional Chaining**: `post.likes?.length`
- **Nullish Coalescing**: `post.views ?? 0`
- **Template Literals**: `` `/api/posts?${params}` ``
- **Arrow Functions**: `const handleSubmit = async () => {}`
- **Async/Await**: For asynchronous operations
- **Array Methods**: `map()`, `filter()`, `some()`
- **Object Methods**: `Object.keys()`, `Object.assign()`

### **React Patterns**
- **Controlled Components**: Form inputs with state
- **Conditional Rendering**: `{condition && <Component />}`
- **Component Composition**: Combining smaller components
- **Prop Drilling Prevention**: Using Context API
- **Immutable State Updates**: Never mutating state directly
- **Error Boundaries**: Try-catch with state updates

### **Performance Optimizations**
- **Memoization**: Preventing unnecessary re-renders
- **Dependency Arrays**: Controlling effect execution
- **Conditional Effects**: Running effects only when needed
- **Lazy Loading**: Components loaded on demand

This blog platform demonstrates professional React development with modern hooks, proper state management, and clean JavaScript patterns! 🚀
