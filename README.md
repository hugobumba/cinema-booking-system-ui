# Cinema Booking System UI

Frontend em React + TypeScript para o Cinema Booking System API.

## Setup

1. Instalar dependências:
   ```bash
   npm install
   ```
2. Configurar variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
3. Executar aplicação:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run lint` — valida ESLint
- `npm run format:check` — valida Prettier
- `npm run test` — executa testes (Vitest)
- `npm run build` — type-check + build
- `npm run generate:types` — gera tipos OpenAPI

## Estrutura

```text
src/
  app/         # bootstrap, router
  features/    # módulos por funcionalidade
  shared/      # tema, layout, api e utilitários
```
