import React, { useState } from 'react';
import { X } from 'lucide-react';

export function Dialog({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {React.Children.map(children, child =>
        React.cloneElement(child, { open, setOpen })
      )}
    </>
  );
}

export function DialogTrigger({ children, asChild, setOpen }) {
  return React.cloneElement(children, { onClick: () => setOpen(true) });
}

export function DialogContent({ children, className = '', open, setOpen }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className={`relative max-h-[90vh] overflow-y-auto p-6 ${className}`} onClick={e => e.stopPropagation()}>
        <button onClick={() => setOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X className="w-4 h-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ children }) {
  return <div className="mb-4">{children}</div>;
}

export function DialogTitle({ children, className = '' }) {
  return <h2 className={className}>{children}</h2>;
}
