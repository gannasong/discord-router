# Discord Router

Lightweight Discord bot relay service that forwards messages from specific Discord channels to an n8n webhook endpoint.

## Architecture

```
Discord message → discord-router (Gateway listener) → POST to n8n webhook → n8n workflow
```

## Setup

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DISCORD_BOT_TOKEN` | Discord bot token |
| `DISCORD_CHANNEL_IDS` | Channel IDs to monitor (comma-separated) |
| `N8N_WEBHOOK_URL` | n8n webhook endpoint URL |
| `N8N_WEBHOOK_SECRET` | Webhook auth secret (sent as `X-Webhook-Secret` header) |

### Run locally

```bash
npm install
npm start
```

### Deploy to Zeabur

1. Connect this repo in Zeabur dashboard
2. Set environment variables
3. Deploy

## Webhook POST body

```json
{
  "source": "discord",
  "text": "message content",
  "author": {
    "id": "user_id",
    "username": "username",
    "displayName": "Display Name"
  },
  "channel_id": "channel_id",
  "message_id": "message_id",
  "message_reference": null
}
```

`message_reference` contains `{ "message_id": "..." }` when the message is a reply.
