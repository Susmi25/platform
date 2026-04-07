import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showPopular, setShowPopular] = useState(false);
  const [popularPosts, setPopularPosts] = useState([]);

  useEffect(() => {
    if (showPopular) {
      fetchPopularPosts();
    }
  }, [showPopular]);

  const fetchPopularPosts = async () => {
    try {
      const response = await axios.get('/api/posts?sort=-views&limit=5');
      setPopularPosts(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching popular posts:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Blog Platform
        </Link>
        <div className="navbar-nav">
          <Link to="/" className="nav-link">
            Home
          </Link>
          <Link to="/technologies" className="nav-link">
            🛠️ Technologies
          </Link>
          <button 
            className="nav-link" 
            onClick={() => setShowPopular(!showPopular)}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            🔥 Popular
          </button>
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
              <Link to="/login" className="nav-link">
                🔐 Login
              </Link>
              <Link to="/register" className="nav-link">
                🎉 Register
              </Link>
            </>
          )}
        </div>
      </div>
      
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

export default Navbar;
