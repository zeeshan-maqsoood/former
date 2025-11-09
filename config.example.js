// Frontend Configuration Example
// Copy this file to config.js and update with your values

const CONFIG = {
    // API Configuration
    api: {
        // Local development URL
        localUrl: 'http://localhost:5000',
        
        // Production URL - Update after deploying backend
        productionUrl: 'https://yourusername.pythonanywhere.com',
        
        // Timeout for API requests (milliseconds)
        timeout: 10000,
        
        // Retry configuration
        maxRetries: 3
    },
    
    // Form Configuration
    form: {
        // Validation rules
        validation: {
            minNameLength: 2,
            maxNameLength: 100,
            minAge: 1,
            maxAge: 150
        },
        
        // Auto-hide messages after N milliseconds
        messageTimeout: 5000
    },
    
    // UI Configuration
    ui: {
        // Enable animations
        animations: true,
        
        // Theme colors (optional)
        theme: {
            primary: '#667eea',
            secondary: '#764ba2',
            success: '#10b981',
            error: '#ef4444'
        }
    },
    
    // Feature Flags
    features: {
        // Enable viewing submissions
        viewSubmissions: true,
        
        // Enable API health check
        healthCheck: true,
        
        // Enable real-time validation
        realtimeValidation: true
    }
};

// Auto-detect environment
const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return CONFIG.api.localUrl;
    }
    return CONFIG.api.productionUrl;
};

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
