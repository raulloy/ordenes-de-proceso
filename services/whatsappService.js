import { waIsReady, getWhatsAppClient } from './whatsappClient.js';
import { formatOrderMessage } from '../utils/formatOrderMessages.js';

function toChatId(phone) {
  const cleaned = String(phone || '').replace(/[^\d]/g, '');
  if (!cleaned) throw new Error('Missing recipient phone number');
  return `${cleaned}@c.us`;
}

export async function sendOrderWhatsAppMessage(order, toPhone) {
  if (!waIsReady()) {
    throw new Error('WhatsApp client not ready. Scan QR / wait for ready.');
  }

  const client = getWhatsAppClient();
  const chatId = toChatId(toPhone);

  const text = formatOrderMessage(order);
  await client.sendMessage(chatId, text);

  return { sent: 1, to: chatId };
}
