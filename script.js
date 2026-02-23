/**
 * ResumeAI - Frontend Application Logic (Multi-form version)
 */

document.addEventListener('DOMContentLoaded', () => {
    // ===========================
    // Tab Switching Functionality
    // ===========================
    const tabButtons = document.querySelectorAll('.tab-button');
    const formContainers = document.querySelectorAll('.form-container');
    const welcomeTitle = document.querySelector('.welcome-title');
    const welcomeSubtitle = document.querySelector('.welcome-subtitle');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            tabButtons.forEach(btn => btn.classList.remove('active'));
            formContainers.forEach(form => form.classList.remove('active'));

            button.classList.add('active');
            const targetForm = document.getElementById(`${targetTab}-form`);
            if (targetForm) {
                targetForm.classList.add('active');
            }

            // Update text based on tab
            if (targetTab === 'signup') {
                welcomeTitle.textContent = 'Create Account';
                welcomeSubtitle.textContent = 'Join thousands of professionals today.';
            } else {
                welcomeTitle.textContent = 'Welcome Back';
                welcomeSubtitle.textContent = 'Enter your details to manage your professional profile.';
            }
        });
    });

    // ===========================
    // Password Toggle Functionality
    // ===========================
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', () => {
            const passwordInput = button.previousElementSibling;
            const eyeIcon = button.querySelector('svg');

            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                button.style.color = '#1E5EFF';
            } else {
                passwordInput.type = 'password';
                button.style.color = 'currentColor';
            }
        });
    });

    // ===========================
    // Notification System
    // ===========================
    function showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span>${message}</span>
            </div>
        `;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            borderRadius: '12px',
            backgroundColor: type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#1E5EFF',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            animation: 'slideIn 0.3s ease-out',
            fontFamily: 'Inter, sans-serif'
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // ===========================
    // Backend Integration
    // ===========================
    const signinForm = document.getElementById('signin');
    const signupForm = document.getElementById('signup');

    if (signinForm) {
        signinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(signinForm);
            const email = formData.get('email');
            const password = formData.get('password');

            const btn = signinForm.querySelector('.submit-button');
            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = 'Connecting...';

            let response = null; // Fix: Declare in outer scope

            try {
                const data = await api.login(email, password);
                showNotification('Sign in successful!', 'success');
                localStorage.setItem('user', JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } catch (error) {
                showNotification(error.message || 'Invalid credentials', 'error');
                btn.disabled = false;
                btn.innerHTML = originalText;
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(signupForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const password = formData.get('password');

            const btn = signupForm.querySelector('.submit-button');
            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = 'Creating Account...';

            try {
                const data = await api.signup(name, email, password);
                showNotification('Account created successfully!', 'success');
                setTimeout(() => {
                    document.querySelector('[data-tab="signin"]').click();
                    document.getElementById('signin-email').value = email;
                }, 1000);
                btn.disabled = false;
                btn.innerHTML = originalText;
            } catch (error) {
                showNotification(error.message || 'Signup failed', 'error');
                btn.disabled = false;
                btn.innerHTML = originalText;
            }
        });
    }

    // Add CSS for slideIn animation if it doesn't exist
    if (!document.getElementById('anim-styles')) {
        const style = document.createElement('style');
        style.id = 'anim-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
});
