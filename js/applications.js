class ApplicationManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        
        if (document.getElementById('applicationsList')) {
            this.loadUserApplications();
        }
        
        if (document.getElementById('applicationForm')) {
            this.setupApplicationForm();
        }
    }

    checkAuth() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        const welcomeElement = document.getElementById('userWelcome');
        if (welcomeElement) {
            welcomeElement.textContent = `Добро пожаловать, ${this.currentUser.fullName || this.currentUser.login}!`;
        }
    }

    setupEventListeners() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            });
        }

        this.setupReviewModal();
    }

    loadUserApplications() {
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const userApplications = applications.filter(app => app.userId === this.currentUser.id);
        
        const applicationsList = document.getElementById('applicationsList');
        const noApplications = document.getElementById('noApplications');

        if (userApplications.length === 0) {
            applicationsList.style.display = 'none';
            noApplications.style.display = 'block';
            return;
        }

        applicationsList.innerHTML = userApplications.map(app => this.createApplicationCard(app)).join('');
        noApplications.style.display = 'none';
    }

    createApplicationCard(application) {
        const statusClass = this.getStatusClass(application.status);
        const canReview = application.status === 'Обучение завершено' && !application.hasReview;
        
        return `
            <div class="application-card" data-id="${application.id}">
                <div class="application-header">
                    <h3>${application.courseName}</h3>
                    <span class="status-badge ${statusClass}">${application.status}</span>
                </div>
                
                <div class="application-details">
                    <div class="detail-item">
                        <span class="detail-label">Дата подачи:</span>
                        <span class="detail-value">${new Date(application.createdAt).toLocaleDateString('ru-RU')}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Начало обучения:</span>
                        <span class="detail-value">${application.startDate}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Способ оплаты:</span>
                        <span class="detail-value">${application.paymentMethod}</span>
                    </div>
                </div>

                ${application.review ? `
                    <div class="application-review">
                        <div class="review-header">
                            <span class="review-rating">${'★'.repeat(application.review.rating)}${'☆'.repeat(5-application.review.rating)}</span>
                            <small>${new Date(application.review.createdAt).toLocaleDateString('ru-RU')}</small>
                        </div>
                        <p class="review-text">${application.review.text}</p>
                    </div>
                ` : ''}

                ${canReview ? `
                    <div class="application-actions">
                        <button class="btn-primary btn-small" onclick="appManager.openReviewModal(${application.id})">
                            Оставить отзыв
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }

    getStatusClass(status) {
        const statusClasses = {
            'Новая': 'status-new',
            'Идет обучение': 'status-in-progress',
            'Обучение завершено': 'status-completed'
        };
        return statusClasses[status] || 'status-new';
    }

    setupApplicationForm() {
        const form = document.getElementById('applicationForm');
        const successModal = document.getElementById('successModal');
        const createAnotherBtn = document.getElementById('createAnother');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createApplication(new FormData(form));
        });

        createAnotherBtn.addEventListener('click', () => {
            successModal.style.display = 'none';
            form.reset();
        });

        const dateInput = document.getElementById('startDate');
        dateInput.addEventListener('input', this.formatDateInput);
    }

    formatDateInput(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '.' + value.substring(2);
        }
        if (value.length >= 5) {
            value = value.substring(0, 5) + '.' + value.substring(5, 9);
        }
        e.target.value = value;
    }

    createApplication(formData) {
        const application = {
            id: Date.now(),
            userId: this.currentUser.id,
            courseName: formData.get('courseName'),
            startDate: formData.get('startDate'),
            paymentMethod: formData.get('paymentMethod'),
            status: 'Новая',
            createdAt: new Date().toISOString(),
            hasReview: false
        };

        if (!this.validateDate(application.startDate)) {
            this.showMessage('Пожалуйста, введите корректную дату в формате ДД.ММ.ГГГГ', 'error');
            return;
        }

        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        applications.push(application);
        localStorage.setItem('applications', JSON.stringify(applications));

        document.getElementById('successModal').style.display = 'block';
    }

    validateDate(dateString) {
        const regex = /^\d{2}\.\d{2}\.\d{4}$/;
        if (!regex.test(dateString)) return false;

        const parts = dateString.split('.');
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);

        if (year < 2024 || year > 2030) return false;
        if (month < 1 || month > 12) return false;

        const date = new Date(year, month - 1, day);
        return date.getFullYear() === year && 
               date.getMonth() === month - 1 && 
               date.getDate() === day;
    }

    setupReviewModal() {
        this.reviewModal = document.getElementById('reviewModal');
        this.reviewForm = document.getElementById('reviewForm');
        this.closeReviewModal = document.getElementById('closeReviewModal');

        if (this.reviewModal) {
            this.closeReviewModal.addEventListener('click', () => {
                this.reviewModal.style.display = 'none';
            });

            this.reviewForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitReview();
            });

            window.addEventListener('click', (e) => {
                if (e.target === this.reviewModal) {
                    this.reviewModal.style.display = 'none';
                }
            });
        }
    }

    openReviewModal(applicationId) {
        this.reviewModal.style.display = 'block';
        document.getElementById('reviewApplicationId').value = applicationId;
        this.reviewForm.reset();
    }

    submitReview() {
        const applicationId = parseInt(document.getElementById('reviewApplicationId').value);
        const rating = parseInt(this.reviewForm.querySelector('input[name="rating"]:checked')?.value);
        const text = document.getElementById('reviewText').value.trim();

        if (!rating || !text) {
            this.showMessage('Пожалуйста, заполните все поля отзыва', 'error');
            return;
        }

        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const applicationIndex = applications.findIndex(app => app.id === applicationId);

        if (applicationIndex !== -1) {
            applications[applicationIndex].review = {
                rating: rating,
                text: text,
                createdAt: new Date().toISOString()
            };
            applications[applicationIndex].hasReview = true;

            localStorage.setItem('applications', JSON.stringify(applications));
            this.reviewModal.style.display = 'none';
            this.loadUserApplications();
            this.showMessage('Отзыв успешно отправлен!', 'success');
        }
    }

    showMessage(text, type) {
        const message = document.createElement('div');
        message.className = `alert alert-${type}`;
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem;
            border-radius: 8px;
            color: white;
            z-index: 1000;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
        `;

        document.body.appendChild(message);

        setTimeout(() => {
            message.remove();
        }, 3000);
    }
}

const style = document.createElement('style');
style.textContent = `
    .page-header {
        text-align: center;
        margin-bottom: 3rem;
    }

    .page-header h2 {
        font-size: 2.5rem;
        margin-bottom: 1rem;
        color: var(--text-primary);
    }

    .applications-container {
        max-width: 800px;
        margin: 0 auto;
    }

    .application-card {
        background: var(--surface-color);
        border-radius: var(--radius);
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: var(--shadow-sm);
        border-left: 4px solid var(--primary-color);
        transition: var(--transition);
    }

    .application-card:hover {
        box-shadow: var(--shadow-md);
        transform: translateY(-2px);
    }

    .application-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }

    .application-header h3 {
        margin: 0;
        color: var(--text-primary);
        flex: 1;
    }

    .status-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.875rem;
        font-weight: 600;
        margin-left: 1rem;
    }

    .status-new { background: #fef3c7; color: #92400e; }
    .status-in-progress { background: #dbeafe; color: #1e40af; }
    .status-completed { background: #d1fae5; color: #065f46; }

    .application-details {
        display: grid;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }

    .detail-item {
        display: flex;
        justify-content: space-between;
    }

    .detail-label {
        font-weight: 600;
        color: var(--text-secondary);
    }

    .application-review {
        background: var(--bg-color);
        padding: 1rem;
        border-radius: var(--radius);
        margin-top: 1rem;
    }

    .review-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .review-rating {
        color: #f59e0b;
        font-size: 1.2rem;
    }

    .review-text {
        margin: 0;
        color: var(--text-primary);
        line-height: 1.5;
    }

    .application-actions {
        margin-top: 1rem;
        text-align: right;
    }

    .btn-small {
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
    }

    .empty-state {
        text-align: center;
        padding: 3rem 1rem;
    }

    .empty-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
    }

    .empty-state h3 {
        margin-bottom: 1rem;
        color: var(--text-primary);
    }

    .empty-state p {
        color: var(--text-secondary);
        margin-bottom: 2rem;
    }

    /* Стили для формы заявки */
    .application-form-container {
        max-width: 600px;
        margin: 0 auto;
    }

    .form-section {
        background: var(--surface-color);
        padding: 2rem;
        border-radius: var(--radius);
        margin-bottom: 2rem;
        box-shadow: var(--shadow-sm);
    }

    .form-section h3 {
        margin-bottom: 1.5rem;
        color: var(--text-primary);
        border-bottom: 2px solid var(--border-color);
        padding-bottom: 0.5rem;
    }

    .payment-methods {
        display: grid;
        gap: 1rem;
    }

    .payment-method {
        cursor: pointer;
    }

    .payment-method input {
        display: none;
    }

    .payment-card {
        border: 2px solid var(--border-color);
        border-radius: var(--radius);
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        transition: var(--transition);
    }

    .payment-method input:checked + .payment-card {
        border-color: var(--primary-color);
        background: rgba(59, 130, 246, 0.05);
    }

    .payment-icon {
        font-size: 2rem;
    }

    .payment-info h4 {
        margin: 0 0 0.25rem 0;
        color: var(--text-primary);
    }

    .payment-info p {
        margin: 0;
        color: var(--text-secondary);
        font-size: 0.875rem;
    }

    .form-hint {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-top: 0.25rem;
    }

    .form-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
    }

    .btn-large {
        padding: 1rem 2rem;
        font-size: 1.1rem;
    }

    /* Модальные окна */
    .modal {
        display: none;
        position: fixed;
        z-index: 1000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    .modal-content {
        background: var(--surface-color);
        margin: 10% auto;
        padding: 2rem;
        border-radius: var(--radius);
        max-width: 500px;
        position: relative;
        animation: slideDown 0.3s ease;
    }

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-50px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
    }

    .modal-close {
        background: none;
        border: none;
        font-size: 2rem;
        cursor: pointer;
        color: var(--text-secondary);
    }

    .success-modal {
        text-align: center;
    }

    .modal-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
    }

    .success-modal h3 {
        margin-bottom: 1rem;
        color: var(--text-primary);
    }

    .success-modal p {
        margin-bottom: 2rem;
        color: var(--text-secondary);
    }

    .modal-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
    }

    /* Рейтинг звездочками */
    .rating-stars {
        display: flex;
        flex-direction: row-reverse;
        justify-content: flex-end;
        gap: 0.25rem;
    }

    .rating-stars input {
        display: none;
    }

    .rating-stars label {
        font-size: 2rem;
        color: #ddd;
        cursor: pointer;
        transition: var(--transition);
    }

    .rating-stars input:checked ~ label,
    .rating-stars label:hover,
    .rating-stars label:hover ~ label {
        color: #f59e0b;
    }

    .admin-notice {
        background: #fef3c7;
        border: 1px solid #f59e0b;
        border-radius: var(--radius);
        padding: 1rem;
        margin: 1rem 0;
        text-align: center;
        font-size: 0.875rem;
    }
`;
document.head.appendChild(style);

let appManager;
document.addEventListener('DOMContentLoaded', function() {
    appManager = new ApplicationManager();
});