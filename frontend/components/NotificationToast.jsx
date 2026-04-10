'use client';

export default function NotificationToast({ notifications, onDismiss }) {
  if (!notifications.length) return null;

  return (
    <div className="fixed top-5 right-5 z-50 space-y-2.5 w-80 max-w-[calc(100vw-2.5rem)]">
      {notifications.map(n => (
        <div
          key={n.id}
          className="animate-slide-up flex items-start gap-3 rounded-2xl p-4"
          style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(230,210,185,0.45)',
            borderLeft: '3px solid #c96081',
            boxShadow:
              '0 8px 36px rgba(168,139,101,0.14), 0 2px 8px rgba(168,139,101,0.08)',
          }}
        >
          <span className="text-xl shrink-0 mt-0.5">{n.icon || '✨'}</span>
          <div className="flex-1 min-w-0">
            <p className="font-sans font-medium text-warm-500 text-sm leading-tight">{n.title}</p>
            <p className="font-sans font-light text-warm-300 text-xs mt-0.5 truncate">{n.message}</p>
          </div>
          <button
            onClick={() => onDismiss(n.id)}
            className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-base leading-none transition-all duration-200"
            style={{ color: '#d9c8b0' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f5e8d0'; e.currentTarget.style.color = '#a88b65'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#d9c8b0'; }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
