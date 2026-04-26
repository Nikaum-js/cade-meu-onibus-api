# 🚌 Cadê Meu Ônibus API - Documentação Técnica

## 📋 Visão Geral

API REST moderna que converte os endpoints confusos da SPTrans em uma interface limpa e intuitiva, com cache inteligente, autenticação transparente e validação robusta.

## 🏗️ Arquitetura

### **Estrutura de Diretórios**

```
src/
├── modules/                 # Módulos de domínio
│   └── lines/              # Módulo de linhas de ônibus
│       ├── routes.ts       # Definição declarativa das rotas
│       ├── schemas.ts      # Validação Zod + tipos TypeScript
│       └── service.ts      # Lógica de negócio + transformações
├── shared/                 # Utilitários compartilhados
│   ├── http/              # Comunicação HTTP
│   │   ├── error-handler.ts    # Tratamento centralizado de erros
│   │   ├── response-builder.ts # Construção de respostas padronizadas
│   │   └── sptrans-client.ts   # Cliente SPTrans com auth automática
│   ├── routing/           # Sistema de roteamento
│   │   ├── route-helpers.ts    # Utilitários de rota
│   │   └── route-registry.ts   # Registro declarativo de rotas
│   ├── utils/             # Utilitários gerais
│   │   ├── cache.ts           # Sistema de cache em memória
│   │   └── transformers.ts    # Transformações de dados SPTrans
│   └── validation/        # Validação e schemas
│       ├── error-schemas.ts   # Schemas de erro padronizados
│       └── validators.ts      # Validadores reutilizáveis
└── server.ts              # Configuração do servidor Fastify
```

## 🔧 Padrões Técnicos

### **1. Roteamento Declarativo**

```typescript
// ✅ PADRÃO: Configuração declarativa
const routes: RouteConfig[] = [
  {
    path: '/api/lines/search',
    method: 'GET',
    query: searchQuerySchema,
    response: z.array(lineSchema),
    handler: async (_, { query }) => {
      const { lines, cached } = await linesService.searchLines(query.trim());
      return { data: lines, cached };
    }
  }
];

routes.forEach(route => registerRoute(fastify, route));
```

### **2. Validação com Zod**

```typescript
// ✅ PADRÃO: Schemas Zod para validação + inferência de tipos
export const searchQuerySchema = z.object({
  query: z.string().min(2, 'Query deve ter pelo menos 2 caracteres').max(50, 'Query muito longa')
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;
```

### **3. Tratamento de Erros Centralizado**

```typescript
// ✅ PADRÃO: Error handling unificado
try {
  const result = await service.method();
  return ResponseBuilder.createSuccessResponse(result.data, result.cached, startTime);
} catch (error) {
  return ErrorHandler.handleSPTransError(error, reply, logger);
}
```

### **4. Transformação de Dados**

```typescript
// ✅ PADRÃO: Transformadores estáticos
export class Transformers {
  static transformLine(sptransLine: SPTransLineResponse): Line {
    return {
      lineId: sptransLine.cl,
      lineNumber: sptransLine.lt,
      serviceType: this.transformServiceType(sptransLine.tl),
      direction: this.transformDirection(sptransLine.sl),
      isCircular: sptransLine.lc,
      fromTerminal: sptransLine.tp,
      toTerminal: sptransLine.ts,
      displayName: this.generateDisplayName(sptransLine)
    };
  }
}
```

## 🚀 Endpoints da API

### **GET /api/lines/search**
Busca linhas por número ou nome.

**Query Parameters:**
- `query` (string, min: 2, max: 50): Termo de busca

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "lineId": 1273,
      "lineNumber": "8000",
      "serviceType": "regular",
      "direction": "outbound",
      "isCircular": false,
      "fromTerminal": "PCA.RAMOS DE AZEVEDO",
      "toTerminal": "TERMINAL LAPA",
      "displayName": "8000-10 PCA.RAMOS DE AZEVEDO ↔ TERMINAL LAPA"
    }
  ],
  "meta": {
    "cached": false,
    "responseTime": "145ms",
    "timestamp": "2024-09-20T15:30:00Z"
  }
}
```

### **GET /api/lines/{lineId}/buses**
Posições dos ônibus em tempo real.

**Path Parameters:**
- `lineId` (number): ID da linha

**Response:**
```json
{
  "success": true,
  "data": {
    "lineId": 1273,
    "referenceTime": "19:57",
    "buses": [
      {
        "vehicleId": "11433",
        "latitude": -23.540150,
        "longitude": -46.64414075,
        "isAccessible": false,
        "lastUpdate": "2017-05-07T22:57:02Z",
        "status": "active"
      }
    ],
    "totalBuses": 1
  },
  "meta": {
    "cached": false,
    "responseTime": "89ms",
    "timestamp": "2024-09-20T15:30:00Z"
  }
}
```

### **GET /api/lines/{lineId}/details**
Detalhes completos da linha + posições dos ônibus.

## ⚙️ Configuração

### **Variáveis de Ambiente**

```bash
# SPTrans API Token (obrigatório)
SPTRANS_TOKEN=sua_chave_da_sptrans

# Server Configuration
PORT=3000

# Cache Configuration (em segundos)
CACHE_TTL_LINES=600   # 10 minutos para busca de linhas
CACHE_TTL_BUSES=30    # 30 segundos para posições dos ônibus
```

### **Scripts Disponíveis**

```bash
bun dev          # Desenvolvimento com hot reload
bun start        # Produção
bun build        # Build do projeto
bun type-check   # Verificação de tipos TypeScript
```

## 🧩 Como Adicionar Novos Módulos

### **1. Criar Estrutura do Módulo**

```bash
mkdir -p src/modules/paradas
```

### **2. Criar Schemas (paradas/schemas.ts)**

```typescript
import { z } from 'zod';

export const stopSearchSchema = z.object({
  query: z.string().min(2).max(50)
});

export const stopSchema = z.object({
  stopId: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number()
});

export type StopSearch = z.infer<typeof stopSearchSchema>;
export type Stop = z.infer<typeof stopSchema>;
```

### **3. Criar Service (paradas/service.ts)**

```typescript
export class StopsService {
  // Implementar lógica de negócio
}
```

### **4. Criar Routes (paradas/routes.ts)**

```typescript
import { registerRoute, type RouteConfig } from '../../shared/routing/route-registry';

export async function stopsRoutes(fastify: FastifyInstance) {
  const routes: RouteConfig[] = [
    {
      path: '/api/stops/search',
      method: 'GET',
      query: stopSearchSchema,
      response: z.array(stopSchema),
      handler: async (_, { query }) => stopsService.search(query)
    }
  ];

  routes.forEach(route => registerRoute(fastify, route));
}
```

### **5. Registrar no Server**

```typescript
// src/server.ts
import { stopsRoutes } from './modules/paradas/routes';

fastify.register(stopsRoutes);
```

## 🛡️ Boas Práticas

### **✅ DOs**

- Use o sistema de roteamento declarativo
- Valide entradas com schemas Zod
- Use transformadores para converter dados SPTrans
- Aplique cache apropriado (10min linhas, 30s posições)
- Trate erros com ErrorHandler centralizado
- Mantenha consistência nos nomes de arquivos e pastas

### **❌ DON'Ts**

- Não duplique lógica de validação ou error handling
- Não hardcode valores de configuração
- Não exponha dados brutos da SPTrans
- Não ignore o sistema de cache
- Não crie arquivos fora da estrutura padrão

## 📐 Convenções de Código

### **Nomenclatura**
- **kebab-case** para arquivos (`error-handler.ts`, `sptrans-client.ts`)
- **PascalCase** para classes e tipos (`ResponseBuilder`, `RouteConfig`)
- **camelCase** para variáveis e funções (`linesService`, `registerRoute`)

### **Ordem de Imports**
1. Bibliotecas externas (`fastify`, `zod`)
2. Imports do mesmo módulo (`./service`, `./schemas`)
3. Imports de outros módulos (`../../shared/...`)

Imports relativos **sem extensão** (`./service`, não `./service.js`).

### **Antes de Commitar**
- `bun run type-check` deve passar sem erros
- Tratamento de erro e cache configurados adequadamente
- Documentação atualizada quando o comportamento mudar

## 🏃‍♂️ Performance

### **Cache Strategy**
- **Linhas**: 10 minutos (dados estáticos)
- **Posições**: 30 segundos (dados dinâmicos)
- **Rate Limiting**: 60 req/min por IP

### **Otimizações SPTrans**
- Autenticação automática com reuso de sessão
- Retry logic com exponential backoff
- Timeout de 2 minutos por request
- Session TTL de 50 minutos

## 🔍 Monitoramento

### **Health Check**
```bash
curl http://localhost:3000/health
```

### **Logs Estruturados**
- Request/Response timing
- Error tracking detalhado
- Cache hit/miss ratio
- SPTrans authentication status

## 🚀 Deploy

A API está otimizada para deploy com:
- **Bun** como runtime
- **Docker** containers
- **PM2** para process management
- **NGINX** como reverse proxy

---

**Versão da Documentação:** 2.0
**Última Atualização:** 20 Set 2024
**Padrão de Arquitetura:** Modular + Declarativo + Type-Safe