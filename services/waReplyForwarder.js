import { postToMakeWebhook } from './makeService.js';

export async function forwardReplyToMake(client, msg) {
  // Only incoming messages
  if (msg.fromMe) return;

  // Must be a reply
  if (!msg.hasQuotedMsg) return;

  const quoted = await msg.getQuotedMessage().catch(() => null);
  if (!quoted || !quoted.body) return;

  // 🔑 Detect order by OP-XXX
  const opMatch = quoted.body.match(/op-\d+/i);
  if (!opMatch) return;

  const contact = await msg.getContact().catch(() => null);
  const pushname = contact?.pushname || contact?.name || '';

  const sid = msg.id?.id || '';
  const dataId = `${msg.fromMe}_${msg.from}_${sid}`;
  const to = client?.info?.wid?._serialized || '';

  const payload = {
    event_type: 'message_received',
    instanceId: Number(process.env.WA_INSTANCE_ID || 0),
    data: {
      id: dataId,
      sid,
      from: msg.from,
      to,
      pushname,
      type: msg.type,
      body: msg.body, // <-- "R001"
      fromMe: msg.fromMe,
      time: msg.timestamp,
      quotedMsg: {
        id: quoted.id?.id,
        sid: quoted.id?.id,
        body: quoted.body, // <-- full order text
        fromMe: quoted.fromMe,
      },
    },
  };

  await postToMakeWebhook(process.env.MAKE_REPLY_WEBHOOK, payload);

  console.log('✅ Reply forwarded to Make:', {
    reply: msg.body,
    order: quoted.body.match(/OP-\d+/i)?.[0],
  });
}
