import qrcode from 'qrcode-terminal';
import pkg from 'whatsapp-web.js';
import { forwardReplyToMake } from './waReplyForwarder.js';

const { Client, LocalAuth } = pkg;

let client = null;
let isReady = false;

export function getWhatsAppClient() {
  if (client) return client;

  client = new Client({
    authStrategy: new LocalAuth({
      clientId: process.env.WA_CLIENT_ID || 'default',
    }),
    puppeteer: {
      headless: true,
      // You can add args if needed later (e.g., on Linux servers)
      // args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', (qr) => {
    isReady = false;
    console.log('📲 WhatsApp QR received. Scan it with your phone:');
    qrcode.generate(qr, { small: true });
  });

  client.on('authenticated', () => {
    console.log('✅ WhatsApp authenticated');
  });

  client.on('ready', () => {
    isReady = true;
    console.log('🚀 WhatsApp client is ready');
  });

  //   client.on('message', async (msg) => {
  //     try {
  //       await forwardReplyToMake(client, msg);
  //     } catch (err) {
  //       console.error('❌ Failed forwarding reply to Make:', err?.message || err);
  //     }
  //   });

  client.on('message', async (msg) => {
    try {
      console.log('📩 Incoming WhatsApp message:', {
        from: msg.from,
        body: msg.body,
        hasQuotedMsg: msg.hasQuotedMsg,
        fromMe: msg.fromMe,
      });

      if (msg.hasQuotedMsg) {
        const quoted = await msg.getQuotedMessage();
        console.log('↩️ Quoted message preview:', quoted?.body?.slice(0, 200));
      }

      await forwardReplyToMake(client, msg);
    } catch (err) {
      console.error('❌ Failed forwarding reply to Make:', err?.message || err);
    }
  });

  client.on('auth_failure', (msg) => {
    isReady = false;
    console.error('❌ WhatsApp auth failure:', msg);
  });

  client.on('disconnected', (reason) => {
    isReady = false;
    console.error('⚠️ WhatsApp disconnected:', reason);
  });

  return client;
}

export async function initWhatsApp() {
  const c = getWhatsAppClient();
  await c.initialize();
}

export function waIsReady() {
  return isReady;
}
