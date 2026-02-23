import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { getCategoryById } from '../utils/categories';
import { encryptData, decryptData } from '../utils/crypto';
import { saveSecureId, getSecureId } from '../utils/storage';
import './SecureIds.css';

export default function SecureIds() {
    const { pin, selectedCategory, navigate, showNotification } = useVault();
    const category = getCategoryById(selectedCategory);
    const fields = category.fields || [];

    const [formData, setFormData] = useState({});
    const [savedData, setSavedData] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [showValues, setShowValues] = useState({});

    useEffect(() => {
        loadSavedData();
    }, [selectedCategory]);

    const loadSavedData = async () => {
        setLoading(true);
        setErrors({});
        try {
            const encrypted = await getSecureId(selectedCategory);
            if (encrypted) {
                const encryptedArray = new Uint8Array(encrypted);
                const decryptedBuffer = await decryptData(encryptedArray, pin);
                const text = new TextDecoder().decode(decryptedBuffer);
                let data = JSON.parse(text);

                // Backward compatibility: Map old 'number' key to new specific keys
                const legacyField = fields.find(f => f.key !== 'number' && f.key !== 'name');
                if (legacyField && data.number && !data[legacyField.key]) {
                    data[legacyField.key] = data.number;
                    delete data.number;
                }

                setSavedData(data);
                setFormData(data);
            } else {
                setSavedData(null);
                setFormData({});
            }
        } catch (err) {
            console.error('Failed to load secure IDs:', err);
            setSavedData(null);
            setFormData({});
        }
        setLoading(false);
    };

    const validateField = (field, value) => {
        if (!value || value.trim() === '') return '';

        if (field.type === 'number' && !/^\d+$/.test(value)) {
            return 'Only numbers allowed';
        }

        if (field.pattern) {
            const regex = new RegExp(field.pattern);
            if (!regex.test(value)) {
                return field.errorMsg || 'Invalid format';
            }
        }
        return '';
    };

    const handleChange = (field, rawValue) => {
        let value = rawValue;

        // Auto-uppercase for PAN, DL, Passport (non-number fields with patterns)
        if (field.type !== 'number' && field.pattern) {
            value = value.toUpperCase();
        }

        // Live filter for numeric fields
        if (field.type === 'number') {
            value = value.replace(/\D/g, '');
        }

        setFormData(prev => ({ ...prev, [field.key]: value }));

        // Real-time validation
        const error = validateField(field, value);
        setErrors(prev => ({ ...prev, [field.key]: error }));
    };

    const isFormInvalid = () => {
        // Form is invalid if any field has an error
        const hasErrors = Object.values(errors).some(err => err !== '');
        // Or if all fields are empty
        const isEmpty = !Object.values(formData).some(v => v && v.trim());
        return hasErrors || isEmpty;
    };

    const handleSave = async () => {
        if (isFormInvalid()) return;

        setSaving(true);
        try {
            const jsonString = JSON.stringify(formData);
            const encoder = new TextEncoder();
            const dataBuffer = encoder.encode(jsonString);
            const encrypted = await encryptData(dataBuffer, pin);
            await saveSecureId(selectedCategory, Array.from(encrypted));
            setSavedData({ ...formData });
            setEditing(false);
            showNotification('ID details encrypted & saved!', 'success');
        } catch (err) {
            console.error('Save error:', err);
            showNotification('Failed to save: ' + (err.message || 'Unknown error'), 'error');
        }
        setSaving(false);
    };

    const toggleShowValue = (key) => {
        setShowValues(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const maskValue = (value) => {
        if (!value) return '••••••••';
        if (value.length <= 4) return '••••';
        return '•'.repeat(value.length - 4) + value.slice(-4);
    };

    if (loading) {
        return (
            <div className="secure-ids-page">
                <header className="sid-header">
                    <button className="back-btn" onClick={() => navigate('category', selectedCategory)}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                    </button>
                    <h1 className="sid-title">Loading...</h1>
                </header>
                <div className="sid-loading"><div className="vault-spinner"></div></div>
            </div>
        );
    }

    return (
        <div className="secure-ids-page">
            <header className="sid-header">
                <button className="back-btn" onClick={() => navigate('category', selectedCategory)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <div className="sid-header-info">
                    <span className="sid-icon">{category.icon}</span>
                    <div>
                        <h1 className="sid-title">{category.name} Details</h1>
                        <p className="sid-subtitle">AES-256 Encrypted</p>
                    </div>
                </div>
            </header>

            {/* View Mode */}
            {savedData && !editing ? (
                <div className="sid-view">
                    <div className="sid-card">
                        <div className="sid-card-header" style={{ '--cat-color': category.color }}>
                            <span className="sid-card-icon">{category.icon}</span>
                            <span className="sid-card-name">{category.name}</span>
                            <span className="sid-encrypted-badge">🔒 Encrypted</span>
                        </div>
                        <div className="sid-fields">
                            {fields.map(field => {
                                const value = savedData[field.key];
                                if (!value) return null;
                                const isShown = showValues[field.key];
                                return (
                                    <div key={field.key} className="sid-field-row">
                                        <span className="sid-field-label">{field.label}</span>
                                        <div className="sid-field-value-wrap">
                                            <span className={`sid-field-value ${isShown ? '' : 'masked'}`}>
                                                {isShown ? value : maskValue(value)}
                                            </span>
                                            <button className="sid-toggle-btn" onClick={() => toggleShowValue(field.key)} title={isShown ? 'Hide' : 'Show'}>
                                                {isShown ? (
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                                                ) : (
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <button className="sid-edit-btn" onClick={() => setEditing(true)}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        Edit Details
                    </button>
                </div>
            ) : (
                /* Edit / Create Mode */
                <div className="sid-form">
                    <div className="sid-form-card">
                        {fields.length > 0 ? fields.map((field, index) => (
                            <div key={field.key} className="sid-form-field">
                                <label htmlFor={field.key} className="sid-form-label">{field.label}</label>
                                <input
                                    id={field.key}
                                    name={field.key}
                                    type={field.type === 'number' ? 'text' : field.type}
                                    inputMode={field.type === 'number' ? 'numeric' : 'text'}
                                    pattern={field.type === 'number' ? '\\d*' : undefined}
                                    className={`sid-form-input ${errors[field.key] ? 'error' : ''}`}
                                    placeholder={field.placeholder}
                                    maxLength={field.maxLength}
                                    value={formData[field.key] || ''}
                                    onChange={e => handleChange(field, e.target.value)}
                                    autoComplete="off"
                                    autoFocus={index === 0}
                                />
                                {errors[field.key] && (
                                    <span className="sid-field-error">{errors[field.key]}</span>
                                )}
                            </div>
                        )) : (
                            <p className="sid-no-fields">No fields defined for this category.</p>
                        )}
                    </div>

                    <div className="sid-form-actions">
                        {savedData && (
                            <button className="sid-cancel-btn" onClick={() => { setEditing(false); setFormData(savedData); setErrors({}); }}>
                                Cancel
                            </button>
                        )}
                        <button
                            className="sid-save-btn"
                            onClick={handleSave}
                            disabled={saving || isFormInvalid()}
                        >
                            {saving ? 'Encrypting...' : '🔒 Encrypt & Save'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
