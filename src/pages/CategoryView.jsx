import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { getCategoryById, formatFileSize, formatDate, getFileIcon } from '../utils/categories';
import { getDocumentsByCategory, deleteDocument, getDocument } from '../utils/storage';
import { decryptData } from '../utils/crypto';
import './CategoryView.css';

export default function CategoryView() {
    const { selectedCategory, navigate, pin, showNotification } = useVault();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewingDoc, setViewingDoc] = useState(null);
    const [decryptedUrl, setDecryptedUrl] = useState(null);

    const category = getCategoryById(selectedCategory);

    useEffect(() => {
        loadDocuments();
    }, [selectedCategory]);

    const loadDocuments = async () => {
        setLoading(true);
        try {
            const docs = await getDocumentsByCategory(selectedCategory);
            setDocuments(docs.sort((a, b) => b.createdAt - a.createdAt));
        } catch (err) {
            showNotification('Failed to load documents', 'error');
        }
        setLoading(false);
    };

    const handleView = async (doc) => {
        try {
            const fullDoc = await getDocument(doc.id);
            const decrypted = await decryptData(fullDoc.encryptedData, pin);
            const blob = new Blob([decrypted], { type: doc.mimeType });
            const url = URL.createObjectURL(blob);
            setViewingDoc(doc);
            setDecryptedUrl(url);
        } catch (err) {
            showNotification('Failed to decrypt document', 'error');
        }
    };

    const handleDownload = async (doc) => {
        try {
            const fullDoc = await getDocument(doc.id);
            const decrypted = await decryptData(fullDoc.encryptedData, pin);
            const blob = new Blob([decrypted], { type: doc.mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = doc.fileName;
            a.click();
            URL.revokeObjectURL(url);
            showNotification('File downloaded!', 'success');
        } catch (err) {
            showNotification('Failed to download', 'error');
        }
    };

    const handleDelete = async (docId) => {
        if (!confirm('Delete this document permanently? This cannot be undone.')) return;
        try {
            await deleteDocument(docId);
            setDocuments(prev => prev.filter(d => d.id !== docId));
            showNotification('Document deleted', 'success');
        } catch (err) {
            showNotification('Failed to delete', 'error');
        }
    };

    const closeViewer = () => {
        if (decryptedUrl) URL.revokeObjectURL(decryptedUrl);
        setViewingDoc(null);
        setDecryptedUrl(null);
    };

    return (
        <div className="category-view">
            <header className="cat-header">
                <button className="back-btn" onClick={() => navigate('dashboard')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <div className="cat-header-info">
                    <span className="cat-header-icon">{category.icon}</span>
                    <div>
                        <h1 className="cat-header-title">{category.name}</h1>
                        <p className="cat-header-count">{documents.length} document{documents.length !== 1 ? 's' : ''}</p>
                    </div>
                </div>
                <button className="add-btn" onClick={() => navigate('upload')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                </button>
            </header>

            {/* Secure IDs Feature Section */}
            <div className="cat-secure-section">
                <div className="cat-secure-card" onClick={() => navigate('secure-ids', selectedCategory)}>
                    <div className="cat-secure-icon">🛡️</div>
                    <div className="cat-secure-info">
                        <h3>Secure {category.name} Details</h3>
                        <p>Store encrypted ID numbers, account details, and notes.</p>
                    </div>
                    <div className="cat-secure-arrow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="cat-loading">
                    <div className="vault-spinner"></div>
                </div>
            ) : documents.length === 0 ? (
                <div className="cat-empty">
                    <span className="cat-empty-icon">{category.icon}</span>
                    <h2>No documents yet</h2>
                    <p>Upload your first {category.name} document</p>
                    <button className="cat-empty-btn" onClick={() => navigate('upload')}>
                        Upload Document
                    </button>
                </div>
            ) : (
                <div className="doc-list">
                    {documents.map((doc, i) => (
                        <div key={doc.id} className="doc-card" style={{ '--delay': `${i * 0.05}s` }}>
                            <div className="doc-icon">{getFileIcon(doc.mimeType)}</div>
                            <div className="doc-info">
                                <span className="doc-name">{doc.fileName}</span>
                                <span className="doc-meta">
                                    {formatFileSize(doc.fileSize)} • {formatDate(doc.createdAt)}
                                </span>
                            </div>
                            <div className="doc-actions">
                                <button className="doc-action-btn" onClick={() => handleView(doc)} title="View">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                </button>
                                <button className="doc-action-btn" onClick={() => handleDownload(doc)} title="Download">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                                </button>
                                <button className="doc-action-btn doc-action-delete" onClick={() => handleDelete(doc.id)} title="Delete">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Document Viewer Modal */}
            {viewingDoc && (
                <div className="viewer-overlay" onClick={closeViewer}>
                    <div className="viewer-modal" onClick={e => e.stopPropagation()}>
                        <div className="viewer-header">
                            <h3>{viewingDoc.fileName}</h3>
                            <button className="viewer-close" onClick={closeViewer}>✕</button>
                        </div>
                        <div className="viewer-content">
                            {viewingDoc.mimeType?.startsWith('image/') ? (
                                <img src={decryptedUrl} alt={viewingDoc.fileName} className="viewer-image" />
                            ) : viewingDoc.mimeType === 'application/pdf' ? (
                                <iframe src={decryptedUrl} className="viewer-pdf" title={viewingDoc.fileName} />
                            ) : (
                                <div className="viewer-generic">
                                    <span className="viewer-generic-icon">{getFileIcon(viewingDoc.mimeType)}</span>
                                    <p>Preview not available for this file type</p>
                                    <button className="cat-empty-btn" onClick={() => handleDownload(viewingDoc)}>
                                        Download File
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
