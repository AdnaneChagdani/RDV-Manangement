import React, { useState } from 'react';
import { Calendar, X, Check } from 'lucide-react';
import '../../styles/DateRangePicker.css';

const DateRangePicker = ({ startDate, endDate, onApply, onClose }) => {
  const [localStartDate, setLocalStartDate] = useState(startDate);
  const [localEndDate, setLocalEndDate] = useState(endDate);

  const handleApply = () => {
    if (localStartDate && localEndDate) {
      onApply(localStartDate, localEndDate);
    }
  };

  return (
    <div className="date-range-picker">
      <div className="picker-header">
        <Calendar size={18} />
        <span>Select Date Range</span>
        <button className="close-btn" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className="picker-content">
        <div className="date-input-group">
          <label>Start Date</label>
          <input
            type="date"
            value={localStartDate}
            onChange={(e) => setLocalStartDate(e.target.value)}
            max={localEndDate}
            className="date-input"
          />
        </div>

        <div className="date-input-group">
          <label>End Date</label>
          <input
            type="date"
            value={localEndDate}
            onChange={(e) => setLocalEndDate(e.target.value)}
            min={localStartDate}
            max={new Date().toISOString().split('T')[0]}
            className="date-input"
          />
        </div>

        <button 
          className="apply-btn"
          onClick={handleApply}
          disabled={!localStartDate || !localEndDate}
        >
          <Check size={16} />
          Apply Range
        </button>
      </div>
    </div>
  );
};

export default DateRangePicker;