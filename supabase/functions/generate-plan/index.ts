// @ts-nocheck — Deno runtime; not checked by the project's TypeScript compiler
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MODEL = 'claude-sonnet-4-20250514';

interface TaskInput {
  id: string;
  title: string;
  priority: 'high' | 'med' | 'low';
}

interface PlanRequest {
  tasks: TaskInput[];
  focusStart: string;
  focusEnd: string;
  workStart: string;
  workEnd: string;
}

function buildPrompt(req: PlanRequest): string {
  return `You are a daily planner. Schedule these tasks into a time-blocked day plan.

Focus hours (deep work only): ${req.focusStart}–${req.focusEnd}
Work hours: ${req.workStart}–${req.workEnd}

Rules:
- Place deep work tasks inside focus hours
- Place meetings and admin tasks outside focus hours
- Leave a 60-minute lunch buffer around noon (12:00–13:00)
- If a high-priority task exists, schedule it first within focus hours
- Return ONLY a JSON array, no prose

Tasks:
${JSON.stringify(req.tasks, null, 2)}

Return format:
[{ "time": "09:00", "task_id": "uuid or null", "title": "...", "duration_mins": 60, "type": "deep_work|meeting|review|break" }]`;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS });
  }

  // Verify the user's JWT
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
      status: 401,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  // Parse request body
  let body: PlanRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  // Call Claude API — key is a Supabase secret, never exposed to the client
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'API key not configured' }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      messages: [{ role: 'user', content: buildPrompt(body) }],
    }),
  });

  if (!claudeRes.ok) {
    const errText = await claudeRes.text();
    return new Response(JSON.stringify({ error: `Claude error: ${claudeRes.status}`, detail: errText }), {
      status: 502,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  const claudeData = await claudeRes.json();
  const planJson = claudeData.content[0].text;

  // Validate it's parseable before returning
  try {
    JSON.parse(planJson);
  } catch {
    return new Response(JSON.stringify({ error: 'Claude returned non-JSON response', raw: planJson }), {
      status: 502,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  return new Response(planJson, {
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
});
