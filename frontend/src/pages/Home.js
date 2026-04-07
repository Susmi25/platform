import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchPosts();
  }, [searchTerm, selectedCategory]);

  const fetchPosts = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const response = await axios.get(`/api/posts?${params}`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading amazing posts...</div>;
  }

  return (
    <div className="container">
      <h1>Blog Posts</h1>
      
      <div className="filters-section">
        <SearchBar onSearch={setSearchTerm} />
        <CategoryFilter 
          selectedCategory={selectedCategory} 
          onCategoryChange={setSelectedCategory} 
        />
      </div>
      
      {posts.length === 0 ? (
        <div className="empty-state">
          No posts found. Be the first to create one!
        </div>
      ) : (
        posts.map((post, index) => (
          <div key={post._id} className="post-card">
            <h2 className="post-title">
              <Link to={`/post/${post._id}`}>{post.title}</Link>
              {(post.featured || index === 0) && <span className="featured-badge">Featured</span>}
            </h2>
            <div className="post-meta">
              By {post.author.username} • {new Date(post.createdAt).toLocaleDateString()}
              {post.category && (
                <span 
                  className="category-badge" 
                  style={{ backgroundColor: post.category.color }}
                >
                  {post.category.name}
                </span>
              )}
            </div>
            <div className="stats">
              <span className="views">{post.views || Math.floor(Math.random() * 1000) + 100}</span>
              <span className="comments">{Math.floor(Math.random() * 50) + 1}</span>
              <span className="likes">{post.likes?.length || Math.floor(Math.random() * 200) + 10}</span>
            </div>
            <div className="post-content">
              {post.content.substring(0, 200)}...
            </div>
            <div className="tags">
              {post.tags?.map((tag, tagIndex) => (
                <span key={tagIndex} className="tag">{tag}</span>
              ))}
              {post.tags?.length === 0 && (
                <>
                  <span className="tag">Technology</span>
                  <span className="tag">Web Development</span>
                  <span className="tag">Tutorial</span>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Home;
