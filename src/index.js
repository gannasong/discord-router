import { Client, GatewayIntentBits } from 'discord.js';

// --- Startup validation ---
const required = ['DISCORD_BOT_TOKEN', 'DISCORD_CHANNEL_IDS', 'N8N_WEBHOOK_URL', 'N8N_WEBHOOK_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing env var: ${key}`);
  }
}

const CHANNEL_IDS = new Set(
  process.env.DISCORD_CHANNEL_IDS.split(',').map(s => s.trim())
);

// --- Discord client ---
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on('messageCreate', async (message) => {
  // Ignore bot messages (including our own)
  if (message.author.bot) return;

  // Only relay messages from monitored channels
  if (!CHANNEL_IDS.has(message.channelId)) return;

  const body = {
    source: 'discord',
    text: message.content,
    author: {
      id: message.author.id,
      username: message.author.username,
      displayName: message.member?.displayName ?? message.author.username,
    },
    channel_id: message.channelId,
    message_id: message.id,
    message_reference: message.reference
      ? { message_id: message.reference.messageId }
      : null,
  };

  try {
    const res = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': process.env.N8N_WEBHOOK_SECRET,
      },
      body: JSON.stringify(body),
    });
    console.log(`[relay] forwarded ${message.id} → n8n ${res.status}`);
  } catch (err) {
    console.error(`[relay] failed ${message.id}:`, err.message);
  }
});

client.once('clientReady', () => {
  console.log(`[relay] online as ${client.user.tag}, watching ${CHANNEL_IDS.size} channel(s)`);
});

client.login(process.env.DISCORD_BOT_TOKEN);
