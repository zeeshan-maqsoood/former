// ===========================
// Configuration
// ===========================

// API Configuration - Update this with your PythonAnywhere URL after deployment
const API_CONFIG = {
    // For local development
    LOCAL_URL: 'http://localhost:5000',
    // For production - Replace with your PythonAnywhere URL
    PRODUCTION_URL: 'https://pythonsfsdfsdfsdfsdfsdf.pythonanywhere.com',
    // Automatically detect environment
    get BASE_URL() {
        // Use production URL if deployed, otherwise use local
        return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
            ? this.LOCAL_URL
            : this.PRODUCTION_URL;
    }
};

// ===========================
// DOM Elements
// ===========================
const elements = {
    form: document.getElementById('submissionForm'),
    formCard: document.getElementById('formCard'),
    submissionsCard: document.getElementById('submissionsCard'),
    
    // Form inputs
    nameInput: document.getElementById('name'),
    emailInput: document.getElementById('email'),
    ageInput: document.getElementById('age'),
    
    // Error messages
    nameError: document.getElementById('nameError'),
    emailError: document.getElementById('emailError'),
    ageError: document.getElementById('ageError'),
    
    // Buttons
    submitBtn: document.getElementById('submitBtn'),
    btnText: document.querySelector('.btn-text'),
    btnLoader: document.querySelector('.btn-loader'),
    viewSubmissionsBtn: document.getElementById('viewSubmissionsBtn'),
    backToFormBtn: document.getElementById('backToFormBtn'),
    
    // Messages
    successMessage: document.getElementById('successMessage'),
    successText: document.getElementById('successText'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    
    // Submissions
    submissionsList: document.getElementById('submissionsList'),
    totalCount: document.getElementById('totalCount'),
    apiStatus: document.getElementById('apiStatus')
};

// ===========================
// Utility Functions
// ===========================

/**
 * Show loading state on submit button
 */
function setLoading(isLoading) {
    if (isLoading) {
        elements.submitBtn.disabled = true;
        elements.btnText.style.display = 'none';
        elements.btnLoader.style.display = 'block';
    } else {
        elements.submitBtn.disabled = false;
        elements.btnText.style.display = 'block';
        elements.btnLoader.style.display = 'none';
    }
}

/**
 * Show success message
 */
function showSuccess(message, data = null) {
    elements.successText.textContent = message;
    if (data) {
        elements.successText.innerHTML = `${message}<br><small>ID: ${data.id} | ${data.timestamp}</small>`;
    }
    elements.successMessage.style.display = 'flex';
    elements.errorMessage.style.display = 'none';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        elements.successMessage.style.display = 'none';
    }, 5000);
}

/**
 * Show error message
 */
function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.style.display = 'flex';
    elements.successMessage.style.display = 'none';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        elements.errorMessage.style.display = 'none';
    }, 5000);
}

/**
 * Show field error
 */
function showFieldError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}Error`);
    const inputElement = document.getElementById(fieldName);
    
    if (errorElement && inputElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        inputElement.classList.add('error');
    }
}

/**
 * Clear field error
 */
function clearFieldError(fieldName) {
    const errorElement = document.getElementById(`${fieldName}Error`);
    const inputElement = document.getElementById(fieldName);
    
    if (errorElement && inputElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('show');
        inputElement.classList.remove('error');
    }
}

/**
 * Clear all field errors
 */
function clearAllErrors() {
    ['name', 'email', 'age'].forEach(clearFieldError);
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Client-side form validation
 */
function validateForm(formData) {
    clearAllErrors();
    let isValid = true;
    
    // Validate name
    if (formData.name.trim().length < 2) {
        showFieldError('name', 'Name must be at least 2 characters long');
        isValid = false;
    }
    
    // Validate email
    if (!isValidEmail(formData.email)) {
        showFieldError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate age
    const age = parseInt(formData.age);
    if (isNaN(age) || age < 1 || age > 150) {
        showFieldError('age', 'Age must be between 1 and 150');
        isValid = false;
    }
    
    return isValid;
}

// ===========================
// API Functions
// ===========================

/**
 * Check API health
 */
async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/api/health`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            elements.apiStatus.textContent = 'Online';
            elements.apiStatus.classList.remove('error');
            return true;
        } else {
            throw new Error('API is not responding');
        }
    } catch (error) {
        elements.apiStatus.textContent = 'Offline';
        elements.apiStatus.classList.add('error');
        console.error('API health check failed:', error);
        return false;
    }
}

/**
 * Submit form data to API
 */
async function submitFormData(formData) {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/api/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to submit form');
        }
        
        return data;
    } catch (error) {
        console.error('Submission error:', error);
        throw error;
    }
}

/**
 * Fetch all submissions
 */
async function fetchSubmissions() {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/api/submissions`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch submissions');
        }
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Fetch submissions error:', error);
        throw error;
    }
}

// ===========================
// Event Handlers
// ===========================

/**
 * Handle form submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    
    // Get form data
    const formData = {
        name: elements.nameInput.value.trim(),
        email: elements.emailInput.value.trim(),
        age: elements.ageInput.value
    };
    
    // Validate form
    if (!validateForm(formData)) {
        return;
    }
    
    // Show loading state
    setLoading(true);
    
    try {
        // Submit form
        const result = await submitFormData(formData);
        
        // Show success message
        showSuccess('Your form has been submitted successfully!', result.data);
        
        // Reset form
        elements.form.reset();
        
        // Scroll to top to show success message
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        showError(error.message || 'Failed to submit form. Please try again.');
    } finally {
        setLoading(false);
    }
}

/**
 * Display submissions in the UI
 */
function displaySubmissions(submissions) {
    elements.totalCount.textContent = submissions.length;
    
    if (submissions.length === 0) {
        elements.submissionsList.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12h6M9 16h6M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9l-7-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>No submissions yet. Be the first to submit!</p>
            </div>
        `;
        return;
    }
    
    // Sort by ID descending (newest first)
    submissions.sort((a, b) => b.id - a.id);
    
    elements.submissionsList.innerHTML = submissions.map(submission => `
        <div class="submission-item">
            <div class="submission-header">
                <span class="submission-id">#${submission.id}</span>
                <span class="submission-timestamp">${formatTimestamp(submission.timestamp)}</span>
            </div>
            <div class="submission-details">
                <div class="submission-field">
                    <span class="field-label">Name</span>
                    <span class="field-value">${escapeHtml(submission.name)}</span>
                </div>
                <div class="submission-field">
                    <span class="field-label">Email</span>
                    <span class="field-value">${escapeHtml(submission.email)}</span>
                </div>
                <div class="submission-field">
                    <span class="field-label">Age</span>
                    <span class="field-value">${submission.age} years</span>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Show submissions view
 */
async function showSubmissions() {
    elements.formCard.style.display = 'none';
    elements.submissionsCard.style.display = 'block';
    elements.submissionsList.innerHTML = '<div class="loading">Loading submissions...</div>';
    
    try {
        const result = await fetchSubmissions();
        displaySubmissions(result.data || []);
    } catch (error) {
        elements.submissionsList.innerHTML = `
            <div class="empty-state">
                <p>Failed to load submissions. Please try again.</p>
            </div>
        `;
    }
}

/**
 * Show form view
 */
function showForm() {
    elements.formCard.style.display = 'block';
    elements.submissionsCard.style.display = 'none';
}

/**
 * Format timestamp for display
 */
function formatTimestamp(timestamp) {
    try {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return timestamp;
    }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===========================
// Input Validation (Real-time)
// ===========================

elements.nameInput.addEventListener('blur', () => {
    if (elements.nameInput.value.trim().length < 2 && elements.nameInput.value.length > 0) {
        showFieldError('name', 'Name must be at least 2 characters long');
    } else {
        clearFieldError('name');
    }
});

elements.emailInput.addEventListener('blur', () => {
    if (!isValidEmail(elements.emailInput.value) && elements.emailInput.value.length > 0) {
        showFieldError('email', 'Please enter a valid email address');
    } else {
        clearFieldError('email');
    }
});

elements.ageInput.addEventListener('blur', () => {
    const age = parseInt(elements.ageInput.value);
    if (elements.ageInput.value && (isNaN(age) || age < 1 || age > 150)) {
        showFieldError('age', 'Age must be between 1 and 150');
    } else {
        clearFieldError('age');
    }
});

// ===========================
// Event Listeners
// ===========================

elements.form.addEventListener('submit', handleFormSubmit);
elements.viewSubmissionsBtn.addEventListener('click', showSubmissions);
elements.backToFormBtn.addEventListener('click', showForm);

// ===========================
// Initialization
// ===========================

/**
 * Initialize the application
 */
async function init() {
    console.log('Initializing Form Submission App...');
    console.log('API Base URL:', API_CONFIG.BASE_URL);
    
    // Check API health
    await checkAPIHealth();
    
    // Show form by default
    showForm();
    
    console.log('App initialized successfully!');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ===========================
// Deployment Configuration
// ===========================

/**
 * Configuration instructions for deployment
 * 
 * After deploying to Cloudflare Pages:
 * 1. Update API_CONFIG.PRODUCTION_URL with your PythonAnywhere URL
 * 2. Commit and push the changes
 * 3. Cloudflare Pages will automatically redeploy
 * 
 * Example:
 * PRODUCTION_URL: 'https://yourusername.pythonanywhere.com'
 */
