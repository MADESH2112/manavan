/**
 * ResumeAI - Frontend Application Logic
 * Handles Authentication, UI Interactions, and API Communication
 */

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const signInTab = document.getElementById('signInTab');
    const createAccountTab = document.getElementById('createAccountTab');
    const authForm = document.getElementById('authForm');
    const nameGroup = document.getElementById('nameGroup');
    const submitBtn = authForm.querySelector('.submit-btn');
    const formTitle = document.querySelector('.auth-header h2');
    const formSubtitle = document.querySelector('.auth-header p');
    const inputs = authForm.querySelectorAll('input');

    let isSignUp = false;

    // ===========================
    // Notification System
    // ===========================
    function showNotification(message, type = 'info') {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) existingNotification.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            borderRadius: '12px',
            fontWeight: '600',
            fontSize: '14px',
            zIndex: '10000',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
            animation: 'slideInRight 0.3s ease-out',
            maxWidth: '400px',
            fontFamily: "'Inter', sans-serif"
        });

        const colors = {
            success: { bg: '#10B981', text: '#FFFFFF' },
            error: { bg: '#EF4444', text: '#FFFFFF' },
            info: { bg: '#1E5EFF', text: '#FFFFFF' },
            warning: { bg: '#F59E0B', text: '#FFFFFF' }
        };

        const color = colors[type] || colors.info;
        notification.style.backgroundColor = color.bg;
        notification.style.color = color.text;

        document.body.appendChild(notification);

        if (!document.querySelector('#notification-animations')) {
            const style = document.createElement('style');
            style.id = 'notification-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(400px); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    // ===========================
    // Tab Switching Logic
    // ===========================
    function switchTab(signup) {
        isSignUp = signup;
        if (isSignUp) {
            createAccountTab.classList.add('active');
            signInTab.classList.remove('active');
            nameGroup.style.display = 'block';
            nameGroup.style.animation = 'fadeIn 0.4s ease-out';
            nameGroup.querySelector('input').setAttribute('required', 'true');
            submitBtn.innerHTML = 'Create Account <span>→</span>';
            formTitle.textContent = 'Create Account';
            formSubtitle.textContent = 'Join thousands of professionals today.';
        } else {
            signInTab.classList.add('active');
            createAccountTab.classList.remove('active');
            nameGroup.style.display = 'none';
            nameGroup.querySelector('input').removeAttribute('required');
            submitBtn.innerHTML = 'Get Started <span>→</span>';
            formTitle.textContent = 'Welcome Back';
            formSubtitle.textContent = 'Enter your details to manage your professional profile.';
        }
    }

    signInTab.addEventListener('click', () => switchTab(false));
    createAccountTab.addEventListener('click', () => switchTab(true));

    // ===========================
    // Input Validation & Effects
    // ===========================
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.style.borderColor = '#1E5EFF';
            input.style.boxShadow = '0 0 0 4px rgba(30, 94, 255, 0.1)';
        });

        input.addEventListener('blur', () => {
            input.style.borderColor = '#E0E0E0';
            input.style.boxShadow = 'none';
        });

        // Real-time validation
        input.addEventListener('input', () => {
            if (input.type === 'email' && input.value) {
                const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
                input.style.borderColor = isValid ? '#10B981' : '#EF4444';
            }
            if (input.type === 'password' && input.value) {
                input.style.borderColor = input.value.length >= 8 ? '#10B981' : '#F59E0B';
            }
        });
    });

    // ===========================
    // API Communication
    // ===========================
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const name = isSignUp ? document.getElementById('name').value : null;

        // Basic client-side check
        if (isSignUp && password.length < 8) {
            showNotification('Password must be at least 8 characters long', 'warning');
            return;
        }

        const endpoint = isSignUp ? '/api/signup' : '/api/login';
        const payload = isSignUp ? { email, password, name } : { email, password };

        let response = null; // Declare response in outer scope

        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="loader"></span> Processing...';

            let data;
            if (isSignUp) {
                data = await api.signup(name, email, password);
                showNotification(data.message, 'success');
                setTimeout(() => {
                    switchTab(false);
                    document.getElementById('email').value = email;
                }, 1500);
                document.getElementById('password').value = '';
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Create Account <span>→</span>';
            } else {
                data = await api.login(email, password);
                showNotification('Sign in successful!', 'success');
                localStorage.setItem('user', JSON.stringify(data.user));
                submitBtn.innerHTML = 'Success! Redirecting...';
                submitBtn.style.background = '#10B981';
                // Pass user data via URL hash as fallback (file:// protocol fix)
                const userHash = encodeURIComponent(JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = 'dashboard.html#user=' + userHash;
                }, 1000);
            }
        } catch (error) {
            console.error('API error:', error);
            showNotification(error.message || 'Connection to server failed', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = isSignUp ? 'Create Account <span>→</span>' : 'Get Started <span>→</span>';
        }
    });

    console.log('%c🚀 ResumeAI Frontend Connected', 'color: #1E5EFF; font-weight: bold; font-size: 14px;');
});
