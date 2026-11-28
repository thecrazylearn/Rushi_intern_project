import React from 'react';

export function Badge({ children, variant = 'default', style = {}, ...props }) {
  const variants = {
    default: {
      backgroundColor: 'var(--secondary)',
      color: 'var(--foreground)',
      borderColor: 'var(--card-border)'
    },
    success: {
      backgroundColor: 'var(--success-bg)',
      color: 'var(--success-text)',
      borderColor: 'var(--success-border)'
    },
    warning: {
      backgroundColor: 'var(--warning-bg)',
      color: 'var(--warning-text)',
      borderColor: 'var(--warning-border)'
    },
    destructive: {
      backgroundColor: 'var(--destructive-bg)',
      color: 'var(--destructive-text)',
      borderColor: 'var(--destructive-border)'
    },
    info: {
      backgroundColor: 'var(--info-bg)',
      color: 'var(--info-text)',
      borderColor: 'var(--info-border)'
    },
    purple: {
      backgroundColor: 'var(--purple-bg)',
      color: 'var(--purple-text)',
      borderColor: 'var(--purple-border)'
    }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 9px',
        fontSize: '11px',
        fontWeight: '600',
        borderRadius: '9999px',
        border: '1px solid transparent',
        lineHeight: 1.2,
        ...variants[variant],
        ...style
      }}
      {...props}
    >
      {children}
    </span>
  );
}
