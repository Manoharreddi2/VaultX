// Document categories for the vault
export const CATEGORIES = [
    {
        id: 'aadhaar',
        name: 'Aadhaar Card',
        icon: '🪪',
        color: '#ffffff',
        description: 'Aadhaar card and related documents',
        fields: [
            { key: 'number', label: 'Aadhaar Number', placeholder: '12-digit number', type: 'number', pattern: '^\\d{12}$', maxLength: 12, errorMsg: 'Aadhaar must be exactly 12 digits (Enter only numbers)' },
            { key: 'name', label: 'Name on Aadhaar', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'pan',
        name: 'PAN Card',
        icon: '💳',
        color: '#f0f0f0',
        description: 'PAN card and tax documents',
        fields: [
            { key: 'panNumber', label: 'PAN Number', placeholder: 'ABCDE1234F', type: 'text', pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$', maxLength: 10, errorMsg: 'Invalid PAN format (e.g., ABCDE1234F)' },
            { key: 'name', label: 'Name on PAN', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'passport',
        name: 'Passport',
        icon: '🛂',
        color: '#e0e0e0',
        description: 'Passport and visa documents',
        fields: [
            { key: 'passportNumber', label: 'Passport Number', placeholder: 'A1234567', type: 'text', pattern: '^[A-Z]{1}[0-9]{7}$', maxLength: 8, errorMsg: 'Invalid Passport format (e.g., A1234567)' },
            { key: 'name', label: 'Name on Passport', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'driving',
        name: 'Driving License',
        icon: '🚗',
        color: '#d0d0d0',
        description: 'Driving license and vehicle documents',
        fields: [
            { key: 'dlNumber', label: 'Driving Licence Number', placeholder: 'DL0120230000001', type: 'text', pattern: '^[A-Z]{2}[0-9]{2}[0-9]{4}[0-9]{7}$', maxLength: 15, errorMsg: 'Invalid DL format (e.g., DL0120230000012)' },
            { key: 'name', label: 'Name on DL', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'certificates',
        name: 'Certificates',
        icon: '📜',
        color: '#c0c0c0',
        description: 'Educational and professional certificates',
        fields: [
            { key: 'number', label: 'Certificate Number', placeholder: 'Enter reg/roll number', type: 'text' },
            { key: 'name', label: 'Name on Certificate', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'bank',
        name: 'Bank Documents',
        icon: '🏦',
        color: '#b0b0b0',
        description: 'Bank statements and financial documents',
        fields: [
            { key: 'number', label: 'Account Number', placeholder: 'Enter account number', type: 'number', pattern: '^\\d+$', errorMsg: 'Account number must be numeric' },
            { key: 'name', label: 'Account Holder Name', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'insurance',
        name: 'Insurance',
        icon: '🛡️',
        color: '#a0a0a0',
        description: 'Insurance policies and claims',
        fields: [
            { key: 'number', label: 'Policy Number', placeholder: 'Enter policy number', type: 'text' },
            { key: 'name', label: 'Insured Name', placeholder: 'Full name', type: 'text' },
        ],
    },
    {
        id: 'other',
        name: 'Other Documents',
        icon: '📁',
        color: '#909090',
        description: 'Miscellaneous private documents',
        fields: [
            { key: 'number', label: 'ID Number', placeholder: 'ID / Reference number', type: 'text' },
            { key: 'name', label: 'Document Title', placeholder: 'Name of document', type: 'text' },
        ],
    },
];

export function getCategoryById(id) {
    return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Generate unique document ID
export function generateId() {
    return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Format file size
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Format date
export function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

// Get file type icon
export function getFileIcon(mimeType) {
    if (mimeType?.startsWith('image/')) return '🖼️';
    if (mimeType === 'application/pdf') return '📄';
    if (mimeType?.includes('word') || mimeType?.includes('document')) return '📝';
    if (mimeType?.includes('sheet') || mimeType?.includes('excel')) return '📊';
    return '📎';
}
