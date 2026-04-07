const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database (for testing only)
let users = [];
let posts = [];
let comments = [];
let categories = [];
let userIdCounter = 1;
let postIdCounter = 1;
let commentIdCounter = 1;

// Initialize with sample data
const initializeData = () => {
  // Create sample categories
  categories = [
    { _id: 'cat1', name: 'Technology', color: '#667eea', description: 'Tech posts' },
    { _id: 'cat2', name: 'Web Development', color: '#f093fb', description: 'Web dev posts' },
    { _id: 'cat3', name: 'Tutorial', color: '#4facfe', description: 'Tutorial posts' },
    { _id: 'cat4', name: 'Design', color: '#fa709a', description: 'Design posts' },
    { _id: 'cat5', name: 'Mobile', color: '#30cfd0', description: 'Mobile development' }
  ];

  // Create sample users
  users = [
    {
      id: 'user1',
      username: 'john_doe',
      email: 'john@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password123
      createdAt: new Date('2024-01-15')
    },
    {
      id: 'user2',
      username: 'jane_smith',
      email: 'jane@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      createdAt: new Date('2024-01-20')
    },
    {
      id: 'user3',
      username: 'tech_guru',
      email: 'tech@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      createdAt: new Date('2024-02-01')
    }
  ];

  // Create sample posts
  posts = [
    {
      _id: 'post1',
      title: 'Getting Started with React Hooks',
      content: 'React Hooks have revolutionized the way we write React components. In this comprehensive guide, we\'ll explore everything from useState and useEffect to custom hooks. Learn how to modernize your React applications and write cleaner, more maintainable code.\n\nHooks allow you to use state and other React features without writing a class. This means you can write functional components that have access to state, lifecycle methods, and other React features that were previously only available in class components.\n\nThe most commonly used hooks are useState for managing component state and useEffect for handling side effects. But there\'s much more to explore!',
      author: users[0],
      category: categories[1],
      tags: ['React', 'JavaScript', 'Frontend', 'Hooks'],
      featured: true,
      likes: [users[1], users[2]],
      views: 1250,
      createdAt: new Date('2024-03-15'),
      updatedAt: new Date('2024-03-15')
    },
    {
      _id: 'post2',
      title: 'Building Responsive Web Design with CSS Grid',
      content: 'CSS Grid has transformed the way we approach web layout design. This powerful two-dimensional system makes it easier than ever to create complex, responsive layouts that work across all devices.\n\nIn this tutorial, we\'ll cover the fundamentals of CSS Grid, including grid containers, grid items, grid lines, and grid areas. You\'ll learn how to create responsive layouts without relying on floats or positioning hacks.\n\nWe\'ll also explore advanced techniques like nested grids, grid auto-placement, and how to combine Grid with Flexbox for ultimate layout control.',
      author: users[1],
      category: categories[3],
      tags: ['CSS', 'Grid', 'Responsive', 'Design'],
      featured: false,
      likes: [users[0]],
      views: 890,
      createdAt: new Date('2024-03-18'),
      updatedAt: new Date('2024-03-18')
    },
    {
      _id: 'post3',
      title: 'Node.js Best Practices for Production',
      content: 'Deploying Node.js applications to production requires careful consideration of performance, security, and scalability. This article covers essential best practices every Node.js developer should know.\n\nWe\'ll discuss error handling, memory management, security middleware, clustering, and monitoring. Learn how to structure your Node.js applications for maximum performance and reliability.\n\nTopics include using PM2 for process management, implementing proper logging, setting up HTTPS, and optimizing your database queries for production workloads.',
      author: users[2],
      category: categories[0],
      tags: ['Node.js', 'Backend', 'Production', 'Best Practices'],
      featured: true,
      likes: [users[0], users[1]],
      views: 2100,
      createdAt: new Date('2024-03-20'),
      updatedAt: new Date('2024-03-20')
    },
    {
      _id: 'post4',
      title: 'Introduction to Machine Learning with Python',
      content: 'Machine Learning is transforming industries across the globe. This beginner-friendly introduction will help you understand the core concepts and get started with ML using Python.\n\nWe\'ll cover supervised vs unsupervised learning, common algorithms like linear regression and decision trees, and popular Python libraries like scikit-learn and TensorFlow.\n\nBy the end of this guide, you\'ll have a solid foundation in machine learning concepts and be ready to tackle your first ML project.',
      author: users[0],
      category: categories[0],
      tags: ['Python', 'Machine Learning', 'AI', 'Data Science'],
      featured: false,
      likes: [users[2]],
      views: 1560,
      createdAt: new Date('2024-03-22'),
      updatedAt: new Date('2024-03-22')
    },
    {
      _id: 'post5',
      title: 'Mobile App Development with React Native',
      content: 'React Native allows you to build mobile apps for iOS and Android using a single codebase. Learn how to create cross-platform mobile applications with the React skills you already have.\n\nThis comprehensive guide covers setting up your development environment, understanding React Native components, navigation, state management, and deploying to app stores.\n\nWe\'ll also explore advanced topics like performance optimization, native modules, and best practices for mobile development.',
      author: users[1],
      category: categories[4],
      tags: ['React Native', 'Mobile', 'iOS', 'Android'],
      featured: true,
      likes: [users[0], users[2]],
      views: 3200,
      createdAt: new Date('2024-03-25'),
      updatedAt: new Date('2024-03-25')
    },
    {
      _id: 'post6',
      title: 'TypeScript: A Complete Guide for JavaScript Developers',
      content: 'TypeScript adds static typing to JavaScript, helping you catch errors early and write more maintainable code. This guide covers everything you need to know to get started with TypeScript.\n\nLearn about types, interfaces, generics, decorators, and how to integrate TypeScript with popular frameworks like React and Node.js.\n\nWe\'ll also explore advanced TypeScript features, configuration options, and best practices for large-scale applications.',
      author: users[2],
      category: categories[1],
      tags: ['TypeScript', 'JavaScript', 'Type Safety', 'Frontend'],
      featured: false,
      likes: [users[1]],
      views: 1890,
      createdAt: new Date('2024-03-28'),
      updatedAt: new Date('2024-03-28')
    }
  ];

  // Create sample comments
  comments = [
    {
      _id: 'comment1',
      content: 'Great article! React Hooks have definitely made my code much cleaner and easier to understand.',
      author: users[1],
      post: 'post1',
      createdAt: new Date('2024-03-16')
    },
    {
      _id: 'comment2',
      content: 'CSS Grid is amazing! I\'ve been using it for all my recent projects and it\'s so much better than floats.',
      author: users[0],
      post: 'post2',
      createdAt: new Date('2024-03-19')
    },
    {
      _id: 'comment3',
      content: 'These Node.js best practices are spot on. I especially appreciate the section on error handling.',
      author: users[1],
      post: 'post3',
      createdAt: new Date('2024-03-21')
    },
    {
      _id: 'comment4',
      content: 'Machine Learning seems complex, but this explanation makes it much more approachable. Thanks!',
      author: users[2],
      post: 'post4',
      createdAt: new Date('2024-03-23')
    },
    {
      _id: 'comment5',
      content: 'React Native has been a game-changer for our team. Being able to use one codebase for both platforms saves so much time.',
      author: users[0],
      post: 'post5',
      createdAt: new Date('2024-03-26')
    }
  ];
  
  console.log('✅ In-memory database initialized with sample data');
  console.log(`📝 ${posts.length} posts, ${users.length} users, ${comments.length} comments, ${categories.length} categories`);
};

initializeData();

// Helper functions
const generateId = (prefix, counter) => `${prefix}${counter++}`;
const findUserByEmail = (email) => users.find(u => u.email === email);
const findUserById = (id) => users.find(u => u.id === id);

// Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    if (findUserByEmail(email)) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = {
      id: generateId('user', userIdCounter),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.push(newUser);

    // Create JWT token
    const payload = { userId: newUser.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = { userId: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Get current user middleware
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = findUserById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  res.json(req.user);
});

// Posts routes
app.get('/api/posts', async (req, res) => {
  const { category, tag, search } = req.query;
  let filteredPosts = [...posts];
  
  if (category) {
    filteredPosts = filteredPosts.filter(post => post.category === category);
  }
  
  if (tag) {
    filteredPosts = filteredPosts.filter(post => post.tags?.includes(tag));
  }
  
  if (search) {
    filteredPosts = filteredPosts.filter(post => 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  res.json(filteredPosts);
});

app.post('/api/posts', authMiddleware, async (req, res) => {
  const { title, content, category, tags, featured } = req.body;
  
  const newPost = {
    _id: generateId('post', postIdCounter),
    title,
    content,
    author: req.user,
    category: category || null,
    tags: tags || [],
    featured: featured || false,
    likes: [],
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  posts.push(newPost);
  res.json(newPost);
});

app.get('/api/posts/:id', async (req, res) => {
  const post = posts.find(p => p._id === req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  post.views += 1;
  res.json(post);
});

// Categories routes
app.get('/api/categories', async (req, res) => {
  res.json(categories);
});

// Comments routes
app.get('/api/comments/post/:postId', async (req, res) => {
  const postComments = comments.filter(c => c.post === req.params.postId);
  res.json(postComments);
});

app.post('/api/comments', authMiddleware, async (req, res) => {
  const { content, postId } = req.body;
  
  const newComment = {
    _id: generateId('comment', commentIdCounter),
    content,
    author: req.user,
    post: postId,
    createdAt: new Date()
  };
  
  comments.push(newComment);
  res.json(newComment);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} with in-memory database`);
  console.log('📝 This is for testing only - data will be lost on restart');
  console.log('💡 To use persistent data, install MongoDB');
});
