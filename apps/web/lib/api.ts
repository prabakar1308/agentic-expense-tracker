import axios from 'axios';

const API_URL = 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Expense {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string | null;
  timestamp: string;
  source: string;
}

export interface Activity {
  id: number;
  type: string;
  durationMinutes: number | null;
  description: string | null;
  timestamp: string;
}

export interface AgentResponse {
  output: string;
  structuredExpense?: any;
  structuredActivity?: any;
}
