import { useState, useRef } from 'react';
import { useVault } from '../context/VaultContext';
import { CATEGORIES, generateId, formatFileSize } from '../utils/categories';
import { encryptData } from '../utils/crypto';
import { saveDocument } from '../utils/storage';
import './Upload.css';

export default function Upload() {
    const { pin, navigate, selectedCategory, showNotification } = useVault();
    const [category, setCategory] = useState(selectedCategory || '');
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleFiles = (fileList) => {
        const newFiles = Array.from(fileList).map(f => ({
            file: f,
            id: generateId(),
            name: f.name,
            size: f.size,
            type: f.type,
        }));
        setFiles(prev => [...prev, ...newFiles]);
        setError('');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    const removeFile = (id) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleUpload = async () => {
        if (!category) {
            setError('⚠ Please select a category above');
            showNotification('Please select a category first', 'error');
            return;
        }
        if (files.length === 0) {
            setError('⚠ Please add at least one file');
            showNotification('Please add at least one file', 'error');
            return;
        }
        if (!pin) {
            setError('⚠ Session expired. Please lock & re-enter PIN.');
            showNotification('Session expired. Please re-login.', 'error');
            return;
        }

        setUploading(true);
        setProgress(0);
        setError('');

        try {
            for (let i = 0; i < files.length; i++) {
                const f = files[i];

                // Read file as ArrayBuffer
                const arrayBuffer = await f.file.arrayBuffer();

                // Encrypt with AES-256-GCM
                const encrypted = await encryptData(arrayBuffer, pin);

                // Store in IndexedDB
                await saveDocument({
                    id: f.id,
                    fileName: f.name,
                    fileSize: f.size,
                    mimeType: f.type,
                    category,
                    createdAt: Date.now(),
                    encryptedData: encrypted,
                });

                setProgress(Math.round(((i + 1) / files.length) * 100));
            }

            showNotification(`${files.length} file${files.length > 1 ? 's' : ''} encrypted & stored!`, 'success');
            navigate('category', category);
        } catch (err) {
            console.error('Upload/encryption error:', err);
            setError('❌ ' + (err.message || 'Encryption failed'));
            showNotification('Encryption failed: ' + (err.message || 'Unknown error'), 'error');
        }
        setUploading(false);
    };

    return (
        <div className="upload-page">
            <header className="upload-header">
                <button className="back-btn" onClick={() => navigate(selectedCategory ? 'category' : 'dashboard')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <h1 className="upload-title">Upload Document</h1>
            </header>

            {/* Category selector */}
            <div className="upload-section">
                <label className="upload-label">
                    Select Category {!category && <span className="required-star">*required</span>}
                </label>
                <div className="cat-selector">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            className={`cat-select-btn ${category === cat.id ? 'selected' : ''}`}
                            onClick={() => { setCategory(cat.id); setError(''); }}
                            style={{ '--cat-color': cat.color }}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Drop zone */}
            <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
                    style={{ display: 'none' }}
                />
                <div className="drop-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                </div>
                <p className="drop-text">
                    {dragOver ? 'Drop files here' : 'Drag & drop files or click to browse'}
                </p>
                <p className="drop-hint">All files will be AES-256 encrypted before storage</p>
            </div>

            {/* File list */}
            {files.length > 0 && (
                <div className="file-list">
                    <label className="upload-label">{files.length} file{files.length > 1 ? 's' : ''} selected</label>
                    {files.map(f => (
                        <div key={f.id} className="file-item">
                            <div className="file-item-info">
                                <span className="file-item-name">{f.name}</span>
                                <span className="file-item-size">{formatFileSize(f.size)}</span>
                            </div>
                            <button className="file-remove" onClick={() => removeFile(f.id)} disabled={uploading}>✕</button>
                        </div>
                    ))}
                </div>
            )}

            {/* Error Message */}
            {error && <p className="upload-error">{error}</p>}

            {/* Progress */}
            {uploading && (
                <div className="upload-progress">
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="progress-text">Encrypting... {progress}%</p>
                </div>
            )}

            {/* Upload button — ALWAYS clickable, Shows error on click if validation fails */}
            <button
                className={`upload-submit ${!category || files.length === 0 ? 'upload-submit-warning' : ''}`}
                onClick={handleUpload}
                disabled={uploading}
            >
                {uploading ? (
                    <span className="btn-spinner"></span>
                ) : (
                    <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Encrypt & Store
                    </>
                )}
            </button>
        </div>
    );
}
