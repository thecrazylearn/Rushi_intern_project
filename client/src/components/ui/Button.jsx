import React from 'react';

export function Button({
  children,
  variant = 'default',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  style = {},
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '500',
    borderRadius: 'var(--radius)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all 0.15s ease',
    border: '1px solid transparent',
    textDecoration: 'none',
    userSelect: 'none',
    whiteSpace: 'nowrap'
  };

  const sizes = {
    sm: { padding: '5px 10px', fontSize: '12px', gap: '5px' },
    md: { padding: '8px 14px', fontSize: '13px', gap: '7px' },
    lg: { padding: '11px 20px', fontSize: '15px', gap: '8px' }
  };

  const variants = {
    default: {
      backgroundColor: 'var(--primary-bg)',
      color: '#ffffff',
      borderColor: 'var(--primary-bg)'
    },
    secondary: {
      backgroundColor: 'var(--secondary)',
      color: 'var(--foreground)',
      borderColor: 'var(--card-border)'
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--foreground)',
      borderColor: 'var(--card-border)'
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--muted)',
      borderColor: 'transparent'
    },
    destructive: {
      backgroundColor: '#dc2626',
      color: '#ffffff',
      borderColor: '#dc2626'
    },
    success: {
      backgroundColor: '#059669',
      color: '#ffffff',
      borderColor: '#059669'
    }
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        ...baseStyles,
        ...sizes[size],
        ...variants[variant],
        ...style
      }}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <span
          style={{
            width: '12px',
            height: '12px',
            border: '2px solid currentColor',
            borderRightColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite'
          }}
        />
      )}
      {children}
    </button>
  );
}
