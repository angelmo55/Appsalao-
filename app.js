// ===== MAIN APP =====
// Gerencia a aplicação principal, views e interações básicas

const App = {
    currentView: 'client',
    settings: {},
    
    // ===== INITIALIZATION =====
    
    async init() {
        console.log('Inicializando aplicação...');
        
        // Load settings
        await this.loadSettings();
        
        // Load services for display
        await this.loadServices();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Hide loading screen and show app
        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
            document.getElementById('app').style.display = 'block';
        }, 2000);
        
        console.log('Aplicação inicializada!');
    },
    
    // ===== SETTINGS =====
    
    async loadSettings() {
        this.settings = await API.getSettings();
        
        // Default settings if not set
        if (!this.settings.address) {
            this.settings.address = 'Rua São Francisco Xavier, 649 - Maracanã, RJ';
            await API.saveSetting('address', this.settings.address);
        }
        if (!this.settings.phone) {
            this.settings.phone = '(21) 2495-1756';
            await API.saveSetting('phone', this.settings.phone);
        }
        if (!this.settings.whatsapp) {
            this.settings.whatsapp = '5521997717854';
            await API.saveSetting('whatsapp', this.settings.whatsapp);
        }
        if (!this.settings.hours) {
            this.settings.hours = 'Seg-Sáb: 8h às 18h';
            await API.saveSetting('hours', this.settings.hours);
        }
        
        this.updateContactInfo();
    },
    
    updateContactInfo() {
        document.getElementById('addressText').textContent = this.settings.address;
        document.getElementById('phoneText').textContent = this.settings.phone;
        document.getElementById('whatsappText').textContent = this.formatPhone(this.settings.whatsapp);
        document.getElementById('hoursText').textContent = this.settings.hours;
        
        // Update WhatsApp buttons
        this.updateWhatsAppButtons();
    },
    
    updateWhatsAppButtons() {
        const whatsappNumber = this.settings.whatsapp.replace(/\D/g, '');
        const message = encodeURIComponent('Olá! Gostaria de mais informações sobre os serviços do salão.');
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;
        
        document.getElementById('whatsappBtn').href = whatsappUrl;
    },
    
    formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 13) {
            return `+${cleaned.slice(0, 2)} (${cleaned.slice(2, 4)}) ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`;
        } else if (cleaned.length === 11) {
            return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
        }
        return phone;
    },
    
    // ===== SERVICES =====
    
    async loadServices() {
        const services = await API.getServices();
        const servicesList = document.getElementById('servicesList');
        
        if (services.length === 0) {
            servicesList.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <p style="color: var(--gray-600); font-size: 1.1rem;">
                        <i class="fas fa-info-circle"></i><br><br>
                        Nenhum serviço cadastrado ainda.
                    </p>
                </div>
            `;
            return;
        }
        
        servicesList.innerHTML = services.map(service => `
            <div class="service-card">
                <h4>${service.name}</h4>
                <div class="service-info">
                    <span class="service-duration">
                        <i class="fas fa-clock"></i> ${service.duration} min
                    </span>
                    <span class="service-price">R$ ${this.formatPrice(service.price)}</span>
                </div>
            </div>
        `).join('');
    },
    
    formatPrice(price) {
        return parseFloat(price).toFixed(2).replace('.', ',');
    },
    
    // ===== VIEW MANAGEMENT =====
    
    showClientView() {
        document.getElementById('clientView').classList.add('active');
        document.getElementById('adminView').classList.remove('active');
        this.currentView = 'client';
        window.scrollTo(0, 0);
    },
    
    showAdminView() {
        document.getElementById('clientView').classList.remove('active');
        document.getElementById('adminView').classList.add('active');
        this.currentView = 'admin';
        window.scrollTo(0, 0);
        
        // Load admin data
        Admin.loadAppointments();
    },
    
    // ===== MODAL MANAGEMENT =====
    
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    },
    
    // ===== EVENT LISTENERS =====
    
    setupEventListeners() {
        // Admin button
        document.getElementById('adminBtn').addEventListener('click', () => {
            this.showAdminView();
        });
        
        // Back to client button
        document.getElementById('backToClientBtn').addEventListener('click', () => {
            this.showClientView();
        });
        
        // Book button
        document.getElementById('bookBtn').addEventListener('click', () => {
            Booking.startBooking();
        });
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.currentTarget.dataset.modal;
                this.closeModal(modalId);
            });
        });
        
        // Close modal on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }
};

// ===== UTILITY FUNCTIONS =====

const Utils = {
    
    formatDate(dateStr) {
        const date = new Date(dateStr);
        const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        
        return {
            day: days[date.getDay()],
            date: date.getDate(),
            month: months[date.getMonth()],
            full: `${date.getDate()} de ${months[date.getMonth()]}`
        };
    },
    
    formatDateLong(dateStr) {
        const date = new Date(dateStr);
        const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        
        return `${days[date.getDay()]}, ${date.getDate()} de ${months[date.getMonth()]}`;
    },
    
    getDateString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },
    
    getTodayString() {
        return this.getDateString(new Date());
    },
    
    addDays(dateStr, days) {
        const date = new Date(dateStr);
        date.setDate(date.getDate() + days);
        return this.getDateString(date);
    },
    
    showNotification(message, type = 'success') {
        // Simple notification (could be enhanced with a toast library)
        alert(message);
    }
};

// ===== START APP =====
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
