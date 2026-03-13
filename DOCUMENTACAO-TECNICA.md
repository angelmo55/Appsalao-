# 🛠️ Documentação Técnica

## Arquitetura da Aplicação

### Stack Tecnológico

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **PWA**: Service Worker, Web App Manifest
- **API**: RESTful Table API
- **Fontes**: Google Fonts (Playfair Display, Inter)
- **Ícones**: Font Awesome 6.4.0
- **Armazenamento**: Backend via API (não usa localStorage)

---

## Estrutura de Arquivos

```
/
├── index.html              # Página principal (SPA)
├── manifest.json           # PWA manifest
├── service-worker.js       # Service Worker para cache
├── README.md              # Documentação completa
├── GUIA-RAPIDO.md         # Guia de uso
├── DOCUMENTACAO-TECNICA.md # Este arquivo
│
├── css/
│   └── style.css          # Estilos globais (25KB)
│
└── js/
    ├── api.js             # Wrapper da API (8KB)
    ├── app.js             # Gerenciamento principal (8KB)
    ├── booking.js         # Sistema de agendamento (12KB)
    └── admin.js           # Painel administrativo (20KB)
```

---

## Módulos JavaScript

### 1. api.js - API Wrapper

**Responsabilidade**: Comunicação com a RESTful Table API

**Principais Funções**:
```javascript
API.getServices()           // Lista serviços ativos
API.getAllServices()        // Lista todos os serviços
API.createService(data)     // Cria novo serviço
API.updateService(id, data) // Atualiza serviço
API.deleteService(id)       // Remove serviço

API.getTimeSlots(date)      // Lista horários de uma data
API.createTimeSlot(data)    // Cria horário
API.updateTimeSlot(id, data)// Atualiza horário
API.deleteTimeSlot(id)      // Remove horário

API.getAppointments(filters)// Lista agendamentos
API.createAppointment(data) // Cria agendamento
API.updateAppointment(id, data) // Atualiza agendamento

API.getSettings()           // Lista configurações
API.saveSetting(key, value) // Salva configuração
```

**Endpoints**:
- Base URL: `tables/{table_name}`
- Método GET: Listar/buscar
- Método POST: Criar
- Método PUT: Atualizar completo
- Método PATCH: Atualizar parcial
- Método DELETE: Remover (soft delete)

---

### 2. app.js - Aplicação Principal

**Responsabilidade**: Inicialização, gerenciamento de views, modais e settings

**Objeto Principal**: `App`

**Métodos Principais**:
```javascript
App.init()                  // Inicializa a aplicação
App.loadSettings()          // Carrega configurações
App.loadServices()          // Carrega serviços para display
App.showClientView()        // Mostra área do cliente
App.showAdminView()         // Mostra painel admin
App.openModal(id)           // Abre modal
App.closeModal(id)          // Fecha modal
```

**Objeto Utilitário**: `Utils`
```javascript
Utils.formatDate(dateStr)      // Formata data
Utils.formatDateLong(dateStr)  // Data por extenso
Utils.getDateString(date)      // YYYY-MM-DD
Utils.getTodayString()         // Data de hoje
Utils.addDays(dateStr, days)   // Adiciona dias
```

---

### 3. booking.js - Sistema de Agendamento

**Responsabilidade**: Fluxo completo de agendamento em 5 etapas

**Objeto Principal**: `Booking`

**Fluxo de Etapas**:
1. **Seleção de Serviço**: `loadServicesForBooking()`, `selectService()`
2. **Seleção de Data**: `loadDates()`, `selectDate()`
3. **Seleção de Horário**: `loadTimeSlots()`, `selectTimeSlot()`
4. **Dados do Cliente**: `validateClientData()`, `collectClientData()`
5. **Confirmação**: `showSummary()`, `submitBooking()`

**Métodos Principais**:
```javascript
Booking.startBooking()      // Inicia processo
Booking.nextStep()          // Avança etapa
Booking.prevStep()          // Volta etapa
Booking.showStep(n)         // Mostra etapa N
Booking.isStepComplete(n)   // Valida etapa
Booking.submitBooking()     // Confirma agendamento
Booking.showSuccess()       // Mostra sucesso
```

**Estado Interno**:
```javascript
{
    currentStep: 1-5,
    selectedService: Object,
    selectedDate: String,
    selectedTime: String,
    selectedSlot: Object,
    clientData: Object
}
```

---

### 4. admin.js - Painel Administrativo

**Responsabilidade**: Gerenciamento completo do sistema

**Objeto Principal**: `Admin`

**Abas**:
1. **Appointments**: Gerenciamento de agendamentos
2. **Services**: CRUD de serviços
3. **Schedule**: Geração e gerenciamento de horários
4. **Settings**: Configurações do salão

**Métodos por Aba**:

**Appointments**:
```javascript
Admin.loadAppointments(filters)         // Lista agendamentos
Admin.updateAppointmentStatus(id, status) // Muda status
Admin.cancelAppointment(id)             // Cancela
```

**Services**:
```javascript
Admin.loadServices()         // Lista serviços
Admin.openServiceModal(id)   // Abre modal
Admin.saveService(e)         // Salva serviço
Admin.editService(id)        // Edita serviço
Admin.deleteService(id)      // Remove serviço
```

**Schedule**:
```javascript
Admin.loadSchedule()         // Lista horários
Admin.openScheduleModal()    // Abre modal
Admin.generateTimeSlots(e)   // Gera horários em lote
Admin.calculateTimeSlots()   // Calcula intervalos
Admin.deleteTimeSlot(id)     // Remove horário
```

**Settings**:
```javascript
Admin.loadSettings()         // Carrega configurações
Admin.saveSettings(e)        // Salva configurações
```

---

## Service Worker

**Arquivo**: `service-worker.js`

**Estratégia de Cache**: Network First, fallback to Cache

**Cache Name**: `glaucia-andrade-v1`

**Arquivos Cacheados**:
- `/`, `/index.html`
- `/css/style.css`
- `/js/*.js`
- `/manifest.json`

**Comportamento**:
- Requisições de API (tables/*) sempre vão para a rede
- Recursos estáticos tentam rede primeiro
- Se rede falha, usa cache
- Atualização automática de cache em novas versões

---

## Modelo de Dados

### Tabela: services

```javascript
{
    id: "UUID",                    // Auto
    name: "String",                // Nome do serviço
    duration: Number,              // Minutos
    price: Number,                 // Decimal
    active: Boolean,               // Status
    created_at: Timestamp,         // Auto
    updated_at: Timestamp          // Auto
}
```

### Tabela: time_slots

```javascript
{
    id: "UUID",                    // Auto
    date: "YYYY-MM-DD",            // Data
    time: "HH:MM",                 // Horário
    available: Boolean,            // Disponível?
    service_id: "UUID | ''",       // ID do serviço (se agendado)
    created_at: Timestamp,         // Auto
    updated_at: Timestamp          // Auto
}
```

### Tabela: appointments

```javascript
{
    id: "UUID",                    // Auto
    client_name: "String",         // Nome do cliente
    client_phone: "String",        // Telefone
    service_id: "UUID",            // ID do serviço
    service_name: "String",        // Nome do serviço (cache)
    date: "YYYY-MM-DD",            // Data
    time: "HH:MM",                 // Horário
    status: "pending|confirmed|completed|cancelled",
    notes: "String",               // Observações
    created_at: Timestamp,         // Auto
    updated_at: Timestamp          // Auto
}
```

### Tabela: settings

```javascript
{
    id: "UUID",                    // Auto
    key: "String",                 // Chave única
    value: "String",               // Valor
    created_at: Timestamp,         // Auto
    updated_at: Timestamp          // Auto
}
```

**Keys Utilizadas**:
- `address`: Endereço do salão
- `phone`: Telefone fixo
- `whatsapp`: WhatsApp (formato: 5521999999999)
- `hours`: Horário de funcionamento

---

## Fluxo de Dados

### Agendamento de Cliente

```
1. Cliente seleciona serviço
   └─> API.getServices()
   
2. Cliente seleciona data
   └─> Gerado no frontend (próximos 14 dias)
   
3. Cliente seleciona horário
   └─> API.getTimeSlots(date)
   
4. Cliente preenche dados
   └─> Validação no frontend
   
5. Confirmação
   └─> API.createAppointment()
   └─> API.updateTimeSlot() (marca como indisponível)
   └─> Exibe sucesso + link WhatsApp
```

### Cancelamento de Agendamento (Admin)

```
1. Admin clica em cancelar
   └─> Confirmação
   
2. Sistema atualiza appointment
   └─> API.updateAppointment(id, {status: 'cancelled'})
   
3. Sistema libera horário
   └─> API.getTimeSlots(date) -> encontra slot
   └─> API.updateTimeSlot(id, {available: true})
   
4. Recarrega lista
   └─> Admin.loadAppointments()
```

### Geração de Horários em Lote

```
1. Admin define parâmetros
   - Data: YYYY-MM-DD
   - Início: HH:MM
   - Fim: HH:MM
   - Intervalo: minutos
   
2. Sistema calcula horários
   └─> Admin.calculateTimeSlots()
   
3. Sistema cria cada horário
   └─> Loop: API.createTimeSlot() para cada horário
   
4. Recarrega lista
   └─> Admin.loadSchedule()
```

---

## Design System

### Variáveis CSS

```css
/* Colors */
--primary: #D4AF37          /* Dourado */
--primary-dark: #B8941F
--primary-light: #F4E4B3
--secondary: #1A1A1A        /* Preto */
--success: #10B981          /* Verde */
--danger: #EF4444           /* Vermelho */

/* Typography */
--font-primary: 'Playfair Display', serif
--font-secondary: 'Inter', sans-serif

/* Spacing */
--spacing-xs: 0.5rem
--spacing-sm: 1rem
--spacing-md: 1.5rem
--spacing-lg: 2rem

/* Radius */
--radius-sm: 0.5rem
--radius-md: 1rem
--radius-lg: 1.5rem
```

### Componentes Reutilizáveis

**Botões**:
- `.btn` - Base
- `.btn-primary` - Ação principal (dourado)
- `.btn-secondary` - Ação secundária (branco)
- `.btn-success` - Sucesso (verde)
- `.btn-danger` - Perigo (vermelho)
- `.btn-large` - Tamanho grande
- `.btn-block` - Largura completa

**Cards**:
- `.service-card` - Card de serviço
- `.contact-card` - Card de contato
- `.appointment-card` - Card de agendamento
- `.admin-service-card` - Card de serviço (admin)

**Modais**:
- `.modal` - Container do modal
- `.modal-content` - Conteúdo
- `.modal-large` - Modal grande (900px)
- `.modal-small` - Modal pequeno (400px)
- `.modal-header` - Cabeçalho
- `.modal-body` - Corpo

---

## Animações e Transições

### Animações Definidas

```css
@keyframes fadeIn          /* Fade in suave */
@keyframes fadeOut         /* Fade out suave */
@keyframes slideUp         /* Slide de baixo para cima */
@keyframes spin            /* Rotação 360° */
@keyframes bounce          /* Pulo */
@keyframes scaleIn         /* Escala de 0 a 1 */
@keyframes pulse           /* Pulsação */
```

### Transitions

- Duração padrão: `0.3s`
- Timing: `cubic-bezier(0.4, 0, 0.2, 1)`
- Aplicado em: hover, focus, active states

---

## Responsividade

### Breakpoints

- **Desktop**: > 768px
- **Tablet**: 768px
- **Mobile**: < 768px

### Estratégias

- Grid responsivo com `auto-fill` e `minmax()`
- Flexbox com `flex-wrap`
- Media queries para ajustes específicos
- Touch-friendly (44px mínimo para toques)

---

## Performance

### Otimizações

- **CSS**: Variáveis CSS para reutilização
- **JS**: Event delegation onde possível
- **Imagens**: Uso de emojis e Font Awesome (sem imagens pesadas)
- **Cache**: Service Worker para recursos estáticos
- **API**: Filtros no servidor quando possível

### Métricas Alvo

- **FCP**: < 1.5s (First Contentful Paint)
- **LCP**: < 2.5s (Largest Contentful Paint)
- **FID**: < 100ms (First Input Delay)
- **CLS**: < 0.1 (Cumulative Layout Shift)

---

## Segurança

### Considerações

- ❌ **Sem autenticação**: Painel admin acessível a todos
- ⚠️ **Dados sensíveis**: Telefones de clientes visíveis
- ✅ **HTTPS**: Recomendado para produção
- ✅ **API**: Usa endpoints fornecidos pela plataforma

### Melhorias Futuras

- Adicionar autenticação admin
- Hash de senha
- Rate limiting
- Sanitização de inputs

---

## Testes

### Checklist de Testes

**Cliente**:
- [ ] Visualizar serviços
- [ ] Fazer agendamento completo
- [ ] Selecionar diferentes datas
- [ ] Ver horários indisponíveis
- [ ] Clicar em WhatsApp
- [ ] Receber confirmação

**Admin**:
- [ ] Visualizar agendamentos
- [ ] Filtrar por status
- [ ] Confirmar agendamento
- [ ] Cancelar agendamento
- [ ] Adicionar serviço
- [ ] Editar serviço
- [ ] Gerar horários
- [ ] Excluir horários
- [ ] Salvar configurações

**PWA**:
- [ ] Instalar no Android
- [ ] Instalar no iOS
- [ ] Funcionar offline (cache)
- [ ] Ícone na tela inicial

---

## Deployment

### Checklist Pré-Deploy

1. [ ] Testar todos os fluxos
2. [ ] Validar dados iniciais
3. [ ] Verificar WhatsApp
4. [ ] Testar em mobile
5. [ ] Validar PWA
6. [ ] Otimizar cache

### Deploy via Publish Tab

1. Ir para aba **Publish**
2. Clicar em **Publish**
3. Aguardar conclusão
4. Copiar URL fornecida
5. Testar URL em navegador
6. Compartilhar com clientes

---

## Manutenção

### Tarefas Regulares

**Diárias**:
- Backup de agendamentos críticos
- Responder clientes

**Semanais**:
- Adicionar horários para próxima semana
- Revisar serviços

**Mensais**:
- Limpar agendamentos antigos
- Atualizar preços se necessário

---

## Troubleshooting

### Problemas Comuns

**1. API não responde**
- Verificar conexão internet
- Verificar console do navegador
- Tentar em navegador diferente

**2. Service Worker não atualiza**
- Limpar cache do navegador
- Hard refresh (Ctrl + Shift + R)
- Desinstalar PWA e reinstalar

**3. Dados não salvam**
- Verificar console para erros
- Verificar conexão com API
- Validar formato dos dados

**4. WhatsApp não abre**
- Verificar formato do número (5521999999999)
- Testar em dispositivo diferente
- Verificar se WhatsApp está instalado

---

## Extensões Futuras

### Funcionalidades Sugeridas

1. **Autenticação Admin**
   - Login com senha
   - Sessão segura
   - Múltiplos níveis de acesso

2. **Notificações Push**
   - Lembrete de agendamento
   - Confirmações automáticas
   - Promoções

3. **Relatórios**
   - Faturamento mensal
   - Serviços mais vendidos
   - Horários mais procurados

4. **Sistema de Fila**
   - Clientes aguardando vaga
   - Notificação de cancelamento

5. **Integração Pagamento**
   - Pagamento antecipado
   - PIX, cartão
   - Comprovantes

---

## Contato Técnico

Para questões técnicas ou desenvolvimento adicional, consulte a documentação da plataforma ou entre em contato com o suporte.

---

**Versão**: 1.0.0  
**Data**: 2026-03-13  
**Autor**: Sistema de Desenvolvimento
