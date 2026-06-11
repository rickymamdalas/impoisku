import React from 'react';

export default function Select({
  label,
  id,
  value,
  onChange,
  options = [],
  disabled = false,
  className = '',
  selectClassName = '',
  ...props
}) {
  return (
    <div className={`flex flex-col w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`
          w-full px-3 py-2 border rounded-md text-sm transition-all duration-200 bg-white
          focus:ring-1 focus:ring-gray-900 focus:border-gray-900 focus:outline-none
          ${disabled ? 'bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed' : 'text-gray-800 border-gray-300'}
          ${selectClassName}
        `}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
