import React, { useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import '../../styles/FormInput.css';

const FormInput = ({ 
  label, 
  type = 'text', 
  name, 
  value, 
  onChange, 
  required = false, 
  options = [],
  placeholder = '',
  maxLength,
  min,
  step,
  disabled = false,
  icon: Icon,
  helpText
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);

  const handleFocus = () => setIsFocused(true);
  
  const handleBlur = () => {
    setIsFocused(false);
    setIsTyping(false);
  };

  const handleChange = (e) => {
    onChange(e);
    setIsTyping(true);
    if (typingTimeout) clearTimeout(typingTimeout);
    setTypingTimeout(setTimeout(() => setIsTyping(false), 300));
  };

  const inputClass = `form-control 
    ${isFocused ? 'focused' : ''} 
    ${isTyping ? 'typing' : ''}
    ${value ? 'has-value' : ''}`;

  return (
    <div className={`form-group ${isFocused ? 'focused' : ''} ${isTyping ? 'typing' : ''}`}>
      <label htmlFor={name}>
        {Icon && <Icon size={16} className="input-icon-label" />}
        {label}
        {required && <span className="required">*</span>}
        {isTyping && <span className="typing-indicator">typing...</span>}
      </label>
      
      {type === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          className={inputClass}
          disabled={disabled}
        >
          <option value="">Select {label}</option>
          {options.map((option, index) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="input-wrapper">
          <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            required={required}
            className={inputClass}
            placeholder={placeholder}
            maxLength={maxLength}
            min={min}
            step={step}
            disabled={disabled}
          />
          {value && !isTyping && (
            <CheckCircle size={18} className="input-check" />
          )}
        </div>
      )}
      
      {helpText && <span className="help-text">{helpText}</span>}
      {maxLength && (
        <span className="char-count">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  );
};

export default FormInput;