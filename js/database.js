class Database {
    static init() {
        if (!localStorage.getItem('users')) {
            const initialUsers = [];
            localStorage.setItem('users', JSON.stringify(initialUsers));
        }

        if (!localStorage.getItem('applications')) {
            const initialApplications = [];
            localStorage.setItem('applications', JSON.stringify(initialApplications));
        }

        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            this.addDemoData();
        }
    }

    static addDemoData() {
        const users = JSON.parse(localStorage.getItem('users'));
        const applications = JSON.parse(localStorage.getItem('applications'));

        if (users.length === 0) {
            const demoUsers = [
                {
                    id: 1,
                    login: 'ivanov',
                    password: 'ivanov228',
                    fullName: 'Иванов Иван Иванович',
                    phone: '8(912)345-67-89',
                    email: 'ivanov@mail.ru',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    login: 'petrova',
                    password: 'petrova322',
                    fullName: 'Петрова Мария Сергеевна',
                    phone: '8(923)456-78-90',
                    email: 'petrova@mail.ru',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('users', JSON.stringify(demoUsers));
        }

        if (applications.length === 0) {
            const demoApplications = [
                {
                    id: 1001,
                    userId: 1,
                    courseName: 'Основы алгоритмизации и программирования',
                    startDate: '15.03.2024',
                    paymentMethod: 'наличными',
                    status: 'Новая',
                    createdAt: new Date('2024-01-15').toISOString(),
                    hasReview: false
                },
                {
                    id: 1002,
                    userId: 2,
                    courseName: 'Основы веб-дизайна',
                    startDate: '01.04.2024',
                    paymentMethod: 'переводом по номеру телефона',
                    status: 'Идет обучение',
                    createdAt: new Date('2024-01-10').toISOString(),
                    hasReview: false
                },
                {
                    id: 1003,
                    userId: 1,
                    courseName: 'Основы проектирования баз данных',
                    startDate: '10.02.2024',
                    paymentMethod: 'наличными',
                    status: 'Обучение завершено',
                    createdAt: new Date('2024-01-05').toISOString(),
                    hasReview: true,
                    review: {
                        rating: 5,
                        text: 'Отличный курс! Преподаватель очень понятно объясняет материал. Получил много практических навыков.',
                        createdAt: new Date('2024-03-01').toISOString()
                    }
                }
            ];
            localStorage.setItem('applications', JSON.stringify(demoApplications));
        }
    }

    static getUsers() {
        return JSON.parse(localStorage.getItem('users') || '[]');
    }

    static getUserById(id) {
        const users = this.getUsers();
        return users.find(user => user.id === id);
    }

    static addUser(userData) {
        const users = this.getUsers();
        const newUser = {
            ...userData,
            id: Date.now(),
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        return newUser;
    }

    static getApplications() {
        return JSON.parse(localStorage.getItem('applications') || '[]');
    }

    static getApplicationById(id) {
        const applications = this.getApplications();
        return applications.find(app => app.id === id);
    }

    static getApplicationsByUserId(userId) {
        const applications = this.getApplications();
        return applications.filter(app => app.userId === userId);
    }

    static addApplication(applicationData) {
        const applications = this.getApplications();
        const newApplication = {
            ...applicationData,
            id: Date.now(),
            createdAt: new Date().toISOString(),
            hasReview: false
        };
        applications.push(newApplication);
        localStorage.setItem('applications', JSON.stringify(applications));
        return newApplication;
    }

    static updateApplication(id, updates) {
        const applications = this.getApplications();
        const index = applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            applications[index] = { ...applications[index], ...updates };
            localStorage.setItem('applications', JSON.stringify(applications));
            return applications[index];
        }
        
        return null;
    }

    static addReview(applicationId, reviewData) {
        const applications = this.getApplications();
        const index = applications.findIndex(app => app.id === applicationId);
        
        if (index !== -1) {
            applications[index].review = {
                ...reviewData,
                createdAt: new Date().toISOString()
            };
            applications[index].hasReview = true;
            localStorage.setItem('applications', JSON.stringify(applications));
            return applications[index];
        }
        
        return null;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    Database.init();
});