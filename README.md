# 💇‍♀️ Glaucia Andrade - Estúdio de Beleza

## Sistema de Agendamento Online - PWA

Sistema profissional e inovador de gerenciamento de turnos para o **Glaucia Andrade Estúdio de Beleza**, localizado no Maracanã, Rio de Janeiro.

---

## 🌟 Visão Geral

Esta é uma aplicação web PWA (Progressive Web App) completa que permite:

- **Para Clientes**: Visualizar serviços, horários disponíveis e fazer agendamentos de forma rápida e intuitiva
- **Para o Salão**: Gerenciar agendamentos, serviços, horários e configurações através de um painel administrativo completo
- **Integração WhatsApp**: Comunicação direta com clientes via WhatsApp

---

## ✨ Funcionalidades Implementadas

### 👥 Área do Cliente

✅ **Visualização de Serviços**
- Lista completa de serviços oferecidos
- Informações de preço e duração
- Design elegante com cards responsivos

✅ **Sistema de Agendamento em 5 Passos**
1. Seleção do serviço desejado
2. Escolha da data (calendário interativo)
3. Seleção do horário disponível
4. Preenchimento de dados pessoais
5. Confirmação do agendamento

✅ **Informações de Contato**
- Endereço completo
- Telefone e WhatsApp
- Horário de funcionamento

✅ **Integração WhatsApp**
- Botão para contato direto
- Confirmação de agendamento via WhatsApp

### 🔐 Painel Administrativo

✅ **Gerenciamento de Agendamentos**
- Visualização de todos os agendamentos
- Filtros por status (Pendente, Confirmado, Concluído, Cancelado)
- Filtro por data
- Alteração de status
- Cancelamento de agendamentos
- Contato direto com cliente via WhatsApp
- Visualização de observações do cliente

✅ **Gerenciamento de Serviços**
- Adicionar novos serviços
- Editar serviços existentes
- Ativar/desativar serviços
- Excluir serviços
- Definir nome, duração e preço

✅ **Gerenciamento de Horários**
- Geração em lote de horários por data
- Definir horário inicial, final e intervalo
- Visualização de horários por data
- Status visual (disponível/ocupado)
- Exclusão de horários

✅ **Configurações do Salão**
- Editar endereço
- Editar telefone
- Editar WhatsApp
- Editar horário de funcionamento
- Alterações refletidas automaticamente na área do cliente

### 📱 Recursos PWA

✅ **Instalável**
- Pode ser instalado no celular como um app nativo
- Ícone na tela inicial
- Funciona em tela cheia

✅ **Cache Inteligente**
- Service Worker implementado
- Funciona offline (recursos estáticos)
- Atualização automática de cache

✅ **Responsivo**
- Design adaptável para mobile, tablet e desktop
- Touch-friendly
- Navegação otimizada para mobile

---

## 🎨 Design e UX

### Paleta de Cores Profissional
- **Primário**: Dourado (#D4AF37) - Elegância e sofisticação
- **Secundário**: Preto (#1A1A1A) - Modernidade e contraste
- **Sucesso**: Verde (#10B981)
- **Perigo**: Vermelho (#EF4444)

### Características do Design
- ✨ Animações suaves e transições fluidas
- 🎯 Interface intuitiva e moderna
- 📐 Layout responsivo e adaptável
- 🌈 Gradientes elegantes
- 💫 Efeitos visuais inovadores
- ♿ Acessível e inclusivo

---

## 📊 Estrutura de Dados

### Tabelas Criadas

1. **services** - Serviços oferecidos
   - `id` (text): ID único
   - `name` (text): Nome do serviço
   - `duration` (number): Duração em minutos
   - `price` (number): Preço do serviço
   - `active` (bool): Se está ativo

2. **time_slots** - Horários disponíveis
   - `id` (text): ID único
   - `date` (text): Data no formato YYYY-MM-DD
   - `time` (text): Horário no formato HH:MM
   - `available` (bool): Se está disponível
   - `service_id` (text): ID do serviço agendado

3. **appointments** - Agendamentos
   - `id` (text): ID único
   - `client_name` (text): Nome do cliente
   - `client_phone` (text): Telefone do cliente
   - `service_id` (text): ID do serviço
   - `service_name` (text): Nome do serviço
   - `date` (text): Data do agendamento
   - `time` (text): Horário do agendamento
   - `status` (text): pending, confirmed, cancelled, completed
   - `notes` (text): Observações

4. **settings** - Configurações do salão
   - `id` (text): ID único
   - `key` (text): Chave da configuração
   - `value` (text): Valor da configuração

---

## 🗂️ Estrutura do Projeto

```
glaucia-andrade-studio/
│
├── index.html                 # Página principal
├── manifest.json              # Manifesto PWA
├── service-worker.js          # Service Worker para PWA
│
├── css/
│   └── style.css             # Estilos principais
│
└── js/
    ├── api.js                # Wrapper da RESTful Table API
    ├── app.js                # Lógica principal da aplicação
    ├── booking.js            # Sistema de agendamento
    └── admin.js              # Painel administrativo
```

---

## 🚀 Como Usar

### Para Clientes

1. **Acesse a página inicial**
2. **Visualize os serviços** disponíveis com preços
3. **Clique em "Agendar Horário"** para iniciar
4. **Siga os 5 passos**:
   - Escolha o serviço
   - Selecione a data
   - Escolha o horário
   - Preencha seus dados
   - Confirme o agendamento
5. **Receba a confirmação** e opção de confirmar via WhatsApp

### Para Administradores

1. **Clique no ícone de admin** (escudo) no canto superior direito
2. **Acesse as abas**:
   - **Agendamentos**: Gerencie todos os agendamentos
   - **Serviços**: Adicione, edite ou remova serviços
   - **Horários**: Crie horários disponíveis
   - **Configurações**: Atualize informações do salão
3. **Gerencie em tempo real** todos os aspectos do negócio

---

## 📋 Dados Pré-Configurados

### Serviços Cadastrados (16 serviços)

**Cabelo:**
- Corte Feminino - R$ 60,00 (45 min)
- Corte Masculino - R$ 40,00 (30 min)
- Escova - R$ 50,00 (60 min)
- Progressiva - R$ 200,00 (180 min)
- Botox Capilar - R$ 150,00 (120 min)
- Hidratação - R$ 70,00 (60 min)
- Coloração - R$ 120,00 (120 min)
- Mechas / Ombré Hair - R$ 250,00 (180 min)

**Mãos e Pés:**
- Manicure - R$ 30,00 (45 min)
- Pedicure - R$ 35,00 (60 min)
- Mão e Pé - R$ 48,00 (90 min)
- Spa dos Pés - R$ 80,00 (90 min)
- Unhas em Gel - R$ 100,00 (90 min)

**Estética:**
- Design de Sobrancelha - R$ 25,00 (30 min)
- Depilação Facial - R$ 30,00 (30 min)
- Extensão de Cílios - R$ 120,00 (120 min)

### Horários Disponíveis

Horários pré-cadastrados para os próximos 3 dias:
- **Manhã**: 09:00 às 12:00 (intervalos de 30 min)
- **Tarde**: 14:00 às 17:00 (intervalos de 30 min)

### Informações de Contato

- **Endereço**: Rua São Francisco Xavier, 649 - Maracanã, RJ
- **Telefone**: (21) 2495-1756
- **WhatsApp**: (21) 99771-7854
- **Horário**: Seg-Sáb: 8h às 18h

---

## 🔄 API RESTful Utilizada

A aplicação utiliza a **RESTful Table API** para gerenciamento de dados:

### Endpoints Utilizados:

- `GET /tables/{table}` - Listar registros
- `GET /tables/{table}/{id}` - Obter registro específico
- `POST /tables/{table}` - Criar novo registro
- `PUT /tables/{table}/{id}` - Atualizar registro completo
- `PATCH /tables/{table}/{id}` - Atualizar parcialmente
- `DELETE /tables/{table}/{id}` - Deletar registro

---

## 🎯 Funcionalidades Futuras Sugeridas

### Em Desenvolvimento Futuro

❌ **Notificações Push**
- Lembretes de agendamento
- Confirmações automáticas

❌ **Sistema de Avaliações**
- Clientes podem avaliar serviços
- Feedback público

❌ **Programa de Fidelidade**
- Pontos por agendamento
- Descontos especiais

❌ **Múltiplos Profissionais**
- Agendamento por profissional
- Agenda individual

❌ **Galeria de Trabalhos**
- Fotos de serviços realizados
- Portfolio visual

❌ **Sistema de Pagamento Online**
- Pagamento antecipado
- Integração com gateways

❌ **Relatórios e Analytics**
- Dashboard de métricas
- Relatórios de faturamento

---

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilização moderna com variáveis CSS, gradientes, animações
- **JavaScript (ES6+)** - Lógica da aplicação
- **PWA** - Service Worker, Manifest, instalável
- **RESTful API** - Persistência de dados
- **Font Awesome** - Ícones
- **Google Fonts** - Tipografia (Playfair Display + Inter)

---

## 📱 Compatibilidade

### Navegadores Suportados
- ✅ Chrome/Edge (recomendado)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

### Dispositivos
- ✅ Desktop (Windows, Mac, Linux)
- ✅ Mobile (iOS, Android)
- ✅ Tablet

---

## 📖 Como Instalar como PWA

### No Android:
1. Abra a aplicação no Chrome
2. Toque no menu (três pontos)
3. Selecione "Adicionar à tela inicial"
4. Confirme a instalação

### No iOS:
1. Abra a aplicação no Safari
2. Toque no botão de compartilhar
3. Selecione "Adicionar à Tela de Início"
4. Confirme

### No Desktop:
1. Abra a aplicação no Chrome/Edge
2. Clique no ícone de instalação na barra de endereço
3. Confirme a instalação

---

## 🎓 Próximos Passos Recomendados

1. **Testar todos os fluxos** de agendamento e administração
2. **Adicionar mais horários** através do painel admin
3. **Personalizar serviços** conforme necessidade
4. **Divulgar o link** do app para clientes
5. **Treinar equipe** no uso do painel administrativo
6. **Monitorar agendamentos** regularmente
7. **Responder clientes** via WhatsApp
8. **Manter horários atualizados** semanalmente

---

## 📞 Suporte

Para dúvidas sobre o uso da aplicação:
- WhatsApp: (21) 99771-7854
- Email: contato@glauciaandrade.com.br

---

## 📄 Licença

© 2026 Glaucia Andrade Estúdio de Beleza - Todos os direitos reservados

---

## 🙏 Agradecimentos

Sistema desenvolvido com foco em **experiência do usuário**, **design inovador** e **funcionalidade profissional** para elevar o atendimento do Glaucia Andrade Estúdio de Beleza a um novo patamar digital.

**Você ainda mais maravilhosa!** 💇‍♀️✨
