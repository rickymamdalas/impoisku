import React from 'react';
import { Info, AlertTriangle } from 'lucide-react';

export default function Toast({ message, isError = false, visible = false }) {
  if (!visible) return null;

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl text-white
        transition-all duration-300 transform scale-100 opacity-100 animate-slide-in
        ${isError ? 'bg-red-600' : 'bg-gray-900'}
      `}
    >
      {isError ? <AlertTriangle className="w-5 h-5 shrink-0" /> : <Info className="w-5 h-5 shrink-0" />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
