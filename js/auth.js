class AuthValidator {
    static validateLogin(login) {
        const regex = /^[A-Za-z0-9]{6,}$/;
        return regex.test(login);
    }

    static validatePassword(password) {
        return password.length >= 8;
    }

    static validateFullName(fullName) {
        const regex = /^[А-Яа-яЁё\s]+$/;
        return regex.test(fullName) && fullName.split(' ').length === 3;
    }

    static validatePhone(phone) {
        const regex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
        return regex.test(phone);
    }

    static validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
}

class RegistrationForm {
    constructor() {
        this.form = document.getElementById('registerForm');
        this.init();
    }

    init() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
        this.setupRealTimeValidation();
    }

    setupRealTimeValidation() {
        const inputs = this.form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', this.validateField.bind(this));
            input.addEventListener('input', this.clearError.bind(this));
        });
    }

    validateField(e) {
        const field = e.target;
        const errorElement = document.getElementById(field.name + 'Error');
        
        let isValid = true;
        let message = '';

        switch (field.name) {
            case 'login':
                isValid = AuthValidator.validateLogin(field.value);
                message = 'Логин должен содержать только латиницу и цифры (мин. 6 символов)';
                break;
            case 'password':
                isValid = AuthValidator.validatePassword(field.value);
                message = 'Пароль должен содержать минимум 8 символов';
                break;
            case 'fullName':
                isValid = AuthValidator.validateFullName(field.value);
                message = 'Введите ФИО кириллицей (например: Иванов Иван Иванович)';
                break;
            case 'phone':
                isValid = AuthValidator.validatePhone(field.value);
                message = 'Формат: 8(XXX)XXX-XX-XX';
                break;
            case 'email':
                isValid = AuthValidator.validateEmail(field.value);
                message = 'Введите корректный email';
                break;
        }

        this.showError(errorElement, isValid, message);
        return isValid;
    }

    clearError(e) {
        const errorElement = document.getElementById(e.target.name + 'Error');
        this.hideError(errorElement);
    }

    showError(errorElement, isValid, message) {
        if (!isValid) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        } else {
            this.hideError(errorElement);
        }
    }

    hideError(errorElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('show');
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData);
        
        let isFormValid = true;
        for (const [field, value] of Object.entries(data)) {
            const input = this.form.querySelector(`[name="${field}"]`);
            const errorElement = document.getElementById(field + 'Error');
            
            if (!this.validateField({ target: input })) {
                isFormValid = false;
            }
        }

        if (!isFormValid) {
            this.showMessage('Пожалуйста, исправьте ошибки в форме', 'error');
            return;
        }

        if (await this.isLoginExists(data.login)) {
            this.showError(document.getElementById('loginError'), false, 'Этот логин уже занят');
            return;
        }

        if (this.saveUser(data)) {
            this.showMessage('Регистрация успешна! Перенаправляем на страницу входа...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    }

    async isLoginExists(login) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        return users.some(user => user.login === login);
    }

    saveUser(userData) {
        try {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            users.push({
                ...userData,
                id: Date.now(),
                createdAt: new Date().toISOString()
            });
            localStorage.setItem('users', JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Ошибка сохранения пользователя:', error);
            return false;
        }
    }

    showMessage(text, type) {
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const message = document.createElement('div');
        message.className = `form-message ${type === 'success' ? 'success-message' : 'error-message'}`;
        message.textContent = text;
        
        this.form.insertBefore(message, this.form.firstChild);
        
        if (type === 'success') {
            setTimeout(() => message.remove(), 3000);
        }
    }
}

class LoginForm {
    constructor() {
        this.form = document.getElementById('loginForm');
        if (this.form) {
            this.init();
        }
    }

    init() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData);

        if (data.login === 'Admin' && data.password === 'KorokNET') {
            localStorage.setItem('currentUser', JSON.stringify({ 
                login: 'Admin', 
                isAdmin: true 
            }));
            window.location.href = 'admin.html';
            return;
        }

        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.login === data.login && u.password === data.password);

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'applications.html';
        } else {
            this.showMessage('Неверный логин или пароль', 'error');
        }
    }

    showMessage(text, type) {
        const message = document.createElement('div');
        message.className = `form-message ${type === 'success' ? 'success-message' : 'error-message'}`;
        message.textContent = text;
        
        const existingMessage = this.form.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        this.form.insertBefore(message, this.form.firstChild);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('registerForm')) {
        new RegistrationForm();
    }
    
    if (document.getElementById('loginForm')) {
        new LoginForm();
    }

    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0) {
                value = value.match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
                e.target.value = !value[2] ? value[1] : value[1] + '(' + value[2] + ')' + value[3] + (value[4] ? '-' + value[4] : '') + (value[5] ? '-' + value[5] : '');
            }
        });
    }
});