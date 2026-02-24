import express from 'express';
import expressAsyncHandler from 'express-async-handler';
import { sendOrderWhatsAppMessage } from '../services/whatsappService.js';

const msgRouter = express.Router();

msgRouter.get(
  '/',
  expressAsyncHandler(async (req, res) => {
    res.send({
      company: 'Insumos Industriales Mecaloy',
      appName: 'Ordenes de Proceso',
      status: 'ok',
    });
  }),
);

msgRouter.post(
  '/webhook',
  expressAsyncHandler(async (req, res) => {
    const secret = req.headers['x-webhook-secret'];
    if (secret !== process.env.WEBHOOK_SECRET) {
      return res.status(401).json({ ok: false, error: 'unauthorized' });
    }

    const payload = req.body;
    console.log('📩 AppSheet payload:', JSON.stringify(payload, null, 2));

    // 🔹 Get recipients from env
    const recipients = (process.env.WA_RECIPIENTS || '')
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);

    if (!recipients.length) {
      return res.status(500).json({ ok: false, error: 'No WhatsApp recipients configured' });
    }

    const results = [];

    // 🔹 Send sequentially (recommended)
    for (const to of recipients) {
      try {
        const r = await sendOrderWhatsAppMessage(payload, to);
        results.push({ to, ok: true });
      } catch (err) {
        console.error(`❌ Failed sending to ${to}:`, err?.message || err);
        results.push({ to, ok: false, error: err?.message || 'send_failed' });
      }
    }

    return res.status(200).json({
      ok: true,
      sent: results.filter((r) => r.ok).length,
      results,
    });
  }),
);

export default msgRouter;
