import { createContext, useContext, useState, useCallback } from 'react';
import { hashPin } from '../utils/crypto';
import { getMeta, saveMeta } from '../utils/storage';

const VaultContext = createContext(null);

export function VaultProvider({ children }) {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [isSetup, setIsSetup] = useState(null); // null = loading
    const [pin, setPin] = useState('');
    const [currentPage, setCurrentPage] = useState('lock');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [notification, setNotification] = useState(null);

    const showNotification = useCallback((message, type = 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    }, []);

    const checkSetup = useCallback(async () => {
        const pinHash = await getMeta('pinHash');
        setIsSetup(!!pinHash);
        return !!pinHash;
    }, []);

    const setupVault = useCallback(async (newPin) => {
        const hash = await hashPin(newPin);
        await saveMeta('pinHash', hash);
        setPin(newPin);
        setIsSetup(true);
        setIsUnlocked(true);
        setCurrentPage('dashboard');
        showNotification('Vault created successfully!', 'success');
    }, [showNotification]);

    const unlock = useCallback(async (enteredPin) => {
        const storedHash = await getMeta('pinHash');
        const enteredHash = await hashPin(enteredPin);

        if (storedHash === enteredHash) {
            setPin(enteredPin);
            setIsUnlocked(true);
            setCurrentPage('dashboard');
            showNotification('Vault unlocked!', 'success');
            return true;
        }
        showNotification('Wrong PIN. Try again.', 'error');
        return false;
    }, [showNotification]);

    const lock = useCallback(() => {
        setPin('');
        setIsUnlocked(false);
        setCurrentPage('lock');
        setSelectedCategory(null);
    }, []);

    const navigate = useCallback((page, category = null) => {
        setCurrentPage(page);
        if (category !== undefined) setSelectedCategory(category);
    }, []);

    return (
        <VaultContext.Provider
            value={{
                isUnlocked,
                isSetup,
                pin,
                currentPage,
                selectedCategory,
                notification,
                checkSetup,
                setupVault,
                unlock,
                lock,
                navigate,
                showNotification,
            }}
        >
            {children}
        </VaultContext.Provider>
    );
}

export function useVault() {
    const ctx = useContext(VaultContext);
    if (!ctx) throw new Error('useVault must be used within VaultProvider');
    return ctx;
}
