import React, { useState, useEffect } from 'react';
import './Technologies.css';

const Technologies = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const technologies = {
    frontend: [
      {
        name: 'React',
        version: '18.2.0',
        description: 'A JavaScript library for building user interfaces',
        icon: '⚛️',
        color: '#61DAFB',
        features: ['Components', 'Hooks', 'Virtual DOM', 'JSX'],
        usage: 'UI Components, State Management, Routing'
      },
      {
        name: 'React Router',
        version: '6.3.0',
        description: 'Declarative routing for React applications',
        icon: '🛣️',
        color: '#CA4245',
        features: ['Dynamic Routing', 'Route Protection', 'Nested Routes'],
        usage: 'Navigation, Page Routing, Auth Guards'
      },
      {
        name: 'Axios',
        version: '1.4.0',
        description: 'Promise-based HTTP client for browser and Node.js',
        icon: '🌐',
        color: '#5A29E4',
        features: ['HTTP Requests', 'Interceptors', 'Error Handling'],
        usage: 'API Calls, Data Fetching, Backend Communication'
      },
      {
        name: 'CSS3',
        version: '3.0',
        description: 'Styling language for web applications',
        icon: '🎨',
        color: '#1572B6',
        features: ['Flexbox', 'Grid', 'Animations', 'Responsive Design'],
        usage: 'Styling, Layouts, Animations, Mobile Design'
      }
    ],
    backend: [
      {
        name: 'Node.js',
        version: '18.0+',
        description: 'JavaScript runtime built on Chrome\'s V8 JavaScript engine',
        icon: '🟢',
        color: '#339933',
        features: ['Event-Driven', 'Non-blocking I/O', 'NPM Ecosystem'],
        usage: 'Server Runtime, API Development'
      },
      {
        name: 'Express.js',
        version: '4.18.2',
        description: 'Fast, unopinionated, minimalist web framework for Node.js',
        icon: '🚂',
        color: '#000000',
        features: ['Routing', 'Middleware', 'RESTful APIs'],
        usage: 'Web Server, API Framework, Route Handling'
      },
      {
        name: 'MongoDB',
        version: '6.0+',
        description: 'Document-oriented NoSQL database',
        icon: '🍃',
        color: '#47A248',
        features: ['Document Storage', 'Scalability', 'Flexible Schema'],
        usage: 'Database, Data Storage, Content Management'
      },
      {
        name: 'Mongoose',
        version: '7.5.0',
        description: 'MongoDB object modeling tool for Node.js',
        icon: '🔮',
        color: '#880000',
        features: ['Schema Validation', 'Middleware', 'Query Builder'],
        usage: 'Database ODM, Data Modeling, Validation'
      }
    ],
    authentication: [
      {
        name: 'JWT',
        version: '9.0.2',
        description: 'JSON Web Tokens for secure authentication',
        icon: '🔑',
        color: '#D63AF2',
        features: ['Stateless Authentication', 'Token-based Auth', 'Security'],
        usage: 'User Authentication, Session Management'
      },
      {
        name: 'bcryptjs',
        version: '2.4.3',
        description: 'Library to help you hash passwords',
        icon: '🔒',
        color: '#000000',
        features: ['Password Hashing', 'Salt Generation', 'Security'],
        usage: 'Password Security, User Authentication'
      }
    ],
    development: [
      {
        name: 'NPM',
        version: '9.0+',
        description: 'Package manager for JavaScript',
        icon: '📦',
        color: '#CB3837',
        features: ['Package Management', 'Dependency Resolution', 'Scripts'],
        usage: 'Dependency Management, Build Scripts'
      },
      {
        name: 'React Scripts',
        version: '5.0.1',
        description: 'Create React apps with no build configuration',
        icon: '⚙️',
        color: '#61DAFB',
        features: ['Hot Reloading', 'Build Optimization', 'Development Server'],
        usage: 'Development Tooling, Build Process'
      },
      {
        name: 'Nodemon',
        version: '3.0.1',
        description: 'Tool that helps develop Node.js based applications',
        icon: '👁️',
        color: '#76D04B',
        features: ['Auto-restart', 'File Watching', 'Development'],
        usage: 'Development Server, Auto-restart'
      }
    ]
  };

  const allTechnologies = Object.values(technologies).flat();

  const filteredTechnologies = activeCategory === 'all' 
    ? allTechnologies 
    : technologies[activeCategory] || [];

  const searchedTechnologies = searchTerm
    ? filteredTechnologies.filter(tech => 
        tech.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filteredTechnologies;

  const categories = [
    { id: 'all', name: 'All Technologies', icon: '🎯' },
    { id: 'frontend', name: 'Frontend', icon: '🎨' },
    { id: 'backend', name: 'Backend', icon: '⚙️' },
    { id: 'authentication', name: 'Authentication', icon: '🔐' },
    { id: 'development', name: 'Development', icon: '🛠️' }
  ];

  return (
    <div className="technologies-container">
      <div className="tech-header">
        <h1>🚀 Technologies Used</h1>
        <p>Complete tech stack powering this blog platform</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search technologies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="category-filter">
        <div className="category-buttons">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Technologies Grid */}
      <div className="tech-grid">
        {searchedTechnologies.map((tech, index) => (
          <div key={index} className="tech-card">
            <div className="tech-header">
              <div className="tech-icon" style={{ backgroundColor: tech.color }}>
                <span className="icon-emoji">{tech.icon}</span>
              </div>
              <div className="tech-info">
                <h3 className="tech-name">{tech.name}</h3>
                <span className="tech-version">v{tech.version}</span>
              </div>
            </div>
            
            <div className="tech-description">
              <p>{tech.description}</p>
            </div>

            <div className="tech-features">
              <h4>🌟 Features:</h4>
              <div className="features-list">
                {tech.features.map((feature, idx) => (
                  <span key={idx} className="feature-tag">{feature}</span>
                ))}
              </div>
            </div>

            <div className="tech-usage">
              <h4>💡 Usage:</h4>
              <p>{tech.usage}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <h2>📊 Platform Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{allTechnologies.length}</div>
            <div className="stat-label">Total Technologies</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{Object.keys(technologies).length}</div>
            <div className="stat-label">Categories</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">React 18</div>
            <div className="stat-label">Frontend Framework</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">Node.js</div>
            <div className="stat-label">Backend Runtime</div>
          </div>
        </div>
      </div>

      {/* Architecture Overview */}
      <div className="architecture-section">
        <h2>🏗️ Architecture Overview</h2>
        <div className="architecture-diagram">
          <div className="layer frontend-layer">
            <h3>🎨 Frontend Layer</h3>
            <div className="tech-items">
              <span className="tech-item">React</span>
              <span className="tech-item">React Router</span>
              <span className="tech-item">Axios</span>
              <span className="tech-item">CSS3</span>
            </div>
          </div>
          
          <div className="layer api-layer">
            <h3>🌐 API Layer</h3>
            <div className="tech-items">
              <span className="tech-item">Express.js</span>
              <span className="tech-item">RESTful APIs</span>
              <span className="tech-item">JWT Auth</span>
            </div>
          </div>
          
          <div className="layer data-layer">
            <h3>🗄️ Data Layer</h3>
            <div className="tech-items">
              <span className="tech-item">MongoDB</span>
              <span className="tech-item">Mongoose</span>
              <span className="tech-item">bcryptjs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Technologies;
