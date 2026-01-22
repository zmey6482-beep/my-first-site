class AdminPanel {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.applications = [];
        this.filteredApplications = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.filters = {
            status: '',
            course: '',
            search: ''
        };
        
        this.init();
    }

    init() {
        this.checkAdminAuth();
        this.loadApplications();
        this.setupEventListeners();
        this.setupModals();
        this.updateStats();
    }

    checkAdminAuth() {
        if (!this.currentUser || !this.currentUser.isAdmin) {
            window.location.href = 'login.html';
            return;
        }
    }

    loadApplications() {
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        this.applications = applications.map(app => {
            const user = users.find(u => u.id === app.userId);
            return {
                ...app,
                user: user || { fullName: 'Неизвестно', login: 'Неизвестно' }
            };
        }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        this.applyFilters();
    }

    applyFilters() {
        this.filteredApplications = this.applications.filter(app => {
            const matchesStatus = !this.filters.status || app.status === this.filters.status;
            const matchesCourse = !this.filters.course || app.courseName === this.filters.course;
            const matchesSearch = !this.filters.search || 
                app.user.fullName.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                app.user.login.toLowerCase().includes(this.filters.search.toLowerCase());
            
            return matchesStatus && matchesCourse && matchesSearch;
        });

        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
        this.updateStats();
    }

    setupEventListeners() {
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.applyFilters();
        });

        document.getElementById('courseFilter').addEventListener('change', (e) => {
            this.filters.course = e.target.value;
            this.applyFilters();
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filters.search = e.target.value;
            this.applyFilters();
        });

        document.getElementById('resetFilters').addEventListener('click', () => {
            this.resetFilters();
        });

        document.getElementById('itemsPerPage').addEventListener('change', (e) => {
            this.itemsPerPage = parseInt(e.target.value);
            this.currentPage = 1;
            this.renderTable();
            this.renderPagination();
        });

        document.getElementById('adminLogout').addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }

    resetFilters() {
        this.filters = { status: '', course: '', search: '' };
        document.getElementById('statusFilter').value = '';
        document.getElementById('courseFilter').value = '';
        document.getElementById('searchInput').value = '';
        this.applyFilters();
    }

    setupModals() {
        this.setupStatusModal();
        this.setupReviewModal();
    }

    setupStatusModal() {
        this.statusModal = document.getElementById('statusModal');
        this.statusForm = document.getElementById('statusForm');
        
        document.getElementById('closeStatusModal').addEventListener('click', () => {
            this.statusModal.style.display = 'none';
        });

        document.getElementById('cancelStatusChange').addEventListener('click', () => {
            this.statusModal.style.display = 'none';
        });

        this.statusForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateApplicationStatus();
        });

        window.addEventListener('click', (e) => {
            if (e.target === this.statusModal) {
                this.statusModal.style.display = 'none';
            }
        });
    }

    setupReviewModal() {
        this.reviewModal = document.getElementById('reviewViewModal');
        
        document.getElementById('closeReviewViewModal').addEventListener('click', () => {
            this.reviewModal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === this.reviewModal) {
                this.reviewModal.style.display = 'none';
            }
        });
    }

    renderTable() {
        const tbody = document.getElementById('applicationsTableBody');
        const noData = document.getElementById('noApplications');
        
        if (this.filteredApplications.length === 0) {
            tbody.innerHTML = '';
            noData.style.display = 'block';
            return;
        }

        noData.style.display = 'none';

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageApplications = this.filteredApplications.slice(startIndex, endIndex);

        tbody.innerHTML = pageApplications.map(app => `
            <tr>
                <td>#${app.id}</td>
                <td>${app.user.fullName}</td>
                <td>${app.user.login}</td>
                <td>${app.courseName}</td>
                <td>${new Date(app.createdAt).toLocaleDateString('ru-RU')}</td>
                <td>${app.startDate}</td>
                <td>${app.paymentMethod}</td>
                <td>
                    <span class="status-badge ${this.getStatusClass(app.status)}">
                        ${app.status}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-edit" onclick="adminPanel.openStatusModal(${app.id})" 
                                title="Изменить статус">✏️</button>
                        ${app.review ? `
                            <button class="btn-icon btn-review" onclick="adminPanel.viewReview(${app.id})" 
                                    title="Просмотреть отзыв">⭐</button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderPagination() {
        const pagination = document.getElementById('pagination');
        const totalPages = Math.ceil(this.filteredApplications.length / this.itemsPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        paginationHTML += `
            <button class="page-btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                    onclick="adminPanel.changePage(${this.currentPage - 1})" 
                    ${this.currentPage === 1 ? 'disabled' : ''}>
                ←
            </button>
        `;

        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.currentPage - 1 && i <= this.currentPage + 1)) {
                paginationHTML += `
                    <button class="page-btn ${i === this.currentPage ? 'active' : ''}" 
                            onclick="adminPanel.changePage(${i})">
                        ${i}
                    </button>
                `;
            } else if (i === this.currentPage - 2 || i === this.currentPage + 2) {
                paginationHTML += `<span class="page-dots">...</span>`;
            }
        }

        paginationHTML += `
            <button class="page-btn ${this.currentPage === totalPages ? 'disabled' : ''}" 
                    onclick="adminPanel.changePage(${this.currentPage + 1})" 
                    ${this.currentPage === totalPages ? 'disabled' : ''}>
                →
            </button>
        `;

        pagination.innerHTML = paginationHTML;
    }

    changePage(page) {
        const totalPages = Math.ceil(this.filteredApplications.length / this.itemsPerPage);
        if (page < 1 || page > totalPages) return;
        
        this.currentPage = page;
        this.renderTable();
        this.renderPagination();
        
        document.querySelector('.applications-table-container').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    updateStats() {
        document.getElementById('totalApplications').textContent = this.applications.length;
        document.getElementById('newApplications').textContent = 
            this.applications.filter(app => app.status === 'Новая').length;
        document.getElementById('inProgressApplications').textContent = 
            this.applications.filter(app => app.status === 'Идет обучение').length;
        document.getElementById('completedApplications').textContent = 
            this.applications.filter(app => app.status === 'Обучение завершено').length;
    }

    getStatusClass(status) {
        const statusClasses = {
            'Новая': 'status-new',
            'Идет обучение': 'status-in-progress',
            'Обучение завершено': 'status-completed'
        };
        return statusClasses[status] || 'status-new';
    }

    openStatusModal(applicationId) {
        const application = this.applications.find(app => app.id === applicationId);
        if (!application) return;

        document.getElementById('statusApplicationId').value = applicationId;
        document.getElementById('newStatus').value = application.status;

        document.getElementById('applicationPreview').innerHTML = `
            <div class="preview-item">
                <span class="preview-label">ФИО:</span>
                <span>${application.user.fullName}</span>
            </div>
            <div class="preview-item">
                <span class="preview-label">Курс:</span>
                <span>${application.courseName}</span>
            </div>
            <div class="preview-item">
                <span class="preview-label">Дата подачи:</span>
                <span>${new Date(application.createdAt).toLocaleDateString('ru-RU')}</span>
            </div>
            <div class="preview-item">
                <span class="preview-label">Текущий статус:</span>
                <span class="status-badge ${this.getStatusClass(application.status)}">${application.status}</span>
            </div>
        `;

        this.statusModal.style.display = 'block';
    }

    updateApplicationStatus() {
        const applicationId = parseInt(document.getElementById('statusApplicationId').value);
        const newStatus = document.getElementById('newStatus').value;

        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const applicationIndex = applications.findIndex(app => app.id === applicationId);

        if (applicationIndex !== -1) {
            applications[applicationIndex].status = newStatus;
            localStorage.setItem('applications', JSON.stringify(applications));
            
            this.loadApplications();
            this.statusModal.style.display = 'none';
            
            this.showNotification(`Статус заявки #${applicationId} успешно изменен на "${newStatus}"`, 'success');
        }
    }

    viewReview(applicationId) {
        const application = this.applications.find(app => app.id === applicationId);
        if (!application || !application.review) return;

        document.getElementById('reviewContent').innerHTML = `
            <div class="review-rating">
                ${'★'.repeat(application.review.rating)}${'☆'.repeat(5 - application.review.rating)}
                <span style="color: var(--text-secondary); margin-left: 1rem;">${application.review.rating}/5</span>
            </div>
            <div class="review-text">
                <strong>Отзыв от ${application.user.fullName}</strong>
                <p>${application.review.text}</p>
                <small style="color: var(--text-secondary);">
                    Оставлен: ${new Date(application.review.createdAt).toLocaleDateString('ru-RU')}
                </small>
            </div>
        `;

        this.reviewModal.style.display = 'block';
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✅' : '⚠️'}</span>
                <span>${message}</span>
            </div>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#f59e0b'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .notification-icon {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(notificationStyles);

let adminPanel;
document.addEventListener('DOMContentLoaded', function() {
    adminPanel = new AdminPanel();
});