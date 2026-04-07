# React Click Handlers - Blog Platform

This guide shows exactly what React code executes when you click different elements in the blog platform.

## 🏠 Home Page Click Handlers

### 1. **Clicking "🔥 Popular" in Navbar**
**File:** `src/components/Navbar.js`

```javascript
// Click handler in Navbar component
<button 
  className="nav-link" 
  onClick={() => setShowPopular(!showPopular)}  // Toggle popular posts dropdown
>
  🔥 Popular
</button>

// State that changes
const [showPopular, setShowPopular] = useState(false);

// Effect that runs when state changes
useEffect(() => {
  if (showPopular) {
    fetchPopularPosts();  // Fetch popular posts when dropdown opens
  }
}, [showPopular]);

// API call function
const fetchPopularPosts = async () => {
  try {
    const response = await axios.get('/api/posts?sort=-views&limit=5');
    setPopularPosts(response.data.slice(0, 5));
  } catch (error) {
    console.error('Error fetching popular posts:', error);
  }
};
```

### 2. **Clicking a Post Title**
**File:** `src/pages/Home.js`

```javascript
// Post title link
<Link to={`/post/${post._id}`}>{post.title}</Link>

// This triggers React Router navigation
// Route defined in App.js:
<Route path="/post/:id" element={<PostDetail />} />

// PostDetail component receives the ID
const { id } = useParams();  // Gets post ID from URL

// Effect runs when component loads
useEffect(() => {
  fetchPost();
  fetchComments();
}, [id]);

// API calls that execute
const fetchPost = async () => {
  try {
    const response = await axios.get(`/api/posts/${id}`);
    setPost(response.data);
  } catch (error) {
    setError('Post not found');
  }
};
```

### 3. **Clicking Search Button**
**File:** `src/components/SearchBar.js`

```javascript
// Search form submission
<form onSubmit={handleSubmit}>
  <input
    type="text"
    placeholder="🔍 Search posts..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
</form>

// Submit handler
const handleSubmit = (e) => {
  e.preventDefault();  // Prevent page reload
  if (searchTerm.trim()) {
    onSearch(searchTerm);  // Call parent function
  }
};

// Parent component (Home.js) receives the search term
const handleSearch = (term) => {
  setSearchTerm(term);
};

// Effect triggers when search term changes
useEffect(() => {
  fetchPosts();
}, [searchTerm, selectedCategory]);

// API call with search parameter
const fetchPosts = async () => {
  try {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    
    const response = await axios.get(`/api/posts?${params}`);
    setPosts(response.data);
  } catch (error) {
    console.error('Error fetching posts:', error);
  }
};
```

### 4. **Clicking Category Filter**
**File:** `src/components/CategoryFilter.js`

```javascript
// Category button click
<button
  className={`category-btn ${selectedCategory === category._id ? 'active' : ''}`}
  onClick={() => onCategoryChange(category._id)}  // Pass category ID to parent
  style={{ 
    backgroundColor: selectedCategory === category._id ? category.color : 'transparent',
    borderColor: category.color 
  }}
>
  {category.name}
</button>

// Parent component (Home.js) handles the change
const handleCategoryChange = (categoryId) => {
  setSelectedCategory(categoryId);
};

// Triggers refetch with new category filter
useEffect(() => {
  fetchPosts();
}, [searchTerm, selectedCategory]);
```

## 🔐 Login Page Click Handlers

### 5. **Clicking Login Button**
**File:** `src/pages/Login.js`

```javascript
// Login form
<form onSubmit={handleSubmit}>
  <input
    type="email"
    name="email"
    value={formData.email}
    onChange={handleChange}
    required
  />
  <input
    type="password"
    name="password"
    value={formData.password}
    onChange={handleChange}
    required
  />
  <button type="submit" className="btn" disabled={loading}>
    {loading ? '🚀 Logging in...' : '✨ Login'}
  </button>
</form>

// Form submission handler
const handleSubmit = async (e) => {
  e.preventDefault();  // Prevent form default behavior
  setLoading(true);
  setError('');

  const result = await login(formData.email, formData.password);
  
  if (result.success) {
    navigate('/');  // Redirect to home page
  } else {
    setError(result.error);
  }
  
  setLoading(false);
};

// Input change handler
const handleChange = (e) => {
  setFormData({
    ...formData,                    // Spread existing form data
    [e.target.name]: e.target.value  // Dynamic property name
  });
};

// Auth context login function
const login = async (email, password) => {
  try {
    const response = await axios.post('/api/auth/login', { email, password });
    const { token, user } = response.data;
    
    localStorage.setItem('token', token);  // Store token
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);  // Update global state
    
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || 'Login failed' 
    };
  }
};
```

## 📝 Post Detail Page Click Handlers

### 6. **Clicking Like Button**
**File:** `src/pages/PostDetail.js`

```javascript
// Like button
{user && (
  <button onClick={handleLike} className="like-btn">
    {post.likes?.some(like => like._id === user.id) ? '❤️' : '🤍'}
  </button>
)}

// Like handler function
const handleLike = async () => {
  if (!user) return;  // Guard clause - must be logged in
  
  try {
    const response = await axios.put(`/api/posts/${id}/like`);
    setPost(prev => ({
      ...prev,
      likes: response.data.likes  // Update likes array
    }));
  } catch (error) {
    setError('Failed to like post');
  }
};

// Backend API endpoint that gets called
// PUT /api/posts/:id/like
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const isLiked = post.likes.includes(req.user.id);
    
    if (isLiked) {
      post.likes = post.likes.filter(like => like.toString() !== req.user.id);
    } else {
      post.likes.push(req.user.id);
    }
    
    await post.save();
    res.json({ liked: !isLiked, likes: post.likes });
  } catch (error) {
    res.status(500).send('Server error');
  }
});
```

### 7. **Clicking "Add Comment"**
**File:** `src/pages/PostDetail.js`

```javascript
// Comment form
<form onSubmit={handleCommentSubmit} className="comment-form">
  <textarea
    value={commentText}
    onChange={(e) => setCommentText(e.target.value)}
    placeholder="Write a comment..."
    rows="3"
  />
  <button type="submit">Add Comment</button>
</form>

// Comment submission handler
const handleCommentSubmit = async (e) => {
  e.preventDefault();
  if (!commentText.trim()) return;  // Validation

  try {
    const response = await axios.post('/api/comments', {
      content: commentText,
      postId: id
    });
    
    // Update comments state immutably
    setComments([response.data, ...comments]);
    setCommentText('');  // Clear form
  } catch (error) {
    setError('Failed to add comment');
  }
};

// Backend API endpoint
// POST /api/comments
router.post('/', auth, async (req, res) => {
  try {
    const { content, postId } = req.body;
    
    const newComment = new Comment({
      content,
      author: req.user.id,
      post: postId
    });

    const comment = await newComment.save();
    await comment.populate('author', 'username email');
    
    res.json(comment);
  } catch (error) {
    res.status(500).send('Server error');
  }
});
```

### 8. **Clicking Delete Comment**
**File:** `src/pages/PostDetail.js`

```javascript
// Delete button in comment
{user && user.id === comment.author._id && (
  <button onClick={() => handleDeleteComment(comment._id)}>
    Delete
  </button>
)}

// Delete handler
const handleDeleteComment = async (commentId) => {
  try {
    await axios.delete(`/api/comments/${commentId}`);
    
    // Filter out deleted comment from state
    setComments(comments.filter(comment => comment._id !== commentId));
  } catch (error) {
    setError('Failed to delete comment');
  }
};

// Backend API endpoint
// DELETE /api/comments/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    // Check if user is the author
    if (comment.author.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await comment.deleteOne();
    res.json({ message: 'Comment removed' });
  } catch (error) {
    res.status(500).send('Server error');
  }
});
```

## ✍️ Create Post Page Click Handlers

### 9. **Clicking "Create Post"**
**File:** `src/pages/CreatePost.js`

```javascript
// Create post form
<form onSubmit={handleSubmit}>
  <input
    type="text"
    name="title"
    value={formData.title}
    onChange={handleChange}
    placeholder="Enter an amazing title..."
    required
  />
  <textarea
    name="content"
    value={formData.content}
    onChange={handleChange}
    placeholder="Share your thoughts with the world..."
    required
    rows="10"
  />
  <button type="submit" className="btn" disabled={loading}>
    {loading ? '🚀 Creating...' : '✨ Create Post'}
  </button>
</form>

// Form submission handler
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const response = await axios.post('/api/posts', formData);
    navigate(`/post/${response.data._id}`);  // Redirect to new post
  } catch (error) {
    setError(error.response?.data?.message || 'Failed to create post');
  } finally {
    setLoading(false);
  }
};

// Backend API endpoint
// POST /api/posts
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, category, tags, featured } = req.body;

    const newPost = new Post({
      title,
      content,
      author: req.user.id,
      category: category || null,
      tags: tags || [],
      featured: featured || false
    });

    const post = await newPost.save();
    await post.populate('author', 'username email');
    
    res.json(post);
  } catch (error) {
    res.status(500).send('Server error');
  }
});
```

## 🚪 Logout Click Handler

### 10. **Clicking Logout**
**File:** `src/components/Navbar.js`

```javascript
// Logout button
<button onClick={handleLogout} className="btn btn-secondary">
  🚪 Logout
</button>

// Logout handler
const handleLogout = () => {
  logout();                    // Call auth context logout
  navigate('/');               // Redirect to home
};

// Auth context logout function
const logout = () => {
  localStorage.removeItem('token');  // Remove token
  delete axios.defaults.headers.common['Authorization'];  // Remove auth header
  setUser(null);                   // Clear user state
};
```

## 🔄 Navigation Click Handlers

### 11. **Clicking Navigation Links**
**File:** `src/components/Navbar.js`

```javascript
// Navigation links
<Link to="/" className="nav-link">Home</Link>
<Link to="/create" className="nav-link">✍️ Create Post</Link>
<Link to="/login" className="nav-link">🔐 Login</Link>
<Link to="/register" className="nav-link">🎉 Register</Link>

// React Router handles these clicks
// Route definitions in App.js:
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/create" element={<CreatePost />} />
  <Route path="/post/:id" element={<PostDetail />} />
  <Route path="/edit/:id" element={<EditPost />} />
</Routes>

// Protected routes with authentication
<Route path="/create" element={user ? <CreatePost /> : <Navigate to="/login" />} />
<Route path="/edit/:id" element={user ? <EditPost /> : <Navigate to="/login" />} />
```

## 🎯 Summary of Click Flow

1. **User Clicks** → Event fires
2. **Event Handler** → React function executes
3. **State Update** → useState/setState called
4. **Re-render** → Component updates with new state
5. **API Call** → Axios request to backend
6. **Response** → Data updates state
7. **Navigation** → React Router changes URL
8. **Backend** → MongoDB operations execute

## 🚀 Performance Optimizations

### **Debounced Search**
```javascript
// Prevents excessive API calls during typing
const debouncedSearchTerm = useDebounce(searchTerm, 300);

useEffect(() => {
  fetchPosts();  // Only runs 300ms after user stops typing
}, [debouncedSearchTerm]);
```

### **Memoized Functions**
```javascript
// Prevents function recreation on every render
const handleSearch = useCallback((term) => {
  setSearchTerm(term);
}, []);

const filteredPosts = useMemo(() => {
  return posts.filter(/* filtering logic */);
}, [posts, searchTerm]);
```

### **Immutable Updates**
```javascript
// Never mutate state directly
setComments([newComment, ...comments]);  // Create new array
setPost(prev => ({ ...prev, likes: newLikes }));  // Create new object
```

This shows the complete flow from click to backend response for every interaction in your blog platform! 🎉
