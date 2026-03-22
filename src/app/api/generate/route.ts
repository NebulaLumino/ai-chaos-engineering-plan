import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { architecture, services, slo, tool } = body;
    const prompt = `You are a senior chaos engineering expert. Generate a comprehensive chaos engineering experiment plan.

Architecture:
${architecture || "N/A"}
Services to Test (prioritized):
${services || "All critical services"}
Current SLO: ${slo || "99.9%"}
Tool: ${tool || "Gremlin"}

Generate a comprehensive chaos engineering plan with:

1. **Steady-State Hypothesis** - Define what "normal" looks like for each service (metrics: availability, latency, error rate, throughput)

2. **Experiment Categories** (propose 4-6 experiments, ordered from least to most risky):
   - Experiment name and description
   - Hypothesis being tested
   - Attack method (${tool || "Gremlin"}-style: resource exhaustion, network latency, kill instance, etc.)
   - Blast radius (what % of traffic/services affected)
   - Rollback/stop procedure
   - Expected outcome vs. failure mode

3. **Experiment Schedule** - Run order, frequency (weekly/monthly), pre-requisites

4. **Rollback & Safety Procedures** - Automatic rollback triggers, manual kill switches

5. **Monitoring & Detection** - What to watch during experiments, how to detect cascading failures

6. **Post-Experiment Analysis** - What to measure after each experiment

7. **Tool-specific experiment definitions** - For ${tool || "Gremlin"}:
${tool === "Gremlin" ? "- Gremlin attack parameters (type, target, duration, capacity)" : ""}
${tool === "Chaos Monkey" ? "- Spinnaker deployment selection, type of attack" : ""}
${tool === "LitmusChaos" ? "- Litmus ChaosEngine CRD definition, chaos faults to use" : ""}
${tool === "AWS FIS" ? "- FIS action templates, target selection, stop condition" : ""}

Follow chaos engineering best practices: start small, hypothesize first, have rollback plans. Format as a professional experiment runbook.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.5, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
