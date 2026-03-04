const API_BASE_URL = '/employee-crud-app/api';

document.addEventListener('DOMContentLoaded', function() {
    const protectedPages = ['dashboard.html', 'employees.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage)) {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'signin.html';
            return;
        }
        updateUserInfo();
    }

    initializePage();
});

function initializePage() {
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'signin.html') {
        document.getElementById('loginForm')?.addEventListener('submit', login);

        // Check for remembered user
        const rememberedUser = localStorage.getItem('rememberedUser');
        if (rememberedUser) {
            document.getElementById('loginUsername').value = rememberedUser;
            document.getElementById('rememberMe').checked = true;
        }
    } else if (currentPage === 'signup.html') {
        document.getElementById('registerForm')?.addEventListener('submit', register);
        document.getElementById('regPassword')?.addEventListener('input', checkPasswordStrength);
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${getToastIcon(type)}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function getToastIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

function showLoading() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) spinner.style.display = 'flex';
}

function hideLoading() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) spinner.style.display = 'none';
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const icon = event.currentTarget.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function checkPasswordStrength() {
    const password = document.getElementById('regPassword')?.value;
    if (!password) return;

    const bars = [
        document.getElementById('strengthBar1'),
        document.getElementById('strengthBar2'),
        document.getElementById('strengthBar3')
    ];
    const message = document.getElementById('strengthMessage');

    bars.forEach(bar => {
        if (bar) {
            bar.classList.remove('active', 'weak', 'medium', 'strong');
        }
    });

    if (!password) {
        if (message) message.textContent = '';
        return;
    }

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/[0-9]/)) strength++;
    if (password.match(/[^a-zA-Z0-9]/)) strength++;

    // Update bars
    for (let i = 0; i < strength; i++) {
        if (bars[i]) bars[i].classList.add('active');
    }

    if (strength <= 1) {
        if (bars[0]) bars[0].classList.add('weak');
        if (message) {
            message.textContent = 'Weak password';
            message.style.color = '#ef4444';
        }
    } else if (strength <= 2) {
        if (bars[0]) bars[0].classList.add('medium');
        if (bars[1]) bars[1].classList.add('medium');
        if (message) {
            message.textContent = 'Medium password';
            message.style.color = '#f59e0b';
        }
    } else {
        bars.forEach(bar => {
            if (bar) bar.classList.add('strong');
        });
        if (message) {
            message.textContent = 'Strong password';
            message.style.color = '#10b981';
        }
    }
}

async function login(event) {
    event.preventDefault();

    const username = document.getElementById('loginUsername')?.value;
    const password = document.getElementById('loginPassword')?.value;
    const rememberMe = document.getElementById('rememberMe')?.checked;

    if (!username || !password) {
        showToast('Please fill in all fields', 'warning');
        return;
    }

    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        hideLoading();

        if (response.ok) {
            localStorage.setItem('token', data.token);

            localStorage.setItem('username', username);

            if (rememberMe) {
                localStorage.setItem('rememberedUser', username);
            } else {
                localStorage.removeItem('rememberedUser');
            }

            showToast('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showToast(data.error || 'Login failed. Please check your credentials.', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Login error:', error);
        showToast('Connection error. Please try again.', 'error');
    }
}

async function register(event) {
    event.preventDefault();

    const username = document.getElementById('regUsername')?.value;
    const email = document.getElementById('regEmail')?.value;
    const password = document.getElementById('regPassword')?.value;
    const confirmPassword = document.getElementById('regConfirmPassword')?.value;
    const termsAccepted = document.getElementById('termsCheckbox')?.checked;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'warning');
        return;
    }

    if (!termsAccepted) {
        showToast('Please accept the Terms of Service', 'warning');
        return;
    }

    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'warning');
        return;
    }

    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'warning');
        return;
    }

    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();
        hideLoading();

        if (response.ok) {
            showToast('Registration successful! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'signin.html';
            }, 1500);
        } else {
            showToast(data.error || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Registration error:', error);
        showToast('Connection error. Please try again.', 'error');
    }
}

function logout() {
    // Clear all user data
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    // Keep remembered user for convenience

    showToast('Logged out successfully', 'info');
    setTimeout(() => {
        window.location.href = 'signin.html';
    }, 1000);
}

function updateUserInfo() {
    const username = localStorage.getItem('username');
    const userElement = document.getElementById('currentUser');
    const userAvatar = document.getElementById('userAvatar');

    if (userElement) {
        if (username) {
            const displayName = username.charAt(0).toUpperCase() + username.slice(1);
            userElement.textContent = displayName;
        } else {
            userElement.textContent = 'User';
        }
    }

    if (userAvatar && username) {
        const avatarSeed = username.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        const avatarNum = Math.abs(avatarSeed % 70) + 1; // 1-70
        userAvatar.src = `https://randomuser.me/api/portraits/men/${avatarNum}.jpg`;
    }
}

function getUsernameFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));

        return payload.sub || payload.username || payload.name;
    } catch (e) {
        console.error('Error decoding token:', e);
        return null;
    }
}


function fillDemoCredentials() {
    document.getElementById('loginUsername').value = 'admin';
    document.getElementById('loginPassword').value = 'password123';
}

function socialLogin(provider) {
    showToast(`Sign in with ${provider} coming soon!`, 'info');
}

function showForgotPassword() {
    document.getElementById('forgotPasswordModal').style.display = 'block';
}

function closeForgotModal() {
    document.getElementById('forgotPasswordModal').style.display = 'none';
}

function sendResetLink() {
    const email = document.getElementById('resetEmail')?.value;
    if (!email) {
        showToast('Please enter your email', 'warning');
        return;
    }
    showToast('Password reset link sent to your email!', 'success');
    closeForgotModal();
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('active');
}

function handleGlobalSearch(event) {
    const searchTerm = event.target.value;
    // This will be implemented in employees.js
    if (window.location.pathname.includes('employees.html')) {
        window.searchTerm = searchTerm;
        if (typeof filterEmployees === 'function') {
            filterEmployees();
        }
    }
}

function showAnalytics() {
    showToast('Analytics feature coming soon!', 'info');
}

function showSettings() {
    showToast('Settings feature coming soon!', 'info');
}