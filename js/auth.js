/**
 * Medical Management System - Authentication Logic
 */

const Auth = {
    login: function (username, password) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            // Store session
            const sessionData = {
                id: user.id,
                username: user.username,
                role: user.role,
                name: user.name,
                loginTime: new Date().getTime()
            };
            localStorage.setItem('medAuth', JSON.stringify(sessionData));
            return true;
        }
        return false;
    },

    logout: function () {
        localStorage.removeItem('medAuth');
        window.location.href = 'login.html';
    },

    getCurrentUser: function () {
        const authData = localStorage.getItem('medAuth');
        return authData ? JSON.parse(authData) : null;
    },

    isAuthenticated: function () {
        return this.getCurrentUser() !== null;
    },

    protectRoute: function () {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    },

    redirectIfLoggedIn: function () {
        if (this.isAuthenticated()) {
            window.location.href = 'index.html';
        }
    }
};
