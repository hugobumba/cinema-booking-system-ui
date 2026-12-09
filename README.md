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

## Auth Security Notes

- Access token is persisted in `localStorage` for UX simplicity.
- This approach is vulnerable to token theft in case of XSS.
- UI logout clears local state, cache, and storage, but it does not revoke JWT server-side.
- API token expiration is enforced on protected endpoints; expired sessions are cleared after a `401` response.
- Showtime timestamps are rendered in the browser local timezone because API payloads currently use zone-less date-times.

