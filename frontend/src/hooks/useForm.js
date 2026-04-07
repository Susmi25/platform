import { useState, useCallback } from 'react';

// Custom Hook for form management with validation
export const useForm = (initialValues = {}, validationSchema = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Handle input changes
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors]);

  // Handle field blur (mark as touched)
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate field on blur
    validateField(name, values[name]);
  }, [values]);

  // Validate individual field
  const validateField = useCallback((fieldName, fieldValue) => {
    if (!validationSchema[fieldName]) return;

    const fieldValidation = validationSchema[fieldName];
    let error = '';

    // Required validation
    if (fieldValidation.required && !fieldValue?.trim()) {
      error = fieldValidation.required || `${fieldName} is required`;
    }
    // Email validation
    else if (fieldValidation.email && fieldValue) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(fieldValue)) {
        error = fieldValidation.email || 'Please enter a valid email address';
      }
    }
    // Min length validation
    else if (fieldValidation.minLength && fieldValue?.length < fieldValidation.minLength) {
      error = fieldValidation.minLengthMessage || 
        `${fieldName} must be at least ${fieldValidation.minLength} characters`;
    }
    // Max length validation
    else if (fieldValidation.maxLength && fieldValue?.length > fieldValidation.maxLength) {
      error = fieldValidation.maxLengthMessage || 
        `${fieldName} must not exceed ${fieldValidation.maxLength} characters`;
    }
    // Pattern validation
    else if (fieldValidation.pattern && fieldValue) {
      if (!fieldValidation.pattern.test(fieldValue)) {
        error = fieldValidation.patternMessage || `${fieldName} format is invalid`;
      }
    }
    // Custom validation
    else if (fieldValidation.validate && fieldValue) {
      const customError = fieldValidation.validate(fieldValue);
      if (customError) {
        error = customError;
      }
    }

    setErrors(prev => ({
      ...prev,
      [fieldName]: error
    }));

    return !error;
  }, [validationSchema]);

  // Validate all fields
  const validateAll = useCallback(() => {
    let isValid = true;
    const newErrors = {};

    Object.keys(validationSchema).forEach(fieldName => {
      const fieldValue = values[fieldName];
      const fieldValidation = validationSchema[fieldName];
      let error = '';

      if (fieldValidation.required && !fieldValue?.trim()) {
        error = fieldValidation.required || `${fieldName} is required`;
        isValid = false;
      } else if (fieldValidation.email && fieldValue) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(fieldValue)) {
          error = fieldValidation.email || 'Please enter a valid email address';
          isValid = false;
        }
      } else if (fieldValidation.minLength && fieldValue?.length < fieldValidation.minLength) {
        error = fieldValidation.minLengthMessage || 
          `${fieldName} must be at least ${fieldValidation.minLength} characters`;
        isValid = false;
      } else if (fieldValidation.maxLength && fieldValue?.length > fieldValidation.maxLength) {
        error = fieldValidation.maxLengthMessage || 
          `${fieldName} must not exceed ${fieldValidation.maxLength} characters`;
        isValid = false;
      } else if (fieldValidation.validate && fieldValue) {
        const customError = fieldValidation.validate(fieldValue);
        if (customError) {
          error = customError;
          isValid = false;
        }
      }

      if (error) {
        newErrors[fieldName] = error;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validationSchema]);

  // Handle form submission
  const handleSubmit = useCallback((onSubmit) => {
    return (e) => {
      e.preventDefault();
      
      // Mark all fields as touched
      const allFields = Object.keys(values);
      setTouched(allFields.reduce((acc, field) => ({ ...acc, [field]: true }), {}));

      // Validate all fields
      if (validateAll()) {
        onSubmit(values);
      }
    };
  }, [values, validateAll]);

  // Reset form
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  // Set specific field value
  const setFieldValue = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  // Set multiple field values
  const setFieldValues = useCallback((newValues) => {
    setValues(prev => ({
      ...prev,
      ...newValues
    }));
  }, []);

  // Check if form is valid
  const isValid = Object.keys(errors).every(key => !errors[key]) && 
                Object.keys(values).every(key => {
                  if (validationSchema[key]?.required) {
                    return values[key]?.trim();
                  }
                  return true;
                });

  // Check if form is dirty (has been modified)
  const isDirty = Object.keys(touched).some(key => touched[key]);

  return {
    values,
    errors,
    touched,
    isValid,
    isDirty,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    setFieldValue,
    setFieldValues,
    validateField,
    validateAll
  };
};

// Usage example for login form:
// const form = useForm(
//   { email: '', password: '' },
//   {
//     email: {
//       required: 'Email is required',
//       email: 'Please enter a valid email address'
//     },
//     password: {
//       required: 'Password is required',
//       minLength: 6,
//       minLengthMessage: 'Password must be at least 6 characters'
//     }
//   }
// );

// Usage example for registration form:
// const form = useForm(
//   { username: '', email: '', password: '', confirmPassword: '' },
//   {
//     username: {
//       required: 'Username is required',
//       minLength: 3,
//       maxLength: 30
//     },
//     email: {
//       required: 'Email is required',
//       email: 'Please enter a valid email address'
//     },
//     password: {
//       required: 'Password is required',
//       minLength: 6,
//       validate: (value) => {
//         if (value !== values.confirmPassword) {
//           return 'Passwords do not match';
//         }
//       }
//     },
//     confirmPassword: {
//       required: 'Please confirm your password',
//       validate: (value) => {
//         if (value !== values.password) {
//           return 'Passwords do not match';
//         }
//       }
//     }
//   }
// );
