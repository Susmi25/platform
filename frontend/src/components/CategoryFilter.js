import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CategoryFilter = ({ selectedCategory, onCategoryChange }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  return (
    <div className="category-filter">
      <label className="filter-label">🏷️ Categories:</label>
      <div className="category-buttons">
        <button
          className={`category-btn ${!selectedCategory ? 'active' : ''}`}
          onClick={() => onCategoryChange('')}
        >
          All Posts
        </button>
        {categories.map(category => (
          <button
            key={category._id}
            className={`category-btn ${selectedCategory === category._id ? 'active' : ''}`}
            onClick={() => onCategoryChange(category._id)}
            style={{ 
              backgroundColor: selectedCategory === category._id ? category.color : 'transparent',
              borderColor: category.color 
            }}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
