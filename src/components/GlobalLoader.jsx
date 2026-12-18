import React, { useEffect, useState } from 'react';

/**
 * Slim top progress bar that automatically appears whenever any API request
 * is in flight across the CRM.
 */
export const GlobalLoader = () => {
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    const handleLoading = (e) => {
      setActiveCount(e.detail?.count ?? 0);
    };
    window.addEventListener('crm:api-loading', handleLoading);
    return () => window.removeEventListener('crm:api-loading', handleLoading);
  }, []);

  if (activeCount <= 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] h-1 bg-indigo-100 overflow-hidden pointer-events-none"
      role="progressbar"
      aria-label="Loading"
    >
      <div className="h-full w-1/3 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600 animate-[loadingBar_1s_ease-in-out_infinite] rounded-r-full" />
      <style>{`
        @keyframes loadingBar {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(350%); }
        }
      `}</style>
    </div>
  );
};

/**
 * Centered branded loader for initial auth/session checks.
 */
export const PageLoader = ({ message = 'Loading workspace...' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
    <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
    <p className="text-sm font-medium text-slate-600">{message}</p>
  </div>
);

export default GlobalLoader;
