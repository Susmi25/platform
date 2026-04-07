import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const PopularPosts = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPopularPosts();
  }, []);

  const fetchPopularPosts = async () => {
    try {
      const response = await axios.get('/api/posts?sort=-views&limit=5');
      setPosts(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching popular posts:', error);
    }
  };

  return (
    <div className="popular-posts">
      <h3>🔥 Popular Posts</h3>
      {posts.map((post, index) => (
        <div key={post._id} className="popular-post-item">
          <span className="post-number">{index + 1}</span>
          <Link to={`/post/${post._id}`} className="popular-post-link">
            {post.title}
          </Link>
          <span className="post-views">👁️ {post.views || 0}</span>
        </div>
      ))}
    </div>
  );
};

export default PopularPosts;
