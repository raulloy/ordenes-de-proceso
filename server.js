import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import msgRouter from './routes/msgRouter.js';
import { initWhatsApp } from './services/whatsappClient.js';

dotenv.config();

const app = express();
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/msg', msgRouter);

const port = process.env.PORT || 5000;

app.listen(port, async () => {
  console.log(`Server running at http://localhost:${port}`);

  // Start WhatsApp client
  try {
    await initWhatsApp();
  } catch (err) {
    console.error('Failed to init WhatsApp:', err?.message || err);
  }
});
