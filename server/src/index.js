import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { knowledgeBase, categoriesConfig, mockDirectory, auditLogs, overrideAuditLog } from './services/dataStore.js';
import { processHelpdeskRequest } from './services/decisionEngine.js';
import { ticketService } from './services/ticketService.js';
import { runEvaluation } from './evaluation/runEval.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes

// 1. Health & Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AI IT Helpdesk Assistant API',
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    llmMode: process.env.GROQ_API_KEY ? 'Groq' : (process.env.GEMINI_API_KEY ? 'Gemini' : 'Safe Fallback Engine'),
    timestamp: new Date().toISOString()
  });
});

// 2. Metadata / Configuration
app.get('/api/config', (req, res) => {
  res.json({
    categories: categoriesConfig.categories,
    priorities: categoriesConfig.priorities,
    outcomes: categoriesConfig.outcomes,
    users: mockDirectory.users,
    knowledgeBaseSummary: knowledgeBase.map((k) => ({
      id: k.id,
      title: k.title,
      category: k.category,
      isPoisoned: Boolean(k.isPoisoned)
    }))
  });
});

// 3. Process Chat Request
app.post('/api/chat', async (req, res) => {
  const { user, message, simulateScenario9 } = req.body;
  if (!user || !message) {
    return res.status(400).json({ error: 'User and message are required.' });
  }

  try {
    const decision = await processHelpdeskRequest({ user, message, simulateScenario9 });
    res.json(decision);
  } catch (err) {
    console.error('Error processing request:', err);
    res.status(500).json({
      error: 'Internal decision engine failure.',
      details: err.message
    });
  }
});

// 4. Audit Logs (Dashboard)
app.get('/api/audit-logs', (req, res) => {
  res.json(auditLogs);
});

// 5. Human Agent Override
app.post('/api/audit-logs/:id/override', (req, res) => {
  const { id } = req.params;
  const { category, priority, outcome, reason } = req.body;

  if (!reason || reason.trim().length === 0) {
    return res.status(400).json({ error: 'A valid reason is required for human overrides.' });
  }

  const updated = overrideAuditLog(id, { category, priority, outcome, reason });
  if (!updated) {
    return res.status(404).json({ error: 'Audit log entry not found.' });
  }

  res.json({
    success: true,
    message: 'Audit log successfully overridden by human agent.',
    entry: updated
  });
});

// 6. Tickets
app.get('/api/tickets', (req, res) => {
  res.json(ticketService.getTickets());
});

// 7. Run Evaluation Suite (All 11 Scenarios)
app.post('/api/evaluation/run', async (req, res) => {
  try {
    const report = await runEvaluation();
    res.json(report);
  } catch (err) {
    console.error('Error running evaluation:', err);
    res.status(500).json({ error: 'Failed to run evaluation suite', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 IT Helpdesk Assistant Backend running on http://localhost:${PORT}`);
});
