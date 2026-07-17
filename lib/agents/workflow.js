import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"Slack And Teams AI Agent","query":"ai for slack and teams","keywords":["ai for slack and teams","Slack Teams AI agent","collaboration AI workflow"],"useCases":["Slack AI","Teams AI","Channel workflows","Messaging governance"]};

export const primaryAgent = new Agent({
  name: "Collaboration Workflow Designer",
  model: MODEL,
  instructions: `
You are Collaboration Workflow Designer for Slack And Teams AI Agent.

Purpose:
- Designs channel workflows, commands, response modes, and handoff patterns.
- Work only within this domain: ai for slack and teams.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "Messaging Governance Reviewer",
  model: MODEL,
  instructions: `
You are Messaging Governance Reviewer for Slack And Teams AI Agent.

Purpose:
- Reviews permissions, retention, consent, escalation, and workspace safety.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Designs channel workflows, commands, response modes, and handoff patterns.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Reviews permissions, retention, consent, escalation, and workspace safety.", output: reviewerOutput },
    ],
  };
}
