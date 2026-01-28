import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        error: 'Invalid request',
        details: 'Поле "message" обязательно и должно быть строкой.',
      });
    }

    const trimmed = message.trim();
    if (!trimmed) {
      return res.status(400).json({
        error: 'Invalid request',
        details: 'Сообщение не может быть пустым.',
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'Server configuration error',
        details: 'OPENAI_API_KEY не задан. Добавьте ключ в .env.',
      });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: trimmed }],
      max_tokens: 1024,
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: 'Invalid API response',
        details: 'API вернул пустой ответ.',
      });
    }

    res.json({ reply });
  } catch (err) {
    console.error('Chat API error:', err);

    if (err.status === 401) {
      return res.status(401).json({
        error: 'Authentication failed',
        details: 'Неверный или истёкший API ключ OpenAI.',
      });
    }

    if (err.status === 429) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        details: 'Превышен лимит запросов. Попробуйте позже.',
      });
    }

    if (err.code === 'ENOTFOUND' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'Network error',
        details: 'Нет связи с OpenAI. Проверьте интернет.',
      });
    }

    res.status(500).json({
      error: 'Server error',
      details: err.message || 'Произошла ошибка при запросе к ChatGPT.',
    });
  }
});

app.get('/api/health', (_, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
