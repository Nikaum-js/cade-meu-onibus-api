# 🚌 Cadê Meu Ônibus API

API REST moderna que transforma os endpoints confusos da SPTrans em uma interface limpa e intuitiva.

## ✨ Features

- 🔄 **Transformação de dados** - Converte responses SPTrans em JSON limpo
- 🚀 **Cache inteligente** - 10min para linhas, 30s para posições
- 🔐 **Autenticação transparente** - Gerencia auth SPTrans automaticamente
- ✅ **Validação rigorosa** - Schemas Zod com type safety
- 🎯 **Rate limiting** - 60 req/min por IP
- 📊 **Logs estruturados** - Monitoramento completo
- 🛡️ **Error handling robusto** - Tratamento centralizado de erros

## 🚀 Quick Start

### 1. Instalar dependências
```bash
bun install
```

### 2. Configurar ambiente
```bash
cp .env.example .env
# Edite .env e adicione seu token SPTrans
```

### 3. Executar
```bash
# Desenvolvimento
bun dev

# Produção
bun start
```

### 4. Testar
```bash
curl "http://localhost:3000/api/lines/search?query=8000"
```

## 📋 Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/lines/search?query={termo}` | Busca linhas de ônibus |
| `GET` | `/api/lines/{lineId}/buses` | Posições dos ônibus em tempo real |
| `GET` | `/api/lines/{lineId}/details` | Detalhes da linha + posições |
| `GET` | `/health` | Health check da API |

## 🛠️ Scripts

```bash
bun dev          # Desenvolvimento com hot reload
bun start        # Produção
bun build        # Build do projeto
bun type-check   # Verificação TypeScript
```

## 📖 Documentação

Veja [DOCS.md](./DOCS.md) para documentação técnica completa.

## 🏗️ Arquitetura

```
src/
├── modules/           # Módulos de domínio
│   └── lines/        # Linhas de ônibus
├── shared/           # Utilitários compartilhados
│   ├── http/        # Comunicação HTTP
│   ├── routing/     # Sistema de roteamento
│   ├── utils/       # Utilitários gerais
│   └── validation/  # Validação e schemas
└── server.ts        # Configuração do servidor
```

## 🔧 Stack Tecnológica

- **[Bun](https://bun.com)** - Runtime JavaScript ultra-rápido
- **[Fastify](https://fastify.dev)** - Framework web performático
- **[Zod](https://zod.dev)** - Validação com type safety
- **TypeScript** - Type safety e DX
- **Pino** - Logging estruturado

---

Criado com ❤️ usando [Bun](https://bun.com)
