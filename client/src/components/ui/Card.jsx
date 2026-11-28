import React from 'react';

export function Card({ children, style = {}, className = '', ...props }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--card)',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--card-border)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
        padding: '20px',
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, badge, action, style = {} }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '16px',
        ...style
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--foreground)' }}>
            {title}
          </h2>
          {badge}
        </div>
        {description && (
          <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
            {description}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
