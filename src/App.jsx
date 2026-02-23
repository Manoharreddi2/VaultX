import { useEffect } from 'react';
import { VaultProvider, useVault } from './context/VaultContext';
import LockScreen from './pages/LockScreen';
import Dashboard from './pages/Dashboard';
import CategoryView from './pages/CategoryView';
import Upload from './pages/Upload';
import Settings from './pages/Settings';
import SecureIds from './pages/SecureIds';
import './index.css';

function AppContent() {
  const { currentPage, notification } = useVault();

  // Prevent screenshots
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        document.body.style.filter = 'blur(20px)';
        setTimeout(() => { document.body.style.filter = ''; }, 500);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        document.body.style.filter = 'blur(20px)';
      } else {
        document.body.style.filter = '';
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'lock':
        return <LockScreen />;
      case 'dashboard':
        return <Dashboard />;
      case 'category':
        return <CategoryView />;
      case 'upload':
        return <Upload />;
      case 'settings':
        return <Settings />;
      case 'secure-ids':
        return <SecureIds />;
      default:
        return <LockScreen />;
    }
  };

  return (
    <div className="app-container">
      {renderPage()}

      {/* Notification Toast */}
      {notification && (
        <div className={`toast toast-${notification.type}`}>
          <span className="toast-icon">
            {notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : 'ℹ'}
          </span>
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <VaultProvider>
      <AppContent />
    </VaultProvider>
  );
}
