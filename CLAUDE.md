# CLAUDE.md — cade-meu-onibus-api

API REST (Bun + Fastify 5 + zod 4, TypeScript ESM) que expõe os dados da SPTrans com cache,
validação e respostas padronizadas. Documentação técnica completa em `DOCS.md`.

## Stack e runtime

- **Runtime: Bun** (nunca Node/ts-node): `bun <file>`, `bun test`, `bun install`.
- Gerenciador de pacotes: **bun** (`bun.lock`) — não introduzir outro lockfile.
- HTTP: **Fastify 5** + `fastify-type-provider-zod` — não usar `Bun.serve()` nem express aqui.
- Validação: **zod 4** — schemas no `schemas.ts` de cada módulo, tipos via `z.infer`.
- Bun carrega `.env` automaticamente — não usar dotenv.

## Scripts

- `bun run dev` — desenvolvimento com hot reload
- `bun run type-check` — `tsc --noEmit` (rodar antes de commitar)
- `bun run build` / `bun run start`

## Arquitetura (resumo)

- `src/modules/<domínio>/` — `routes.ts` (rotas declarativas via `registerRoute`), `schemas.ts`, `service.ts`
- `src/shared/` — `http/` (sptrans-client, error-handler, response-builder), `routing/`, `utils/` (cache, transformers), `validation/`
- Erros sempre via `ErrorHandler`; respostas via `ResponseBuilder`.
- Cache: 10 min para linhas, 30 s para posições de ônibus.
- Nunca expor dados brutos da SPTrans — sempre converter via `Transformers`.

Detalhes, exemplos e passo a passo para novos módulos: ver `DOCS.md`.
