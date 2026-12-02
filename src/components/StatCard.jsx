import React from 'react';

const StatCard = ({ title, value, icon, subtitle, color = 'primary' }) => {
  const colorMap = {
    primary: { bg: 'var(--primary-light)', text: 'var(--primary)', border: 'var(--primary-border)' },
    success: { bg: 'var(--success-light)', text: 'var(--success)', border: '#a7f3d0' },
    warning: { bg: 'var(--warning-light)', text: '#d97706', border: '#fde68a' },
    danger: { bg: 'var(--danger-light)', text: 'var(--danger)', border: '#fecaca' },
    info: { bg: 'var(--info-light)', text: 'var(--info)', border: '#bae6fd' }
  };

  const style = colorMap[color] || colorMap.primary;

  return (
    <div className="card" style={{ padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
            {title}
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: 1.1 }}>
            {value}
          </div>
          {subtitle && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              {subtitle}
            </div>
          )}
        </div>
        <div style={{
          padding: '0.625rem',
          borderRadius: '10px',
          background: style.bg,
          color: style.text,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
