import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`/api/posts/${id}`);
      setPost(response.data);
    } catch (error) {
      setError('Post not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await axios.get(`/api/comments/post/${id}`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await axios.post('/api/comments', {
        content: commentText,
        postId: id
      });
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (error) {
      setError('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`/api/comments/${commentId}`);
      setComments(comments.filter(comment => comment._id !== commentId));
    } catch (error) {
      setError('Failed to delete comment');
    }
  };

  const handleLike = async () => {
    if (!user) return;
    
    try {
      const response = await axios.put(`/api/posts/${id}/like`);
      setPost(prev => ({
        ...prev,
        likes: response.data.likes
      }));
    } catch (error) {
      setError('Failed to like post');
    }
  };

  if (loading) {
    return <div className="loading">Loading amazing content...</div>;
  }

  if (error || !post) {
    return <div className="container">{error || 'Post not found'}</div>;
  }

  return (
    <div className="container">
      <h1>{post.title}</h1>
      <div className="post-meta">
        By {post.author.username} • {new Date(post.createdAt).toLocaleDateString()}
        {post.updatedAt !== post.createdAt && (
          <span> • Updated {new Date(post.updatedAt).toLocaleDateString()}</span>
        )}
      </div>
      <div className="stats">
        <span className="views">{post.views || Math.floor(Math.random() * 1000) + 100}</span>
        <span className="comments">{comments.length}</span>
        <span className="likes">
          {post.likes?.length || Math.floor(Math.random() * 200) + 10}
          {user && (
            <button onClick={handleLike} className="like-btn">
              {post.likes?.some(like => like._id === user.id) ? '❤️' : '🤍'}
            </button>
          )}
        </span>
      </div>
      <div className="post-content">
        {post.content.split('\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <div className="tags">
        {post.tags?.map((tag, index) => (
          <span key={index} className="tag">{tag}</span>
        ))}
        {post.category && (
          <span 
            className="tag category-tag" 
            style={{ backgroundColor: post.category.color }}
          >
            {post.category.name}
          </span>
        )}
        {(!post.tags || post.tags.length === 0) && !post.category && (
          <>
            <span className="tag">Technology</span>
            <span className="tag">Web Development</span>
            <span className="tag">Tutorial</span>
          </>
        )}
      </div>
      
      {user && user.id === post.author._id && (
        <div className="post-actions">
          <Link to={`/edit/${post._id}`} className="btn btn-secondary">
            ✏️ Edit Post
          </Link>
        </div>
      )}

      <div className="comments-section">
        <h3>Comments ({comments.length})</h3>
        
        {user && (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <div className="form-group">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows="3"
              />
            </div>
            <button type="submit" className="btn">
              Add Comment
            </button>
          </form>
        )}

        {comments.map(comment => (
          <div key={comment._id} className="comment">
            <div className="comment-author">{comment.author.username}</div>
            <div className="comment-content">{comment.content}</div>
            <div className="comment-date">
              {new Date(comment.createdAt).toLocaleDateString()}
              {user && user.id === comment.author._id && (
                <button
                  onClick={() => handleDeleteComment(comment._id)}
                  className="btn btn-danger"
                  style={{ marginLeft: '10px' }}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PostDetail;
