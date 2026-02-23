import { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { hashPin } from '../utils/crypto';
import { getMeta, saveMeta, clearVault } from '../utils/storage';
import './Settings.css';

export default function Settings() {
    const { navigate, lock, showNotification } = useVault();
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [changing, setChanging] = useState(false);

    const handleChangePin = async () => {
        if (newPin.length < 4) {
            showNotification('PIN must be at least 4 digits', 'error');
            return;
        }
        if (newPin !== confirmPin) {
            showNotification('New PINs do not match', 'error');
            return;
        }

        setChanging(true);
        try {
            const storedHash = await getMeta('pinHash');
            const currentHash = await hashPin(currentPin);

            if (storedHash !== currentHash) {
                showNotification('Current PIN is wrong', 'error');
                setChanging(false);
                return;
            }

            const newHash = await hashPin(newPin);
            await saveMeta('pinHash', newHash);
            showNotification('PIN changed! Please re-login.', 'success');
            setCurrentPin('');
            setNewPin('');
            setConfirmPin('');
            lock();
        } catch (err) {
            showNotification('Failed to change PIN', 'error');
        }
        setChanging(false);
    };

    const handleResetVault = async () => {
        const confirmed = confirm(
            'WARNING: This will permanently delete ALL stored documents and reset your vault. This action CANNOT be undone.\n\nAre you absolutely sure?'
        );
        if (!confirmed) return;

        const doubleConfirm = confirm('Last chance! All data will be lost forever. Continue?');
        if (!doubleConfirm) return;

        try {
            await clearVault();
            showNotification('Vault has been reset', 'success');
            lock();
        } catch (err) {
            showNotification('Failed to reset vault', 'error');
        }
    };

    return (
        <div className="settings-page">
            <header className="settings-header">
                <button className="back-btn" onClick={() => navigate('dashboard')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <h1 className="settings-title">Settings</h1>
            </header>

            {/* Security Info */}
            <div className="settings-card">
                <h2 className="settings-card-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    Security Status
                </h2>
                <div className="security-grid">
                    <div className="security-item">
                        <span className="security-badge success">✓</span>
                        <span>AES-256-GCM Encryption</span>
                    </div>
                    <div className="security-item">
                        <span className="security-badge success">✓</span>
                        <span>PBKDF2 Key Derivation</span>
                    </div>
                    <div className="security-item">
                        <span className="security-badge success">✓</span>
                        <span>100% Client-Side</span>
                    </div>
                    <div className="security-item">
                        <span className="security-badge success">✓</span>
                        <span>No Cloud Upload</span>
                    </div>
                </div>
            </div>

            {/* Change PIN */}
            <div className="settings-card">
                <h2 className="settings-card-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    Change PIN
                </h2>
                <div className="settings-form">
                    <input
                        type="password"
                        placeholder="Current PIN"
                        value={currentPin}
                        onChange={e => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="settings-input"
                    />
                    <input
                        type="password"
                        placeholder="New PIN (4-6 digits)"
                        value={newPin}
                        onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="settings-input"
                    />
                    <input
                        type="password"
                        placeholder="Confirm New PIN"
                        value={confirmPin}
                        onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="settings-input"
                    />
                    <button
                        className="settings-btn-primary"
                        onClick={handleChangePin}
                        disabled={changing || !currentPin || !newPin || !confirmPin}
                    >
                        {changing ? 'Changing...' : 'Change PIN'}
                    </button>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="settings-card danger-card">
                <h2 className="settings-card-title danger-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    Danger Zone
                </h2>
                <p className="danger-text">
                    Resetting the vault will permanently delete all stored documents and settings.
                </p>
                <button className="settings-btn-danger" onClick={handleResetVault}>
                    Reset Entire Vault
                </button>
            </div>

            <p className="settings-footer">
                Secure Digital Vault v1.0.0 • Built with ❤️ and AES-256
            </p>
        </div>
    );
}
