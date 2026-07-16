import React from 'react';

export default function Modal({ open, onClose, title, children, width = 400 }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" style={{ zIndex: 2000, position: 'fixed', inset: 0 }}>
      {/* Backdrop */}
      <div
        className="modal-backdrop"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(30,41,59,0.18)',
          zIndex: 1999,
        }}
        onClick={onClose}
      />
      {/* Modal Content */}
      <div
        className="modal fade-in"
        style={{
          width,
          maxWidth: '95vw',
          background: '#fff',
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          margin: '0 1rem',
          animation: 'fadeIn 0.2s',
          position: 'relative',
          zIndex: 2001,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header flex justify-between items-center mb-4">
          <h3 className="modal-title text-lg font-semibold">{title}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
} 