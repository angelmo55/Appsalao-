// ===== BOOKING SYSTEM =====
// Gerencia o processo de agendamento do cliente

const Booking = {
    currentStep: 1,
    maxSteps: 5,
    selectedService: null,
    selectedDate: null,
    selectedTime: null,
    selectedSlot: null,
    clientData: {},
    
    // ===== START BOOKING =====
    
    async startBooking() {
        this.reset();
        App.openModal('bookingModal');
        await this.loadServicesForBooking();
        this.showStep(1);
    },
    
    reset() {
        this.currentStep = 1;
        this.selectedService = null;
        this.selectedDate = null;
        this.selectedTime = null;
        this.selectedSlot = null;
        this.clientData = {};
    },
    
    // ===== STEP NAVIGATION =====
    
    showStep(step) {
        this.currentStep = step;
        
        // Update form steps
        document.querySelectorAll('.form-step').forEach(stepEl => {
            stepEl.classList.remove('active');
        });
        document.querySelector(`[data-step="${step}"]`).classList.add('active');
        
        // Update navigation buttons
        const prevBtn = document.getElementById('prevStepBtn');
        const nextBtn = document.getElementById('nextStepBtn');
        const submitBtn = document.getElementById('submitBookingBtn');
        
        prevBtn.style.display = step > 1 ? 'inline-flex' : 'none';
        nextBtn.style.display = step < this.maxSteps ? 'inline-flex' : 'none';
        submitBtn.style.display = step === this.maxSteps ? 'inline-flex' : 'none';
        
        // Disable next button if step not complete
        nextBtn.disabled = !this.isStepComplete(step);
        
        // Load data for current step
        if (step === 2) this.loadDates();
        if (step === 3) this.loadTimeSlots();
        if (step === 5) this.showSummary();
    },
    
    isStepComplete(step) {
        switch(step) {
            case 1: return this.selectedService !== null;
            case 2: return this.selectedDate !== null;
            case 3: return this.selectedTime !== null;
            case 4: return this.validateClientData();
            default: return true;
        }
    },
    
    nextStep() {
        if (this.currentStep === 4) {
            this.collectClientData();
        }
        
        if (this.isStepComplete(this.currentStep)) {
            this.showStep(this.currentStep + 1);
        }
    },
    
    prevStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    },
    
    // ===== STEP 1: SERVICE SELECTION =====
    
    async loadServicesForBooking() {
        const services = await API.getServices();
        const container = document.getElementById('serviceSelection');
        
        if (services.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                    <p style="color: var(--gray-600);">
                        Nenhum serviço disponível no momento.
                    </p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = services.map(service => `
            <div class="service-option" data-service-id="${service.id}">
                <h5>${service.name}</h5>
                <p class="price">R$ ${App.formatPrice(service.price)}</p>
                <p class="duration"><i class="fas fa-clock"></i> ${service.duration} min</p>
            </div>
        `).join('');
        
        // Add click handlers
        container.querySelectorAll('.service-option').forEach(el => {
            el.addEventListener('click', () => {
                this.selectService(el.dataset.serviceId, services);
            });
        });
    },
    
    selectService(serviceId, services) {
        this.selectedService = services.find(s => s.id === serviceId);
        
        // Update UI
        document.querySelectorAll('.service-option').forEach(el => {
            el.classList.remove('selected');
        });
        document.querySelector(`[data-service-id="${serviceId}"]`).classList.add('selected');
        
        // Enable next button
        document.getElementById('nextStepBtn').disabled = false;
    },
    
    // ===== STEP 2: DATE SELECTION =====
    
    loadDates() {
        const container = document.getElementById('datesList');
        const dates = [];
        const today = new Date();
        
        // Generate next 14 days
        for (let i = 0; i < 14; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);
            dates.push(date);
        }
        
        container.innerHTML = dates.map(date => {
            const dateStr = Utils.getDateString(date);
            const formatted = Utils.formatDate(dateStr);
            return `
                <div class="date-option" data-date="${dateStr}">
                    <div class="day">${formatted.day}</div>
                    <div class="date">${formatted.date}</div>
                    <div class="month">${formatted.month}</div>
                </div>
            `;
        }).join('');
        
        // Add click handlers
        container.querySelectorAll('.date-option').forEach(el => {
            el.addEventListener('click', () => {
                this.selectDate(el.dataset.date);
            });
        });
        
        // Scroll buttons
        document.getElementById('prevWeek').addEventListener('click', () => {
            container.scrollBy({ left: -200, behavior: 'smooth' });
        });
        
        document.getElementById('nextWeek').addEventListener('click', () => {
            container.scrollBy({ left: 200, behavior: 'smooth' });
        });
    },
    
    selectDate(dateStr) {
        this.selectedDate = dateStr;
        
        // Update UI
        document.querySelectorAll('.date-option').forEach(el => {
            el.classList.remove('selected');
        });
        document.querySelector(`[data-date="${dateStr}"]`).classList.add('selected');
        
        // Enable next button
        document.getElementById('nextStepBtn').disabled = false;
    },
    
    // ===== STEP 3: TIME SLOT SELECTION =====
    
    async loadTimeSlots() {
        const container = document.getElementById('timeSlotsList');
        container.innerHTML = '<p style="text-align: center; color: var(--gray-600);">Carregando horários...</p>';
        
        const slots = await API.getTimeSlots(this.selectedDate);
        
        if (slots.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                    <p style="color: var(--gray-600);">
                        <i class="fas fa-info-circle"></i><br><br>
                        Nenhum horário disponível para esta data.<br>
                        Por favor, selecione outra data ou entre em contato conosco.
                    </p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = slots.map(slot => `
            <div class="time-slot ${!slot.available ? 'unavailable' : ''}" 
                 data-slot-id="${slot.id}"
                 data-time="${slot.time}">
                ${slot.time}
            </div>
        `).join('');
        
        // Add click handlers only for available slots
        container.querySelectorAll('.time-slot:not(.unavailable)').forEach(el => {
            el.addEventListener('click', () => {
                this.selectTimeSlot(el.dataset.slotId, el.dataset.time, slots);
            });
        });
    },
    
    selectTimeSlot(slotId, time, slots) {
        this.selectedTime = time;
        this.selectedSlot = slots.find(s => s.id === slotId);
        
        // Update UI
        document.querySelectorAll('.time-slot').forEach(el => {
            el.classList.remove('selected');
        });
        document.querySelector(`[data-slot-id="${slotId}"]`).classList.add('selected');
        
        // Enable next button
        document.getElementById('nextStepBtn').disabled = false;
    },
    
    // ===== STEP 4: CLIENT DATA =====
    
    validateClientData() {
        const name = document.getElementById('clientName').value.trim();
        const phone = document.getElementById('clientPhone').value.trim();
        return name.length > 0 && phone.length > 0;
    },
    
    collectClientData() {
        this.clientData = {
            name: document.getElementById('clientName').value.trim(),
            phone: document.getElementById('clientPhone').value.trim(),
            notes: document.getElementById('clientNotes').value.trim()
        };
    },
    
    // ===== STEP 5: SUMMARY & CONFIRMATION =====
    
    showSummary() {
        document.getElementById('summaryService').textContent = this.selectedService.name;
        document.getElementById('summaryDate').textContent = Utils.formatDateLong(this.selectedDate);
        document.getElementById('summaryTime').textContent = this.selectedTime;
        document.getElementById('summaryName').textContent = this.clientData.name;
        document.getElementById('summaryPhone').textContent = this.clientData.phone;
    },
    
    // ===== SUBMIT BOOKING =====
    
    async submitBooking(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submitBookingBtn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Confirmando...';
        
        try {
            // Create appointment
            const appointment = {
                client_name: this.clientData.name,
                client_phone: this.clientData.phone,
                service_id: this.selectedService.id,
                service_name: this.selectedService.name,
                date: this.selectedDate,
                time: this.selectedTime,
                status: 'pending',
                notes: this.clientData.notes
            };
            
            await API.createAppointment(appointment);
            
            // Update time slot to unavailable
            await API.updateTimeSlot(this.selectedSlot.id, {
                ...this.selectedSlot,
                available: false,
                service_id: this.selectedService.id
            });
            
            // Show success
            App.closeModal('bookingModal');
            this.showSuccess();
            
        } catch (error) {
            console.error('Erro ao confirmar agendamento:', error);
            Utils.showNotification('Erro ao confirmar agendamento. Tente novamente.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Confirmar Agendamento';
        }
    },
    
    showSuccess() {
        const message = `Agendamento confirmado para ${Utils.formatDateLong(this.selectedDate)} às ${this.selectedTime}`;
        document.getElementById('successMessage').textContent = message;
        
        // Setup WhatsApp confirmation button
        const whatsappNumber = App.settings.whatsapp.replace(/\D/g, '');
        const whatsappMessage = encodeURIComponent(
            `Olá! Gostaria de confirmar meu agendamento:\n\n` +
            `📅 Data: ${Utils.formatDateLong(this.selectedDate)}\n` +
            `🕐 Horário: ${this.selectedTime}\n` +
            `💇 Serviço: ${this.selectedService.name}\n` +
            `👤 Nome: ${this.clientData.name}\n` +
            `📱 Telefone: ${this.clientData.phone}`
        );
        
        document.getElementById('whatsappConfirmBtn').onclick = () => {
            window.open(`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`, '_blank');
        };
        
        App.openModal('successModal');
    }
};

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', () => {
    
    // Form navigation
    document.getElementById('nextStepBtn').addEventListener('click', () => {
        Booking.nextStep();
    });
    
    document.getElementById('prevStepBtn').addEventListener('click', () => {
        Booking.prevStep();
    });
    
    // Form submission
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
        Booking.submitBooking(e);
    });
    
    // Client data validation
    document.getElementById('clientName').addEventListener('input', () => {
        const isValid = Booking.validateClientData();
        document.getElementById('nextStepBtn').disabled = !isValid;
    });
    
    document.getElementById('clientPhone').addEventListener('input', () => {
        const isValid = Booking.validateClientData();
        document.getElementById('nextStepBtn').disabled = !isValid;
    });
    
});
