// ===== ADMIN PANEL =====
// Gerencia todas as funcionalidades administrativas

const Admin = {
    currentTab: 'appointments',
    
    // ===== INITIALIZATION =====
    
    init() {
        this.setupEventListeners();
    },
    
    // ===== TAB MANAGEMENT =====
    
    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Load data for the tab
        if (tabName === 'appointments') this.loadAppointments();
        if (tabName === 'services') this.loadServices();
        if (tabName === 'schedule') this.loadSchedule();
        if (tabName === 'settings') this.loadSettings();
    },
    
    // ===== APPOINTMENTS TAB =====
    
    async loadAppointments(filters = {}) {
        const container = document.getElementById('appointmentsList');
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--gray-600);">Carregando agendamentos...</p>';
        
        // Get filters
        const statusFilter = document.getElementById('statusFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;
        
        if (statusFilter) filters.status = statusFilter;
        if (dateFilter) filters.date = dateFilter;
        
        const appointments = await API.getAppointments(filters);
        
        if (appointments.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-calendar-times" style="font-size: 3rem; color: var(--gray-400); margin-bottom: 1rem;"></i>
                    <p style="color: var(--gray-600); font-size: 1.1rem;">
                        Nenhum agendamento encontrado.
                    </p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = appointments.map(apt => this.renderAppointmentCard(apt)).join('');
        
        // Add event listeners to appointment actions
        this.setupAppointmentActions();
    },
    
    renderAppointmentCard(apt) {
        const statusLabels = {
            pending: 'Pendente',
            confirmed: 'Confirmado',
            completed: 'Concluído',
            cancelled: 'Cancelado'
        };
        
        const dateFormatted = Utils.formatDateLong(apt.date);
        const whatsappNumber = apt.client_phone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/55${whatsappNumber}`;
        
        return `
            <div class="appointment-card" data-appointment-id="${apt.id}">
                <div class="appointment-header">
                    <div class="appointment-info">
                        <h4>${apt.client_name}</h4>
                        <p><i class="fas fa-phone"></i> ${apt.client_phone}</p>
                    </div>
                    <span class="appointment-status status-${apt.status}">
                        ${statusLabels[apt.status]}
                    </span>
                </div>
                
                <div class="appointment-details">
                    <div class="appointment-detail">
                        <i class="fas fa-cut"></i>
                        <div>
                            <strong>Serviço</strong>
                            <span>${apt.service_name}</span>
                        </div>
                    </div>
                    <div class="appointment-detail">
                        <i class="fas fa-calendar"></i>
                        <div>
                            <strong>Data</strong>
                            <span>${dateFormatted}</span>
                        </div>
                    </div>
                    <div class="appointment-detail">
                        <i class="fas fa-clock"></i>
                        <div>
                            <strong>Horário</strong>
                            <span>${apt.time}</span>
                        </div>
                    </div>
                </div>
                
                ${apt.notes ? `
                    <div style="padding: 1rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 1rem;">
                        <strong style="color: var(--gray-700); display: block; margin-bottom: 0.5rem;">
                            <i class="fas fa-comment"></i> Observações:
                        </strong>
                        <p style="color: var(--gray-600);">${apt.notes}</p>
                    </div>
                ` : ''}
                
                <div class="appointment-actions">
                    <a href="${whatsappUrl}" target="_blank" class="btn btn-success">
                        <i class="fab fa-whatsapp"></i> WhatsApp
                    </a>
                    
                    ${apt.status === 'pending' ? `
                        <button class="btn btn-primary" onclick="Admin.updateAppointmentStatus('${apt.id}', 'confirmed')">
                            <i class="fas fa-check"></i> Confirmar
                        </button>
                    ` : ''}
                    
                    ${apt.status === 'confirmed' ? `
                        <button class="btn btn-success" onclick="Admin.updateAppointmentStatus('${apt.id}', 'completed')">
                            <i class="fas fa-check-double"></i> Concluir
                        </button>
                    ` : ''}
                    
                    ${apt.status !== 'cancelled' && apt.status !== 'completed' ? `
                        <button class="btn btn-danger" onclick="Admin.cancelAppointment('${apt.id}')">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    },
    
    setupAppointmentActions() {
        // Actions are handled by inline onclick handlers
    },
    
    async updateAppointmentStatus(id, status) {
        if (!confirm('Confirmar alteração de status?')) return;
        
        try {
            await API.updateAppointment(id, { status });
            Utils.showNotification('Status atualizado com sucesso!');
            this.loadAppointments();
        } catch (error) {
            Utils.showNotification('Erro ao atualizar status.', 'error');
        }
    },
    
    async cancelAppointment(id) {
        if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return;
        
        try {
            // Get appointment to free up the time slot
            const appointments = await API.getAppointments();
            const appointment = appointments.find(a => a.id === id);
            
            if (appointment) {
                // Update appointment status
                await API.updateAppointment(id, { status: 'cancelled' });
                
                // Free up the time slot
                const slots = await API.getTimeSlots(appointment.date);
                const slot = slots.find(s => s.time === appointment.time);
                
                if (slot) {
                    await API.updateTimeSlot(slot.id, {
                        ...slot,
                        available: true,
                        service_id: ''
                    });
                }
            }
            
            Utils.showNotification('Agendamento cancelado com sucesso!');
            this.loadAppointments();
        } catch (error) {
            Utils.showNotification('Erro ao cancelar agendamento.', 'error');
        }
    },
    
    // ===== SERVICES TAB =====
    
    async loadServices() {
        const container = document.getElementById('adminServicesList');
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--gray-600);">Carregando serviços...</p>';
        
        const services = await API.getAllServices();
        
        if (services.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-cut" style="font-size: 3rem; color: var(--gray-400); margin-bottom: 1rem;"></i>
                    <p style="color: var(--gray-600); font-size: 1.1rem;">
                        Nenhum serviço cadastrado. Clique em "Adicionar Serviço" para começar.
                    </p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = services.map(service => `
            <div class="admin-service-card">
                <div class="admin-service-info">
                    <h4>${service.name} ${!service.active ? '<span style="color: var(--danger); font-size: 0.85rem;">(Inativo)</span>' : ''}</h4>
                    <p>
                        <i class="fas fa-clock"></i> ${service.duration} minutos | 
                        <i class="fas fa-dollar-sign"></i> R$ ${App.formatPrice(service.price)}
                    </p>
                </div>
                <div class="admin-service-actions">
                    <button class="btn btn-primary" onclick="Admin.editService('${service.id}')">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-danger" onclick="Admin.deleteService('${service.id}')">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            </div>
        `).join('');
    },
    
    openServiceModal(serviceId = null) {
        if (serviceId) {
            // Edit mode
            API.getServiceById(serviceId).then(service => {
                document.getElementById('serviceModalTitle').textContent = 'Editar Serviço';
                document.getElementById('serviceId').value = service.id;
                document.getElementById('serviceName').value = service.name;
                document.getElementById('serviceDuration').value = service.duration;
                document.getElementById('servicePrice').value = service.price;
                document.getElementById('serviceActive').checked = service.active;
            });
        } else {
            // Add mode
            document.getElementById('serviceModalTitle').textContent = 'Adicionar Serviço';
            document.getElementById('serviceForm').reset();
            document.getElementById('serviceId').value = '';
        }
        
        App.openModal('serviceModal');
    },
    
    async saveService(e) {
        e.preventDefault();
        
        const serviceId = document.getElementById('serviceId').value;
        const serviceData = {
            name: document.getElementById('serviceName').value,
            duration: parseInt(document.getElementById('serviceDuration').value),
            price: parseFloat(document.getElementById('servicePrice').value),
            active: document.getElementById('serviceActive').checked
        };
        
        try {
            if (serviceId) {
                await API.updateService(serviceId, serviceData);
                Utils.showNotification('Serviço atualizado com sucesso!');
            } else {
                await API.createService(serviceData);
                Utils.showNotification('Serviço criado com sucesso!');
            }
            
            App.closeModal('serviceModal');
            this.loadServices();
            App.loadServices(); // Reload services in client view
        } catch (error) {
            Utils.showNotification('Erro ao salvar serviço.', 'error');
        }
    },
    
    editService(id) {
        this.openServiceModal(id);
    },
    
    async deleteService(id) {
        if (!confirm('Tem certeza que deseja excluir este serviço?')) return;
        
        try {
            await API.deleteService(id);
            Utils.showNotification('Serviço excluído com sucesso!');
            this.loadServices();
            App.loadServices();
        } catch (error) {
            Utils.showNotification('Erro ao excluir serviço.', 'error');
        }
    },
    
    // ===== SCHEDULE TAB =====
    
    async loadSchedule() {
        const container = document.getElementById('scheduleList');
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--gray-600);">Carregando horários...</p>';
        
        const slots = await API.getTimeSlots();
        
        if (slots.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-clock" style="font-size: 3rem; color: var(--gray-400); margin-bottom: 1rem;"></i>
                    <p style="color: var(--gray-600); font-size: 1.1rem;">
                        Nenhum horário cadastrado. Clique em "Adicionar Horários" para começar.
                    </p>
                </div>
            `;
            return;
        }
        
        // Group by date
        const groupedSlots = {};
        slots.forEach(slot => {
            if (!groupedSlots[slot.date]) {
                groupedSlots[slot.date] = [];
            }
            groupedSlots[slot.date].push(slot);
        });
        
        // Sort dates
        const sortedDates = Object.keys(groupedSlots).sort();
        
        container.innerHTML = sortedDates.map(date => {
            const dateSlots = groupedSlots[date].sort((a, b) => a.time.localeCompare(b.time));
            const dateFormatted = Utils.formatDateLong(date);
            
            return `
                <div class="schedule-date-group">
                    <div class="schedule-date-header">
                        ${dateFormatted}
                    </div>
                    <div class="schedule-slots">
                        ${dateSlots.map(slot => `
                            <div class="schedule-slot ${slot.available ? 'available' : 'booked'}">
                                <span>${slot.time}</span>
                                <button onclick="Admin.deleteTimeSlot('${slot.id}', '${date}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    },
    
    openScheduleModal() {
        document.getElementById('scheduleForm').reset();
        // Set today as default
        document.getElementById('scheduleDate').value = Utils.getTodayString();
        App.openModal('scheduleModal');
    },
    
    async generateTimeSlots(e) {
        e.preventDefault();
        
        const date = document.getElementById('scheduleDate').value;
        const startTime = document.getElementById('scheduleStartTime').value;
        const endTime = document.getElementById('scheduleEndTime').value;
        const interval = parseInt(document.getElementById('scheduleInterval').value);
        
        if (!date || !startTime || !endTime) {
            Utils.showNotification('Preencha todos os campos.', 'error');
            return;
        }
        
        try {
            const slots = this.calculateTimeSlots(startTime, endTime, interval);
            
            // Create all slots
            for (const time of slots) {
                await API.createTimeSlot({
                    date: date,
                    time: time,
                    available: true,
                    service_id: ''
                });
            }
            
            Utils.showNotification(`${slots.length} horários criados com sucesso!`);
            App.closeModal('scheduleModal');
            this.loadSchedule();
        } catch (error) {
            Utils.showNotification('Erro ao gerar horários.', 'error');
        }
    },
    
    calculateTimeSlots(startTime, endTime, interval) {
        const slots = [];
        let [startHour, startMin] = startTime.split(':').map(Number);
        let [endHour, endMin] = endTime.split(':').map(Number);
        
        let currentMin = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        
        while (currentMin < endMinutes) {
            const hour = Math.floor(currentMin / 60);
            const min = currentMin % 60;
            slots.push(`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
            currentMin += interval;
        }
        
        return slots;
    },
    
    async deleteTimeSlot(id, date) {
        if (!confirm('Tem certeza que deseja excluir este horário?')) return;
        
        try {
            await API.deleteTimeSlot(id);
            Utils.showNotification('Horário excluído com sucesso!');
            this.loadSchedule();
        } catch (error) {
            Utils.showNotification('Erro ao excluir horário.', 'error');
        }
    },
    
    // ===== SETTINGS TAB =====
    
    async loadSettings() {
        const settings = await API.getSettings();
        
        document.getElementById('settingAddress').value = settings.address || '';
        document.getElementById('settingPhone').value = settings.phone || '';
        document.getElementById('settingWhatsapp').value = settings.whatsapp || '';
        document.getElementById('settingHours').value = settings.hours || '';
    },
    
    async saveSettings(e) {
        e.preventDefault();
        
        try {
            await API.saveSetting('address', document.getElementById('settingAddress').value);
            await API.saveSetting('phone', document.getElementById('settingPhone').value);
            await API.saveSetting('whatsapp', document.getElementById('settingWhatsapp').value);
            await API.saveSetting('hours', document.getElementById('settingHours').value);
            
            Utils.showNotification('Configurações salvas com sucesso!');
            
            // Reload settings in app
            await App.loadSettings();
        } catch (error) {
            Utils.showNotification('Erro ao salvar configurações.', 'error');
        }
    },
    
    // ===== EVENT LISTENERS =====
    
    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });
        
        // Filters
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.loadAppointments();
        });
        
        document.getElementById('dateFilter').addEventListener('change', () => {
            this.loadAppointments();
        });
        
        // Add service button
        document.getElementById('addServiceBtn').addEventListener('click', () => {
            this.openServiceModal();
        });
        
        // Service form
        document.getElementById('serviceForm').addEventListener('submit', (e) => {
            this.saveService(e);
        });
        
        // Add schedule button
        document.getElementById('addScheduleBtn').addEventListener('click', () => {
            this.openScheduleModal();
        });
        
        // Schedule form
        document.getElementById('scheduleForm').addEventListener('submit', (e) => {
            this.generateTimeSlots(e);
        });
        
        // Settings form
        document.getElementById('settingsForm').addEventListener('submit', (e) => {
            this.saveSettings(e);
        });
    }
};

// Initialize admin when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Admin.init();
});
