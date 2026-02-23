import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { CATEGORIES } from '../utils/categories';
import { getAllDocuments } from '../utils/storage';
import './Dashboard.css';

export default function Dashboard() {
    const { lock, navigate, showNotification } = useVault();
    const [docCounts, setDocCounts] = useState({});
    const [totalDocs, setTotalDocs] = useState(0);
    const [animate, setAnimate] = useState(false);

    useEffect(() => {
        loadCounts();
        setAnimate(true);
    }, []);

    const loadCounts = async () => {
        try {
            const docs = await getAllDocuments();
            const counts = {};
            docs.forEach(doc => {
                counts[doc.category] = (counts[doc.category] || 0) + 1;
            });
            setDocCounts(counts);
            setTotalDocs(docs.length);
        } catch (err) {
            showNotification('Failed to load documents', 'error');
        }
    };

    return (
        <div className="dashboard">
            <header className="dash-header">
                <div className="dash-header-left">
                    <div className="dash-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="dash-title">Secure Vault</h1>
                        <p className="dash-subtitle">{totalDocs} document{totalDocs !== 1 ? 's' : ''} stored</p>
                    </div>
                </div>
                <div className="dash-header-right">
                    <button className="dash-btn-icon" onClick={() => navigate('settings')} title="Settings">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                        </svg>
                    </button>
                    <button className="dash-btn-lock" onClick={lock} title="Lock Vault">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Lock
                    </button>
                </div>
            </header>

            <div className="dash-stats">
                <div className="stat-card">
                    <span className="stat-icon">📁</span>
                    <div>
                        <span className="stat-value">{totalDocs}</span>
                        <span className="stat-label">Total Files</span>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">🔒</span>
                    <div>
                        <span className="stat-value">AES-256</span>
                        <span className="stat-label">Encryption</span>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">🛡️</span>
                    <div>
                        <span className="stat-value">100%</span>
                        <span className="stat-label">Offline</span>
                    </div>
                </div>
            </div>

            <section className="dash-section">
                <h2 className="section-title">Document Categories</h2>
                <div className="category-grid">
                    {CATEGORIES.map((cat, index) => (
                        <button
                            key={cat.id}
                            className={`category-card ${animate ? 'animate-in' : ''}`}
                            style={{ '--delay': `${index * 0.06}s`, '--cat-color': cat.color }}
                            onClick={() => navigate('category', cat.id)}
                        >
                            <div className="cat-icon-wrapper">
                                <span className="cat-icon">{cat.icon}</span>
                                {docCounts[cat.id] > 0 && (
                                    <span className="cat-badge">{docCounts[cat.id]}</span>
                                )}
                            </div>
                            <span className="cat-name">{cat.name}</span>
                            <span className="cat-count">
                                {docCounts[cat.id] || 0} file{(docCounts[cat.id] || 0) !== 1 ? 's' : ''}
                            </span>
                            <div className="cat-arrow">→</div>
                        </button>
                    ))}
                </div>
            </section>

            <button className="fab" onClick={() => navigate('upload')} title="Upload Document">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
            </button>
        </div>
    );
}
