class MainApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupMobileMenu();
        this.checkAuthState();
        this.setupAnimations();
    }

    setupMobileMenu() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            navMenu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });
        }
    }

    checkAuthState() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        const navMenu = document.getElementById('navMenu');

        if (currentUser && navMenu) {
            if (currentUser.isAdmin) {
                navMenu.innerHTML = `
                    <a href="admin.html" class="nav-link">Панель администратора</a>
                    <a href="index.html" class="nav-link">Главная</a>
                    <button onclick="mainApp.logout()" class="btn-outline">Выйти</button>
                `;
            } else {
                navMenu.innerHTML = `
                    <a href="applications.html" class="nav-link">Мои заявки</a>
                    <a href="create-application.html" class="nav-link btn-primary">Новая заявка</a>
                    <a href="index.html" class="nav-link">Главная</a>
                    <button onclick="mainApp.logout()" class="btn-outline">Выйти</button>
                `;
            }
        }
    }

    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    setupAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.feature-card, .course-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }

    static formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            timeZone: 'Europe/Moscow'
        };
        return new Date(dateString).toLocaleDateString('ru-RU', options);
    }

    static validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    static showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideInUp 0.3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutDown 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(100%);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideOutDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(100%);
        }
    }
`;
document.head.appendChild(toastStyles);

const mainApp = new MainApp();

window.formatPhone = function(phone) {
    return phone.replace(/(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/, '$1($2)$3-$4-$5');
};

window.validateRussianPhone = function(phone) {
    const regex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
    return regex.test(phone);
};