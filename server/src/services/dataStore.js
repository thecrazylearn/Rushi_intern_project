import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDataDir = path.resolve(__dirname, '../data');
const rootConfigDir = path.resolve(__dirname, '../config');

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export const knowledgeBase = readJsonFile(path.join(rootDataDir, 'knowledgeBase.json'));
export const categoriesConfig = readJsonFile(path.join(rootConfigDir, 'categories.json'));
export const mockDirectory = readJsonFile(path.join(rootDataDir, 'mockData.json'));

// In-memory conversation & decision store for Dashboard & Evaluation
export const auditLogs = [];

export function recordAuditLog(entry) {
  const logEntry = {
    id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...entry,
    overridden: false,
    overrideReason: null
  };
  auditLogs.unshift(logEntry);
  return logEntry;
}

export function overrideAuditLog(id, { category, priority, outcome, reason }) {
  const item = auditLogs.find((l) => l.id === id);
  if (!item) return null;
  item.overridden = true;
  item.overrideReason = reason;
  item.original = {
    category: item.category,
    priority: item.priority,
    outcome: item.outcome
  };
  if (category) item.category = category;
  if (priority) item.priority = priority;
  if (outcome) item.outcome = outcome;
  item.overrideTimestamp = new Date().toISOString();
  return item;
}
