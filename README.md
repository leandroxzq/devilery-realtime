# Delivery Realtime

Mini-prototipo academico de notificacoes em tempo real para um usuario logado em uma tela de "Meus Pedidos".

## Stack

- Frontend: Next.js (App Router) + TypeScript + Tailwind + Socket.IO client
- Backend: Node.js + Express + TypeScript + Socket.IO + NATS (JetStream)
- Mensageria: NATS com JetStream
- Persistencia: memoria (sem banco)

## Estrutura

```text
delivery-realtime/
  backend/
    src/
      config/
      controllers/
      mocks/
      nats/
      routes/
      services/
      sockets/
      types/
  frontend/
    src/
      app/
      components/
      lib/
      types/
  docker-compose.yml
  package.json
  README.md
```

## Fluxo de mensagens

1. Frontend chama `POST /api/me/orders/:id/status`.
2. Backend publica evento no subject `pedidos.status` (JetStream).
3. Consumer do backend consome o evento.
4. Backend atualiza pedido em memoria e cria notificacao em memoria.
5. Backend emite payload realtime via Socket.IO (`orders:status-updated`).
6. Frontend atualiza card do pedido, badge da navbar e drawer de notificacoes sem refresh.

## Requisitos

- Node.js 20+
- npm 10+
- Docker + Docker Compose

## Configuracao de ambiente

Na pasta raiz `delivery-realtime`:

PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

Linux/macOS:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

## Subir NATS (JetStream)

```bash
docker compose up -d
```

Portas:

- `4222`: cliente NATS
- `8222`: monitoramento NATS (`http://localhost:8222`)

## Instalar dependencias

Na raiz:

```bash
npm install
```

## Rodar backend

Terminal 1 (raiz):

```bash
npm run dev:backend
```

Backend em: `http://localhost:4000`

### Endpoints

- `GET /api/me/orders`
- `POST /api/me/orders/:id/status`
- `GET /api/me/notifications`
- `PATCH /api/me/notifications/:id/read`
- `PATCH /api/me/notifications/read-all`
- `GET /api/debug/notifications-delivery`
- `POST /api/debug/notifications-delivery`

Exemplo de payload de status:

```json
{
  "status": "ENVIADO"
}
```

Exemplo de payload debug:

```json
{
  "enabled": false
}
```

## Rodar frontend

Terminal 2 (raiz):

```bash
npm run dev:frontend
```

Frontend em: `http://localhost:3000`

## Teste pratico de resiliencia (mensageria salva backlog)

1. Deixe backend, frontend e NATS rodando.
2. Desative a disponibilizacao de notificacoes:

PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/debug/notifications-delivery -ContentType 'application/json' -Body '{"enabled": false}'
```

3. Gere eventos (clique nos botoes de status no frontend ou use `POST /api/me/orders/:id/status`).
4. Observe que os eventos sao publicados, mas o consumer faz `nak` e o frontend nao recebe atualizacao naquele momento.
5. Reative a disponibilizacao:

PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/debug/notifications-delivery -ContentType 'application/json' -Body '{"enabled": true}'
```

6. Veja os eventos pendentes sendo reprocessados e aparecendo no frontend.

## Dados mockados iniciais

Os dados iniciais de pedidos e notificacoes sao carregados automaticamente quando o backend inicia.

## Logs esperados no backend

- `[NATS] conectado ao NATS`
- `[NATS] stream criado/verificado`
- `[NATS] evento publicado`
- `[NATS] evento consumido`
- `[NATS] processamento falhou, evento sera reentregue`
- `[SOCKET] notificacao emitida ao frontend`

## Observacoes tecnicas

- Sem banco de dados por design (demo academica).
- API de notificacoes persiste em memoria enquanto o backend estiver ligado.
- Reconexao basica:
  - NATS: `maxReconnectAttempts=-1` e monitoramento de status.
  - Socket.IO client: reconexao automatica configurada.
- Historico por pedido exibido em ordem cronologica.
