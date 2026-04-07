import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

// Interactive component showing exactly what happens on each click
const InteractiveDemo = () => {
  const [clickLog, setClickLog] = useState([]);
  const [currentAction, setCurrentAction] = useState('');
  const [apiResponse, setApiResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Add click to log
  const addClickLog = useCallback((action, details) => {
    const timestamp = new Date().toLocaleTimeString();
    setClickLog(prev => [
      { timestamp, action, details },
      ...prev.slice(0, 9) // Keep last 10 clicks
    ]);
    setCurrentAction(action);
  }, []);

  // Simulate navbar popular click
  const handlePopularClick = async () => {
    addClickLog('🔥 Popular Click', 'Toggling popular posts dropdown');
    
    // Simulate API call
    setLoading(true);
    try {
      const response = await axios.get('/api/posts?sort=-views&limit=5');
      setApiResponse(response.data);
      addClickLog('📡 API Response', `Fetched ${response.data.length} popular posts`);
    } catch (error) {
      setApiResponse({ error: error.message });
      addClickLog('❌ API Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Simulate post like click
  const handleLikeClick = async (postId) => {
    addClickLog('❤️ Like Click', `Liking post: ${postId}`);
    
    setLoading(true);
    try {
      const response = await axios.put(`/api/posts/${postId}/like`);
      setApiResponse(response.data);
      addClickLog('📡 API Response', `Post ${postId} liked successfully`);
    } catch (error) {
      setApiResponse({ error: error.message });
      addClickLog('❌ API Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Simulate search click
  const handleSearchClick = async (searchTerm) => {
    addClickLog('🔍 Search Click', `Searching for: "${searchTerm}"`);
    
    setLoading(true);
    try {
      const response = await axios.get(`/api/posts?search=${searchTerm}`);
      setApiResponse(response.data);
      addClickLog('📡 API Response', `Found ${response.data.length} posts`);
    } catch (error) {
      setApiResponse({ error: error.message });
      addClickLog('❌ API Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Simulate login click
  const handleLoginClick = async () => {
    addClickLog('🔐 Login Click', 'Attempting user login');
    
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', {
        email: 'john@example.com',
        password: 'password123'
      });
      setApiResponse(response.data);
      addClickLog('📡 API Response', `Login successful for ${response.data.user.username}`);
      
      // Store token
      localStorage.setItem('token', response.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
    } catch (error) {
      setApiResponse({ error: error.message });
      addClickLog('❌ API Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Simulate comment click
  const handleCommentClick = async (postId) => {
    addClickLog('💬 Comment Click', `Adding comment to post: ${postId}`);
    
    setLoading(true);
    try {
      const response = await axios.post('/api/comments', {
        content: 'This is a test comment!',
        postId: postId
      });
      setApiResponse(response.data);
      addClickLog('📡 API Response', 'Comment added successfully');
    } catch (error) {
      setApiResponse({ error: error.message });
      addClickLog('❌ API Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Clear log
  const clearLog = () => {
    setClickLog([]);
    setApiResponse(null);
    setCurrentAction('');
  };

  return (
    <div className="container">
      <h1>🖱️ Interactive Click Demo</h1>
      <p>Click any button below to see exactly what React code executes!</p>

      {/* Demo Buttons */}
      <div className="demo-buttons">
        <button onClick={handlePopularClick} className="btn" disabled={loading}>
          🔥 Popular Posts
        </button>
        
        <button onClick={() => handleLikeClick('post1')} className="btn btn-secondary" disabled={loading}>
          ❤️ Like Post
        </button>
        
        <button onClick={() => handleSearchClick('React')} className="btn" disabled={loading}>
          🔍 Search "React"
        </button>
        
        <button onClick={handleLoginClick} className="btn" disabled={loading}>
          🔐 Login Demo
        </button>
        
        <button onClick={() => handleCommentClick('post1')} className="btn btn-secondary" disabled={loading}>
          💬 Add Comment
        </button>
        
        <button onClick={clearLog} className="btn btn-danger">
          🗑️ Clear Log
        </button>
      </div>

      {/* Current Action */}
      {currentAction && (
        <div className="current-action">
          <h3>🎯 Current Action:</h3>
          <p>{currentAction}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-demo">
          <h3>⏳ Loading...</h3>
          <div className="spinner"></div>
        </div>
      )}

      {/* API Response */}
      {apiResponse && (
        <div className="api-response">
          <h3>📡 API Response:</h3>
          <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
        </div>
      )}

      {/* Click Log */}
      <div className="click-log">
        <h3>📋 Click Log (Latest 10):</h3>
        {clickLog.length === 0 ? (
          <p>No clicks yet. Try clicking the buttons above!</p>
        ) : (
          <div className="log-entries">
            {clickLog.map((log, index) => (
              <div key={index} className="log-entry">
                <span className="timestamp">{log.timestamp}</span>
                <span className="action">{log.action}</span>
                <span className="details">{log.details}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Code Examples */}
      <div className="code-examples">
        <h3>💻 React Code That Executes:</h3>
        
        <div className="code-block">
          <h4>1. Click Handler:</h4>
          <pre>{`const handlePopularClick = async () => {
  addClickLog('🔥 Popular Click', 'Toggling popular posts dropdown');
  
  setLoading(true);
  try {
    const response = await axios.get('/api/posts?sort=-views&limit=5');
    setApiResponse(response.data);
    addClickLog('📡 API Response', \`Fetched \${response.data.length} popular posts\`);
  } catch (error) {
    setApiResponse({ error: error.message });
    addClickLog('❌ API Error', error.message);
  } finally {
    setLoading(false);
  }
};`}</pre>
        </div>

        <div className="code-block">
          <h4>2. State Updates:</h4>
          <pre>{`// React state changes
setLoading(true);           // Shows loading spinner
setApiResponse(data);       // Stores API response
addClickLog(action, details); // Logs the action
setLoading(false);          // Hides loading spinner`}</pre>
        </div>

        <div className="code-block">
          <h4>3. Component Re-render:</h4>
          <pre>{`// React automatically re-renders when state changes
return (
  <div>
    {loading && <LoadingSpinner />}
    {apiResponse && <ResponseDisplay data={apiResponse} />}
    {clickLog.map(log => <LogEntry key={log.id} log={log} />)}
  </div>
);`}</pre>
        </div>
      </div>
    </div>
  );
};

export default InteractiveDemo;
