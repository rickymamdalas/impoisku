import React from 'react';

export default function Input({
  label,
  id,
  type = 'text',
  value,
  onChange,
  onInput,
  placeholder,
  required = false,
  disabled = false,
  error = '',
  className = '',
  inputClassName = '',
  prefix = null,
  min,
  max,
  ...props
}) {
  return (
    <div className={`flex flex-col w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1">
          {label}
        </label>
      )}
      <div className="relative rounded-md shadow-sm">
        {prefix && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400 text-xs">{prefix}</span>
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onInput={onInput}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          className={`
            w-full px-3 py-2 border rounded-md text-sm transition-all duration-200
            focus:ring-1 focus:ring-gray-900 focus:border-gray-900 focus:outline-none
            ${prefix ? 'pl-7' : ''}
            ${disabled ? 'bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed' : 'bg-white text-gray-800 border-gray-300'}
            ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}
            ${inputClassName}
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
