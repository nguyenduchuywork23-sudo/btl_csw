// assets/js/auth.js

const AUTH_KEY = 'BLOOMSHOP_USERS';
const SESSION_KEY = 'BLOOMSHOP_SESSION';

// Default admin account
function initDefaultUser() {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY)) || [];
    if (users.length === 0) {
        users.push({
            fullname: 'Admin BloomShop',
            username: 'admin',
            password: 'admin123',
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    }
}

// Check if logged in
function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) !== null || localStorage.getItem(SESSION_KEY) !== null;
}

// Get current user
function getCurrentUser() {
    const session = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
}

// Logout
function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
}

// Protect pages - redirect to login if not authenticated
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ---- Login Page Logic ----
document.addEventListener('DOMContentLoaded', () => {
    initDefaultUser();

    // If already logged in and on login page, redirect
    const isLoginPage = document.getElementById('login-form');
    if (isLoginPage && isLoggedIn()) {
        window.location.href = 'index.html';
        return;
    }

    // Toggle between Login / Register
    const showRegisterBtn = document.getElementById('show-register');
    const showLoginBtn = document.getElementById('show-login');
    const loginSection = document.getElementById('login-form-section');
    const registerSection = document.getElementById('register-form-section');
    const card = document.getElementById('login-card');

    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
        });
    }
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        });
    }

    // Toggle password visibility
    function setupToggle(toggleId, inputId) {
        const btn = document.getElementById(toggleId);
        const input = document.getElementById(inputId);
        if (btn && input) {
            btn.addEventListener('click', () => {
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                btn.querySelector('i').className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
            });
        }
    }
    setupToggle('toggle-login-pw', 'login-password');
    setupToggle('toggle-reg-pw', 'reg-password');

    // ---- Login Handler ----
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            const rememberMe = document.getElementById('remember-me').checked;
            const errorDiv = document.getElementById('login-error');
            const errorText = document.getElementById('login-error-text');

            if (!username || !password) {
                showError(errorDiv, errorText, 'Vui lòng nhập đầy đủ thông tin.');
                return;
            }

            const users = JSON.parse(localStorage.getItem(AUTH_KEY)) || [];
            const user = users.find(u => u.username === username && u.password === password);

            if (!user) {
                showError(errorDiv, errorText, 'Tên đăng nhập hoặc mật khẩu không đúng.');
                return;
            }

            // Save session
            const sessionData = JSON.stringify({ fullname: user.fullname, username: user.username });
            if (rememberMe) {
                localStorage.setItem(SESSION_KEY, sessionData);
            } else {
                sessionStorage.setItem(SESSION_KEY, sessionData);
            }

            window.location.href = 'index.html';
        });
    }

    // ---- Register Handler ----
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullname = document.getElementById('reg-fullname').value.trim();
            const username = document.getElementById('reg-username').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirm = document.getElementById('reg-confirm').value;
            const errorDiv = document.getElementById('register-error');
            const errorText = document.getElementById('register-error-text');

            if (!fullname || !username || !password || !confirm) {
                showError(errorDiv, errorText, 'Vui lòng nhập đầy đủ thông tin.');
                return;
            }
            if (username.length < 3) {
                showError(errorDiv, errorText, 'Tên đăng nhập phải có ít nhất 3 ký tự.');
                return;
            }
            if (password.length < 6) {
                showError(errorDiv, errorText, 'Mật khẩu phải có ít nhất 6 ký tự.');
                return;
            }
            if (password !== confirm) {
                showError(errorDiv, errorText, 'Mật khẩu xác nhận không khớp.');
                return;
            }

            const users = JSON.parse(localStorage.getItem(AUTH_KEY)) || [];
            if (users.find(u => u.username === username)) {
                showError(errorDiv, errorText, 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.');
                return;
            }

            users.push({
                fullname: fullname,
                username: username,
                password: password,
                createdAt: new Date().toISOString()
            });
            localStorage.setItem(AUTH_KEY, JSON.stringify(users));

            // Auto login after register
            const sessionData = JSON.stringify({ fullname: fullname, username: username });
            sessionStorage.setItem(SESSION_KEY, sessionData);
            window.location.href = 'index.html';
        });
    }

    function showError(div, textEl, msg) {
        div.classList.remove('d-none');
        textEl.textContent = msg;
        const card = document.getElementById('login-card');
        card.classList.add('error-shake');
        setTimeout(() => card.classList.remove('error-shake'), 500);
    }
});
