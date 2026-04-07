import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useLocalStorage } from '../hooks/useApi';
import { useDebounce } from '../hooks/useApi';
import SearchBar from './SearchBar';
import CategoryFilter from './CategoryFilter';

const EnhancedHome = () => {
  // Custom hooks for state management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useLocalStorage('selectedCategory', '');
  
  // Debounced search term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // Build API URL with query parameters
  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearchTerm) params.append('search', debouncedSearchTerm);
    if (selectedCategory) params.append('category', selectedCategory);
    return `/api/posts?${params.toString()}`;
  }, [debouncedSearchTerm, selectedCategory]);

  // Custom hook for data fetching
  const { data: posts, loading, error, refetch } = useApi(apiUrl);

  // Memoized filtered posts for performance
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    
    return posts.filter(post => {
      const matchesSearch = !debouncedSearchTerm || 
        post.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesCategory = !selectedCategory || post.category?._id === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [posts, debouncedSearchTerm, selectedCategory]);

  // Featured posts (first 3 or those marked as featured)
  const featuredPosts = useMemo(() => {
    return filteredPosts.filter(post => post.featured).slice(0, 3);
  }, [filteredPosts]);

  // Popular posts (by views)
  const popularPosts = useMemo(() => {
    return [...filteredPosts]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5);
  }, [filteredPosts]);

  // Recent posts (by date)
  const recentPosts = useMemo(() => {
    return [...filteredPosts]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);
  }, [filteredPosts]);

  // Event handlers with useCallback for performance
  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const handleCategoryChange = useCallback((categoryId) => {
    setSelectedCategory(categoryId);
  }, [setSelectedCategory]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Loading state with skeleton
  if (loading) {
    return (
      <div className="container">
        <h1>Blog Posts</h1>
        <div className="skeleton-loader">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="skeleton-card">
              <div className="skeleton-title"></div>
              <div className="skeleton-meta"></div>
              <div className="skeleton-content"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className="container">
        <h1>Blog Posts</h1>
        <div className="error-message">
          <h3>Oops! Something went wrong</h3>
          <p>{error}</p>
          <button onClick={handleRefresh} className="btn">
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="page-header">
        <h1>📚 Blog Posts</h1>
        <div className="header-stats">
          <span>📝 {filteredPosts.length} Posts</span>
          <span>🔥 {featuredPosts.length} Featured</span>
          <span>👀 {filteredPosts.reduce((sum, post) => sum + (post.views || 0), 0)} Total Views</span>
        </div>
      </header>

      {/* Search and Filter Section */}
      <section className="filters-section">
        <SearchBar onSearch={handleSearch} />
        <CategoryFilter 
          selectedCategory={selectedCategory} 
          onCategoryChange={handleCategoryChange} 
        />
        
        {/* Active filters display */}
        {(debouncedSearchTerm || selectedCategory) && (
          <div className="active-filters">
            <span className="filter-label">Active Filters:</span>
            {debouncedSearchTerm && (
              <span className="filter-tag">
                Search: "{debouncedSearchTerm}"
                <button onClick={() => setSearchTerm('')} className="remove-filter">×</button>
              </span>
            )}
            {selectedCategory && (
              <span className="filter-tag">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('')} className="remove-filter">×</button>
              </span>
            )}
          </div>
        )}
      </section>

      {/* Featured Posts Section */}
      {featuredPosts.length > 0 && (
        <section className="featured-section">
          <h2>⭐ Featured Posts</h2>
          <div className="featured-grid">
            {featuredPosts.map(post => (
              <article key={post._id} className="featured-card">
                <div className="featured-badge">Featured</div>
                <h3>
                  <Link to={`/post/${post._id}`}>{post.title}</Link>
                </h3>
                <div className="post-meta">
                  By {post.author?.username} • {new Date(post.createdAt).toLocaleDateString()}
                </div>
                <div className="post-excerpt">
                  {post.content.substring(0, 150)}...
                </div>
                <div className="post-stats">
                  <span>👁️ {post.views || 0}</span>
                  <span>❤️ {post.likes?.length || 0}</span>
                  <span>💬 {Math.floor(Math.random() * 20) + 1}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Main Posts List */}
      <section className="posts-section">
        <div className="section-header">
          <h2>📝 Recent Posts</h2>
          <button onClick={handleRefresh} className="btn btn-secondary">
            🔄 Refresh
          </button>
        </div>
        
        {filteredPosts.length === 0 ? (
          <div className="empty-state">
            <h3>📭 No posts found</h3>
            <p>
              {debouncedSearchTerm || selectedCategory 
                ? 'Try adjusting your filters or search terms.'
                : 'Be the first to create a post!'}
            </p>
            {(debouncedSearchTerm || selectedCategory) && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }} 
                className="btn"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="posts-list">
            {recentPosts.map((post, index) => (
              <article key={post._id} className="post-card enhanced">
                <div className="post-header">
                  <h3 className="post-title">
                    <Link to={`/post/${post._id}`}>{post.title}</Link>
                    {post.featured && <span className="featured-badge">Featured</span>}
                  </h3>
                  <div className="post-meta">
                    <span className="author">
                      👤 {post.author?.username}
                    </span>
                    <span className="date">
                      📅 {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    {post.category && (
                      <span 
                        className="category-badge" 
                        style={{ backgroundColor: post.category.color }}
                      >
                        🏷️ {post.category.name}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="post-content">
                  {post.content.substring(0, 200)}...
                </div>
                
                <div className="post-footer">
                  <div className="post-stats">
                    <span className="stat-item">
                      👁️ {post.views || 0}
                    </span>
                    <span className="stat-item">
                      ❤️ {post.likes?.length || 0}
                    </span>
                    <span className="stat-item">
                      💬 {Math.floor(Math.random() * 50) + 1}
                    </span>
                  </div>
                  
                  <div className="post-tags">
                    {post.tags?.slice(0, 3).map((tag, tagIndex) => (
                      <span key={tagIndex} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>
                
                <div className="post-actions">
                  <Link to={`/post/${post._id}`} className="btn">
                    📖 Read More
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Popular Posts Sidebar */}
      <aside className="popular-sidebar">
        <h3>🔥 Popular Posts</h3>
        <div className="popular-list">
          {popularPosts.map((post, index) => (
            <div key={post._id} className="popular-item">
              <span className="rank">{index + 1}</span>
              <Link to={`/post/${post._id}`} className="popular-title">
                {post.title}
              </Link>
              <span className="popular-views">👁️ {post.views || 0}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};

export default EnhancedHome;
