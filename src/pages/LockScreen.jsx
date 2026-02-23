import { useState, useEffect, useRef } from 'react';
import { useVault } from '../context/VaultContext';
import './LockScreen.css';

export default function LockScreen() {
    const { isSetup, checkSetup, setupVault, unlock } = useVault();
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [step, setStep] = useState('enter'); // enter | confirm (for setup)
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [animate, setAnimate] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        checkSetup();
        setAnimate(true);
    }, [checkSetup]);

    useEffect(() => {
        inputRef.current?.focus();
    }, [step]);

    const handleSubmit = async () => {
        if (pin.length < 4) {
            setError('PIN must be at least 4 digits');
            return;
        }

        setLoading(true);
        setError('');

        if (isSetup === false) {
            // First time — setup flow
            if (step === 'enter') {
                setConfirmPin(pin);
                setPin('');
                setStep('confirm');
                setLoading(false);
                return;
            }

            if (pin !== confirmPin) {
                setError('PINs do not match. Try again.');
                setPin('');
                setStep('enter');
                setLoading(false);
                return;
            }

            await setupVault(pin);
        } else {
            // Existing vault — unlock
            const success = await unlock(pin);
            if (!success) {
                setError('Wrong PIN');
                setPin('');
            }
        }
        setLoading(false);
    };

    const handleKeyPress = (digit) => {
        if (pin.length < 6) {
            setPin(prev => prev + digit);
            setError('');
        }
    };

    const handleBackspace = () => {
        setPin(prev => prev.slice(0, -1));
    };

    const handleClear = () => {
        setPin('');
        setError('');
    };

    useEffect(() => {
        if (pin.length === 6) {
            handleSubmit();
        }
    }, [pin]);

    if (isSetup === null) {
        return (
            <div className="lock-screen">
                <div className="lock-loading">
                    <div className="vault-spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="lock-screen">
            <div className="lock-bg-orbs">
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
                <div className="orb orb-3"></div>
            </div>

            <div className={`lock-container ${animate ? 'animate-in' : ''}`}>
                <div className="lock-icon-wrapper">
                    <div className="lock-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    </div>
                    <div className="lock-pulse"></div>
                </div>

                <h1 className="lock-title">Secure Digital Vault</h1>
                <p className="lock-subtitle">
                    {isSetup === false
                        ? step === 'enter'
                            ? 'Create a PIN to secure your vault'
                            : 'Confirm your PIN'
                        : 'Enter your PIN to unlock'}
                </p>

                <div className="pin-dots">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className={`pin-dot ${i < pin.length ? 'filled' : ''} ${error ? 'error' : ''}`}
                        />
                    ))}
                </div>

                {error && <p className="pin-error">{error}</p>}

                <div className="pin-pad">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
                        <button
                            key={digit}
                            className="pin-btn"
                            onClick={() => handleKeyPress(String(digit))}
                            disabled={loading}
                        >
                            {digit}
                        </button>
                    ))}
                    <button className="pin-btn pin-btn-action" onClick={handleClear} disabled={loading}>
                        C
                    </button>
                    <button
                        className="pin-btn"
                        onClick={() => handleKeyPress('0')}
                        disabled={loading}
                    >
                        0
                    </button>
                    <button className="pin-btn pin-btn-action" onClick={handleBackspace} disabled={loading}>
                        ←
                    </button>
                </div>

                {pin.length >= 4 && (
                    <button className="unlock-btn" onClick={handleSubmit} disabled={loading}>
                        {loading ? (
                            <span className="btn-spinner"></span>
                        ) : isSetup === false ? (
                            step === 'enter' ? 'Continue' : 'Create Vault'
                        ) : (
                            'Unlock'
                        )}
                    </button>
                )}

                <p className="lock-footer">
                    🔒 AES-256 Encrypted • 100% Offline
                </p>
            </div>
        </div>
    );
}
