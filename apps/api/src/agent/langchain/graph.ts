import { StateGraph, START, END } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import * as fs from "fs";
import * as path from "path";

import { PrismaService } from "prisma/prisma.service";
import { ExpenseSource } from "@prisma/client";

/**
 * ------------------------------------------------------------
 *  1. Agent State
 * ------------------------------------------------------------
 */
export interface AgentState {
  input: string;             // user message
  mode?: string;             // router output
  ocrText?: string;          // OCR processed text
  asrText?: string;          // Speech → text
  structuredExpense?: any;   // From LLM extraction
  structuredActivity?: any;  // From LLM extraction
  analyticsResult?: any;     // Query results
  output?: string;           // Final model response
}


/**
 * ------------------------------------------------------------
 *  2. MODELS (OpenAI / Azure / Llama)
 * ------------------------------------------------------------
 */

const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0.2,
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Utility: load long system prompt from file
 */

const SYSTEM_PROMPT = fs.readFileSync(
  path.join(__dirname, "prompts/system-agent.prompt.txt"),
  "utf8"
);


/**
 * ------------------------------------------------------------
 *  3. Router node
 * ------------------------------------------------------------
 * Decides categories like:
 * - INGEST_EXPENSE_TEXT
 * - INGEST_ACTIVITY_TEXT
 * - INGEST_RECEIPT_IMAGE
 * - INGEST_VOICE_NOTE
 * - ANALYTICS_QUERY
 * - SUMMARY
 */
async function routerNode(state: AgentState): Promise<AgentState> {
  const msg = state.input;

  const classify = await llm.invoke([
    {
      role: "system",
      content: `
You are a router. Read the user's message and classify it into one of these modes:

- INGEST_EXPENSE_TEXT
- INGEST_ACTIVITY_TEXT
- INGEST_RECEIPT_IMAGE
- INGEST_VOICE_NOTE
- ANALYTICS_QUERY
- SUMMARY
- UNKNOWN

Return ONLY the mode name.
`
    },
    { role: "user", content: msg },
  ]);

  const mode = (classify.content as string).trim();
  return { ...state, mode };
}


/**
 * ------------------------------------------------------------
 *  4. OCR node – receipt → text
 * ------------------------------------------------------------
 */
async function ocrNode(state: AgentState): Promise<AgentState> {
  // TODO: call your OCR service
  // Example:
  // const ocrText = await openai.vision.extractText(imagePath)
  const ocrText = "Dummy OCR result (replace with actual OCR)";
  return { ...state, ocrText };
}


/**
 * ------------------------------------------------------------
 *  5. ASR node – voice → text
 * ------------------------------------------------------------
 */
async function asrNode(state: AgentState): Promise<AgentState> {
  // TODO: integrate Whisper / Azure ASR / local ASR
  const asrText = "Dummy ASR transcribed sentence (replace with actual ASR)";
  return { ...state, asrText };
}


/**
 * ------------------------------------------------------------
 *  6. Expense extraction node
 * ------------------------------------------------------------
 */
async function structureExpenseNode(state: AgentState): Promise<AgentState> {
  const text = state.ocrText ?? state.asrText ?? state.input;

  const prompt = fs.readFileSync(
    path.join(__dirname, "prompts/structure-expense.prompt.txt"),
    "utf8"
  );

  const result = await llm.invoke([
    {
      role: "system",
      content: prompt,
    },
    {
      role: "user",
      content: text,
    },
  ]);

  let parsed;
  try {
    parsed = JSON.parse(result.content as string);
  } catch {
    parsed = { error: "Failed to parse expense JSON", raw: result.content };
  }

  return { ...state, structuredExpense: parsed };
}


/**
 * ------------------------------------------------------------
 *  7. Activity extraction node
 * ------------------------------------------------------------
 */
async function structureActivityNode(state: AgentState): Promise<AgentState> {
  const text = state.asrText ?? state.input;

  const prompt = fs.readFileSync(
    path.join(__dirname, "prompts/structure-activity.prompt.txt"),
    "utf8"
  );

  const result = await llm.invoke([
    {
      role: "system",
      content: prompt,
    },
    {
      role: "user",
      content: text,
    },
  ]);

  let parsed;
  try {
    parsed = JSON.parse(result.content as string);
  } catch {
    parsed = { error: "Failed to parse activity JSON", raw: result.content };
  }

  return { ...state, structuredActivity: parsed };
}


/**
 * ------------------------------------------------------------
 *  8. Database tool nodes
 * ------------------------------------------------------------
 */

// Inject Prisma through module constructor later.
// For now, instantiate manually:
const prisma = new PrismaService();

/** Save expense */
async function saveExpenseNode(state: AgentState): Promise<AgentState> {
  if (!state.structuredExpense) return state;

  // TODO: convert structuredExpense → Prisma input
  const data = {
    amount: state.structuredExpense.amount,
    currency: state.structuredExpense.currency ?? "INR",
    description: state.structuredExpense.description,
    category: state.structuredExpense.category ?? "OTHER",
    paymentMethod: state.structuredExpense.paymentMethod ?? null,
    timestamp: new Date(state.structuredExpense.timestamp ?? Date.now()),
    rawText: JSON.stringify(state.structuredExpense.raw ?? {}),
    source: ExpenseSource.AGENT,
  };

  const saved = await prisma.expense.create({ data });
  return { ...state, output: `Logged expense ₹${saved.amount} (${saved.description})` };
}


/** Save activity */
async function saveActivityNode(state: AgentState): Promise<AgentState> {
  if (!state.structuredActivity) return state;

  const data = {
    type: state.structuredActivity.type ?? "OTHER",
    durationMinutes: state.structuredActivity.durationMinutes ?? null,
    timestamp: new Date(state.structuredActivity.timestamp ?? Date.now()),
    description: state.structuredActivity.description ?? null,
    metadata: state.structuredActivity.metadata ?? {},
  };

  const saved = await prisma.activity.create({ data });
  return { ...state, output: `Logged activity: ${saved.description}` };
}


/**
 * ------------------------------------------------------------
 *  9. Analytics Node
 * ------------------------------------------------------------
 */
async function analyticsNode(state: AgentState): Promise<AgentState> {


  const expenses = await prisma.expense.findMany({
    orderBy: { timestamp: "desc" },
  });

  const summary = `Found ${expenses.length} expenses total.`; // TODO: improve analytics

  return { ...state, analyticsResult: summary };
}


/**
 * ------------------------------------------------------------
 *  10. Final Response Node
 * ------------------------------------------------------------
 */
async function finalResponseNode(state: AgentState): Promise<AgentState> {
  if (state.output) return state;

  const result = await llm.invoke([
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `
Generate a helpful response given:

User message: ${state.input}

StructuredExpense: ${JSON.stringify(state.structuredExpense)}
StructuredActivity: ${JSON.stringify(state.structuredActivity)}
Analytics: ${JSON.stringify(state.analyticsResult)}
`,
    },
  ]);

  return { ...state, output: result.content as string };
}


/**
 * ------------------------------------------------------------
 *  11. Build Graph
 * ------------------------------------------------------------
 */
const graph = new StateGraph<AgentState>({
  channels: {
    input: null,
    mode: null,
    ocrText: null,
    asrText: null,
    structuredExpense: null,
    structuredActivity: null,
    analyticsResult: null,
    output: null,
  }
})
  .addNode("router", routerNode)
  .addNode("ocr", ocrNode)
  .addNode("asr", asrNode)
  .addNode("structureExpense", structureExpenseNode)
  .addNode("structureActivity", structureActivityNode)
  .addNode("saveExpense", saveExpenseNode)
  .addNode("saveActivity", saveActivityNode)
  .addNode("analytics", analyticsNode)
  .addNode("final", finalResponseNode)

  // Flow control
  .addEdge(START, "router")

  // Expense text path
  .addConditionalEdges("router", (state) => state.mode ?? "UNKNOWN", {
    INGEST_EXPENSE_TEXT: "structureExpense",
    INGEST_RECEIPT_IMAGE: "ocr",
    INGEST_VOICE_NOTE: "asr",
    INGEST_ACTIVITY_TEXT: "structureActivity",
    ANALYTICS_QUERY: "analytics",
    SUMMARY: "analytics",
    UNKNOWN: "final",
  })

  // After OCR → extract expense
  .addEdge("ocr", "structureExpense")

  // After ASR → decide if expense or activity
  .addNode("asrRouter", async (state) => {
    // SIMPLE heuristic – improve later
    if (/\bspent\b|\bpaid\b|\b rupees\b/i.test(state.asrText || "")) {
      return { ...state, mode: "INGEST_EXPENSE_TEXT" };
    }
    return { ...state, mode: "INGEST_ACTIVITY_TEXT" };
  })
  .addEdge("asr", "asrRouter")
  .addConditionalEdges("asrRouter", (state) => state.mode ?? "UNKNOWN", {
    INGEST_EXPENSE_TEXT: "structureExpense",
    INGEST_ACTIVITY_TEXT: "structureActivity",
    UNKNOWN: "final",
  })

  // After extract → save
  .addEdge("structureExpense", "saveExpense")
  .addEdge("structureActivity", "saveActivity")

  // After analytics
  .addEdge("analytics", "final")

  // Save → final
  .addEdge("saveExpense", "final")
  .addEdge("saveActivity", "final")

  .addEdge("final", END)

  .compile();


/**
 * ------------------------------------------------------------
 *  12. Public Runner
 * ------------------------------------------------------------
 */
export async function runAgent(input: AgentState) {
  const result = await graph.invoke(input as any);
  return result;
}
