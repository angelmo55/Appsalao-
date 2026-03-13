// ===== API WRAPPER =====
// Funções para interagir com a RESTful Table API

const API = {
    
    // ===== SERVICES =====
    
    async getServices() {
        try {
            const response = await fetch('tables/services?limit=100&sort=name');
            const data = await response.json();
            return data.data.filter(service => service.active);
        } catch (error) {
            console.error('Erro ao carregar serviços:', error);
            return [];
        }
    },
    
    async getAllServices() {
        try {
            const response = await fetch('tables/services?limit=100&sort=name');
            const data = await response.json();
            return data.data;
        } catch (error) {
            console.error('Erro ao carregar serviços:', error);
            return [];
        }
    },
    
    async getServiceById(id) {
        try {
            const response = await fetch(`tables/services/${id}`);
            return await response.json();
        } catch (error) {
            console.error('Erro ao carregar serviço:', error);
            return null;
        }
    },
    
    async createService(service) {
        try {
            const response = await fetch('tables/services', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(service)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao criar serviço:', error);
            throw error;
        }
    },
    
    async updateService(id, service) {
        try {
            const response = await fetch(`tables/services/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(service)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao atualizar serviço:', error);
            throw error;
        }
    },
    
    async deleteService(id) {
        try {
            await fetch(`tables/services/${id}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Erro ao deletar serviço:', error);
            throw error;
        }
    },
    
    // ===== TIME SLOTS =====
    
    async getTimeSlots(date = null) {
        try {
            let url = 'tables/time_slots?limit=1000&sort=time';
            if (date) {
                url += `&search=${date}`;
            }
            const response = await fetch(url);
            const data = await response.json();
            return date ? data.data.filter(slot => slot.date === date) : data.data;
        } catch (error) {
            console.error('Erro ao carregar horários:', error);
            return [];
        }
    },
    
    async createTimeSlot(slot) {
        try {
            const response = await fetch('tables/time_slots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(slot)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao criar horário:', error);
            throw error;
        }
    },
    
    async updateTimeSlot(id, slot) {
        try {
            const response = await fetch(`tables/time_slots/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(slot)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao atualizar horário:', error);
            throw error;
        }
    },
    
    async deleteTimeSlot(id) {
        try {
            await fetch(`tables/time_slots/${id}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Erro ao deletar horário:', error);
            throw error;
        }
    },
    
    // ===== APPOINTMENTS =====
    
    async getAppointments(filters = {}) {
        try {
            let url = 'tables/appointments?limit=1000&sort=-created_at';
            
            if (filters.status) {
                url += `&search=${filters.status}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            let appointments = data.data;
            
            // Filter by date if needed
            if (filters.date) {
                appointments = appointments.filter(apt => apt.date === filters.date);
            }
            
            // Filter by status if needed
            if (filters.status) {
                appointments = appointments.filter(apt => apt.status === filters.status);
            }
            
            return appointments;
        } catch (error) {
            console.error('Erro ao carregar agendamentos:', error);
            return [];
        }
    },
    
    async createAppointment(appointment) {
        try {
            const response = await fetch('tables/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointment)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao criar agendamento:', error);
            throw error;
        }
    },
    
    async updateAppointment(id, appointment) {
        try {
            const response = await fetch(`tables/appointments/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointment)
            });
            return await response.json();
        } catch (error) {
            console.error('Erro ao atualizar agendamento:', error);
            throw error;
        }
    },
    
    async deleteAppointment(id) {
        try {
            await fetch(`tables/appointments/${id}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Erro ao deletar agendamento:', error);
            throw error;
        }
    },
    
    // ===== SETTINGS =====
    
    async getSettings() {
        try {
            const response = await fetch('tables/settings?limit=100');
            const data = await response.json();
            const settings = {};
            data.data.forEach(item => {
                settings[item.key] = item.value;
            });
            return settings;
        } catch (error) {
            console.error('Erro ao carregar configurações:', error);
            return {};
        }
    },
    
    async getSetting(key) {
        try {
            const response = await fetch(`tables/settings?search=${key}&limit=1`);
            const data = await response.json();
            if (data.data.length > 0) {
                return data.data[0];
            }
            return null;
        } catch (error) {
            console.error('Erro ao carregar configuração:', error);
            return null;
        }
    },
    
    async saveSetting(key, value) {
        try {
            // Check if setting exists
            const existing = await this.getSetting(key);
            
            if (existing) {
                // Update
                const response = await fetch(`tables/settings/${existing.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key, value })
                });
                return await response.json();
            } else {
                // Create
                const response = await fetch('tables/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key, value })
                });
                return await response.json();
            }
        } catch (error) {
            console.error('Erro ao salvar configuração:', error);
            throw error;
        }
    }
};
