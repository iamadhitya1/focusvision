import React from 'react';

export function Button({ children, onClick, className = '', variant }) {
  return (
    <button onClick={onClick} className={`inline-flex items-center justify-center cursor-pointer transition-all duration-200 ${className}`}>
      {children}
    </button>
  );
}
