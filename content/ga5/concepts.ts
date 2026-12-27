import type { Concept } from "../types";

/**
 * Week 5 explainer — AI agents: LLMs that take actions in a loop.
 * Each idea: plain words, a picture to poke, 2–3 lines to remember, a few words decoded, one easy check.
 * Anything technical lives in "deeper" (optional, folded away).
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "agent-loop",
    title: "What makes something an agent",
    kicker: "think → act → look → repeat",
    color: "lilac",
    visual: "agent-loop",
    tier: "must",
    minutes: 5,
    simple: [
      "A **chatbot** answers once: you ask, it replies, done. An **agent** works towards a goal in a **loop**: it decides on a step, **uses a tool** (search, run code, call an API), **looks at the result**, and decides the next step, until the goal is met or it has to stop.",
      "Think of a chatbot as someone giving directions over the phone, and an agent as someone who actually drives you there, checking the road as they go.",
      "Because agents **act**, you choose how much freedom they get: only **suggest** actions, **ask before** each risky one, or act **alone** within limits. And every loop needs a way to **stop**: goal reached, step limit, budget limit or a human saying no.",
    ],
    remember: [
      "Agent = LLM + tools + a loop + a stopping rule.",
      "Each turn: decide → act with a tool → observe the result → decide again.",
      "Give the least autonomy that gets the job done; ask before risky actions.",
    ],
    terms: [
      { term: "Agent loop", def: "The repeat cycle of reasoning, calling a tool and reading its result." },
      { term: "Autonomy level", def: "How much the agent may do without a human approving it." },
      { term: "Stop condition", def: "What ends the loop: success, a step or cost limit, or an error it can't fix." },
    ],
    deeper: [
      "Many tasks don't need an agent at all. If the steps are always the same, a fixed workflow (plain code, maybe with an LLM call inside) is cheaper and more predictable.",
      "Specialised agents (a coding agent, a browser agent) are the same loop with a narrower set of tools and a clear role card: what it does, what it must never do, and how it proves it's done.",
    ],
    quiz: [
      {
        id: "agent-loop-q1",
        q: "What's the key difference between a chatbot and an agent?",
        options: ["Agents use bigger models", "Agents run in a loop, using tools and reacting to the results", "Chatbots can't read text", "Agents never make mistakes"],
        answer: 1,
        why: "The loop of acting with tools and observing results is what makes an agent. Model size has nothing to do with it.",
      },
    ],
  },
  {
    id: "tool-design",
    title: "Tools are contracts",
    kicker: "the model only knows what you tell it",
    color: "blue",
    visual: "tool-contract",
    tier: "must",
    minutes: 5,
    simple: [
      "A tool is described to the model with a **name**, a **description** and a **schema** for its inputs. The model never sees your code, only this description. A vague description gets you wrong or missing calls.",
      "Good tools have clear names (`search_orders`, not `do_stuff`), say **when** to use them, use **strict types and enums** (`status: \"open\" | \"closed\"`), and return **helpful results and errors** (“no order with that ID; IDs look like A-12345”) the model can act on.",
      "Separate **read** tools (look things up, safe to retry) from **write** tools (change things: pay, delete, email). Write tools deserve confirmation, limits and protection against running twice.",
    ],
    remember: [
      "The description is the interface: name, when to use it, typed inputs.",
      "Return clear errors the model can recover from.",
      "Read tools are safe; write tools need checks, limits and idempotency.",
    ],
    terms: [
      { term: "Tool schema", def: "A JSON Schema describing the tool's inputs: names, types, required fields, allowed values." },
      { term: "Idempotent", def: "Doing it twice has the same effect as doing it once. Vital for retried write actions." },
      { term: "Parallel calls", def: "The model asking for several independent tool calls in one turn." },
    ],
    deeper: [
      "Validate every tool input in your code, even though the model “should” follow the schema. Treat tool outputs as untrusted text too: they can contain injected instructions.",
    ],
    quiz: [
      {
        id: "tool-design-q1",
        q: "A tool called `process(data)` with the description “processes data” is used wrongly all the time. What helps most?",
        options: ["A clear name, a description of when to use it, and typed inputs", "Calling it more often", "Hiding it from the model", "A longer system prompt about being careful"],
        answer: 0,
        why: "The model picks and fills tools only from their descriptions. Make the contract explicit.",
      },
    ],
  },
  {
    id: "mcp",
    ga: ["ga1/mcp-server"],
    title: "MCP: one plug for every tool",
    kicker: "like USB-C, but for AI apps",
    color: "teal",
    visual: "mcp-plug",
    tier: "must",
    minutes: 5,
    simple: [
      "Every AI app (a chat app, an editor, your own agent) wants tools: files, GitHub, databases, calendars. Without a standard, every app must build a custom connector for every tool: **apps × tools** integrations.",
      "The **Model Context Protocol (MCP)** is that standard. A tool provider writes one **MCP server**; any app that speaks MCP (a **host**, using an MCP **client**) can plug it in. Now it's **apps + tools** pieces of work.",
      "A server can offer **tools** (actions the model can call), **resources** (data to read) and **prompts** (ready-made templates). It runs **locally** (talking over stdio) or **remotely** (over HTTP).",
    ],
    remember: [
      "Host = the AI app · client = its connector · server = offers tools/data.",
      "Servers expose tools (do), resources (read) and prompts (templates).",
      "An MCP server runs with real permissions: only install ones you trust.",
    ],
    terms: [
      { term: "MCP server", def: "A small program that offers tools, resources and prompts in the MCP format." },
      { term: "stdio transport", def: "Host and a local server talk through the server's standard input/output." },
      { term: "Streamable HTTP", def: "The transport for remote MCP servers, over the network." },
    ],
    deeper: [
      "A session starts with a handshake (initialise and agree on capabilities), then the client lists the server's tools, and the model can call them.",
      "Security: a malicious or compromised server can hide instructions in tool descriptions or results. Review servers, limit their permissions and keep humans in the loop for risky actions.",
    ],
    quiz: [
      {
        id: "mcp-q1",
        q: "4 AI apps want access to 5 tools. Roughly how many integrations are needed with MCP vs without?",
        options: ["20 with MCP, 9 without", "1 either way", "It's the same: 20 both ways", "9 with MCP (4 clients + 5 servers), 20 without"],
        answer: 3,
        why: "Without a standard, each app–tool pair needs its own connector (4 × 5). With MCP, each side implements the protocol once (4 + 5).",
      },
    ],
  },
  {
    id: "sandbox",
    title: "Sandboxes: a padded room for agent code",
    kicker: "let it run, but not loose",
    color: "orange",
    visual: "sandbox",
    tier: "must",
    minutes: 5,
    simple: [
      "Agents often write and run code. That code might be buggy (an infinite loop), wasteful (eats all memory) or harmful, maybe because the agent read a malicious instruction somewhere.",
      "A **sandbox** runs that code in an isolated box, like a **throwaway container**, with tight limits: **no network** (or only allowed hosts), **no access to your real files or secrets**, and caps on **time, memory and processes**. When it's done, the box is thrown away.",
      "Each limit stops a different disaster: the time limit stops infinite loops, the memory cap stops memory hogs, no network stops data being sent out, and a separate filesystem protects your files.",
    ],
    remember: [
      "Never run agent-written code directly on your machine or server.",
      "Isolate + limit: no secrets, no network by default, cap time/memory/processes.",
      "Fresh, disposable sandbox per task; check results, not just exit codes.",
    ],
    terms: [
      { term: "Container", def: "An isolated environment sharing the host's kernel (Docker, Podman). Quick, decent isolation." },
      { term: "gVisor / microVM", def: "Stronger isolation layers for running untrusted code." },
      { term: "Resource limits", def: "Caps on CPU time, memory, disk and number of processes." },
    ],
    deeper: [
      "Test the sandbox itself: try to reach the network, read a host file or fork endlessly, and confirm each attempt fails.",
    ],
    quiz: [
      {
        id: "sandbox-q1",
        q: "Agent-written code tries to upload your `.env` file to an unknown server. Which limits stop it?",
        options: ["A bigger CPU", "A longer time limit", "No secrets mounted in the sandbox, and no outbound network", "More memory"],
        answer: 2,
        why: "If the secret isn't there and the network is off, there's nothing to steal and nowhere to send it.",
      },
    ],
  },
  {
    id: "failure-modes",
    title: "Why agents fail: small errors add up",
    kicker: "95% per step is not 95% overall",
    color: "red",
    visual: "reliability-math",
    tier: "must",
    minutes: 5,
    simple: [
      "If each step of a task succeeds 95% of the time, a 20-step task succeeds only about **36%** of the time (0.95 multiplied by itself 20 times). Small error rates **compound** over long tasks.",
      "Common traps: getting **stuck in a loop** (repeating the same failing step), a **write action run twice** (double payment), the context filling with **huge tool outputs** until the model loses track, quietly **drifting from the goal**, and following **instructions hidden in tool results** (prompt injection).",
      "Fixes are engineering: **verify** each important step, cap steps and spend, detect repeats, make write tools **idempotent**, trim tool outputs, keep the goal visible, and treat tool output as data.",
    ],
    remember: [
      "Overall success ≈ (per-step success) ^ (number of steps).",
      "Verify important steps; shorter, checked plans beat long unchecked ones.",
      "Cap steps and cost, detect loops, make writes idempotent.",
    ],
    terms: [
      { term: "Compounding error", def: "Each step's small failure chance multiplies across many steps." },
      { term: "Goal drift", def: "The agent slowly wanders from what was asked, often after long or noisy context." },
      { term: "Circuit breaker", def: "A rule that stops the agent when something looks wrong: repeats, errors, cost." },
    ],
    deeper: [
      "Loop engineering: each loop iteration should have a clear goal, a check that proves progress, a record of what happened, and limits. Retry with backoff for temporary errors, but stop on permanent ones.",
    ],
    quiz: [
      {
        id: "failure-modes-q1",
        q: "Each step of a 10-step agent task succeeds 90% of the time. Roughly how often does the whole task succeed?",
        options: ["About 35%", "About 90%", "About 99%", "Exactly 50%"],
        answer: 0,
        why: "0.9 multiplied by itself 10 times ≈ 0.35. Errors compound with every step.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "memory",
    title: "Agent memory: what to keep, what to forget",
    kicker: "a notebook, not a hoarder's attic",
    color: "yellow",
    visual: "memory-shelf",
    tier: "good",
    minutes: 4,
    simple: [
      "An LLM forgets everything between calls. **Short-term memory** is just the conversation in the context window. **Long-term memory** is a store (a database or files) the agent writes useful facts to and reads back later.",
      "Good memories are **stable, useful and sourced**: preferences (“prefers Tamil replies”), decisions, project facts. Bad ones: **secrets** (passwords, OTPs), one-off trivia, guesses stored as facts, and things that go stale without a date.",
    ],
    remember: [
      "Short-term = context window. Long-term = a store you write to and search.",
      "Save stable, useful facts with a source and date.",
      "Never store secrets; let users see and delete what's remembered.",
    ],
    terms: [
      { term: "Episodic memory", def: "Records of past events or runs: what happened, when." },
      { term: "Semantic memory", def: "General facts and preferences learned over time." },
    ],
    quiz: [
      {
        id: "memory-q1",
        q: "Which of these should an agent save to long-term memory?",
        options: ["The OTP the user just typed", "A random fact from one search result", "The user prefers answers in Hindi (stated by the user)", "Everything, always"],
        answer: 2,
        why: "A stable preference stated by the user is useful later. Secrets and trivia are not.",
      },
    ],
  },
  {
    id: "multi-agent",
    ga: ["p2/agent-relay"],
    title: "Many agents: a team, with a manager",
    kicker: "only when one isn't enough",
    color: "pink",
    visual: "supervisor",
    tier: "good",
    minutes: 4,
    simple: [
      "In a **supervisor** setup, one agent plans and hands sub-tasks to specialist agents (researcher, coder, reviewer), then combines their work.",
      "It helps when sub-tasks are truly separate or need different tools. But every **handoff** loses information unless it's explicit: the goal, constraints, what's done, and where the files are. More agents also mean more tokens, more time and more places to fail.",
      "Start with one good agent. Split only when the test results show it helps.",
    ],
    remember: [
      "Supervisor plans; specialists do focused sub-tasks.",
      "A good handoff states goal, constraints, progress and artifacts.",
      "More agents = more cost and failure points. Split only when it pays.",
    ],
    terms: [
      { term: "Handoff", def: "Passing a task from one agent to another, with the context it needs." },
      { term: "A2A", def: "Agent-to-agent protocols for agents to talk to each other (MCP is for agent-to-tool)." },
    ],
    quiz: [
      {
        id: "multi-agent-q1",
        q: "A writer agent keeps ignoring the word limit that the user gave the supervisor. What's the likely problem?",
        options: ["The writer model is too small", "Too few agents", "The handoff didn't pass the constraint along", "Temperature is 0"],
        answer: 2,
        why: "Specialists only know what's in their handoff. Constraints must travel with the task.",
      },
    ],
  },
  {
    id: "async",
    title: "Doing things at the same time",
    kicker: "don't wait in one queue at a time",
    color: "green",
    visual: "async-timeline",
    tier: "good",
    minutes: 4,
    simple: [
      "Most agent time is spent **waiting**: for an API, a web page, a model. If six independent lookups each take 2 seconds, doing them one after another takes 12 seconds; doing them **concurrently** takes about 2.",
      "But unlimited parallelism hits **rate limits** and overloads services. Use a **concurrency limit** (say, 3 at a time), **timeouts** for slow calls, and decide what happens if one fails: retry it, skip it, or cancel the rest.",
      "Only run steps in parallel when they're **independent**. If step B needs step A's result, B must wait.",
    ],
    remember: [
      "Waiting-heavy (I/O) tasks gain a lot from concurrency.",
      "Cap concurrency, set timeouts, plan for partial failures.",
      "Parallel only for independent steps.",
    ],
    terms: [
      { term: "async / await", def: "Python's way to start many waiting tasks without blocking on each one." },
      { term: "Semaphore", def: "A counter that limits how many tasks run at the same time." },
      { term: "Rate limit (429)", def: "The service refusing requests because you sent too many too fast." },
    ],
    quiz: [
      {
        id: "async-q1",
        q: "Your agent fetches 50 web pages in parallel and gets many 429 errors. What should you add?",
        options: ["A concurrency limit with retries and backoff", "More parallel requests", "A bigger model", "Remove timeouts"],
        answer: 0,
        why: "429 means “too many requests”. Limit how many run at once and retry politely.",
      },
    ],
  },
  {
    id: "state-machine",
    title: "Guardrails as a map: state machines",
    kicker: "the LLM decides inside the lines",
    color: "lilac",
    visual: "state-machine",
    tier: "good",
    minutes: 5,
    simple: [
      "A fully free agent loop can do anything in any order, including skipping checks. For important processes (refunds, approvals), define the **states** (received → verified → decided → approved → paid) and the **allowed moves** between them in plain code.",
      "The LLM still does the fuzzy work inside each state (reading the request, judging it), but your code decides which **tools are allowed** in that state and which transitions are legal. “Pay” simply doesn't exist before “approved”.",
      "Save the state after each step (**checkpoint**), so a crash resumes where it stopped instead of starting over or paying twice. Human approval becomes a real state that waits, not a polite request in a prompt.",
    ],
    remember: [
      "Code owns the flow; the LLM works within each step.",
      "Each state allows only its own tools.",
      "Checkpoint after each step; human approval is a state, not a suggestion.",
    ],
    terms: [
      { term: "State machine", def: "A fixed set of states plus the allowed transitions between them." },
      { term: "Checkpoint", def: "Saved progress you can resume from after a crash." },
      { term: "Human-in-the-loop", def: "A step where the process pauses until a person approves." },
    ],
    quiz: [
      {
        id: "state-machine-q1",
        q: "In a refund state machine, the agent is in “verifying order” and tries to call `issue_refund`. What should happen?",
        options: ["The refund goes through if the model is confident", "The call is blocked: that tool isn't allowed in this state", "The model is asked nicely to stop", "The state machine restarts from the beginning"],
        answer: 1,
        why: "Tools are scoped per state in code. A refund simply isn't available until the approval state is reached.",
      },
    ],
  },
  {
    id: "agent-eval",
    title: "Testing agents fairly",
    kicker: "one lucky run proves nothing",
    color: "teal",
    visual: "eval-runs",
    tier: "good",
    minutes: 4,
    simple: [
      "Agents are random: the same task can pass once and fail the next time. So run each test task **several times** and look at the pass rate, not one demo.",
      "Compare systems on the **same tasks**, with the same limits, and look at more than accuracy: **cost**, **time**, **number of steps** and whether failures are harmless or dangerous.",
      "Read the failures, not just the score. Check outcomes in the real world (was the file actually created? the test actually passing?), and add every real-life failure to your test set.",
    ],
    remember: [
      "Run each task multiple times: measure the pass rate and its spread.",
      "Same tasks, same limits; compare cost and time as well as accuracy.",
      "Check real outcomes, and read the failed runs.",
    ],
    terms: [
      { term: "pass@k", def: "Chance that at least one of k attempts succeeds." },
      { term: "pass^k", def: "Chance that all k attempts succeed: a measure of consistency." },
      { term: "Benchmark", def: "A fixed, shared set of tasks for comparing systems." },
    ],
    quiz: [
      {
        id: "agent-eval-q1",
        q: "Agent A passed your demo task once; agent B passed it 8 times out of 10. Which evidence is stronger?",
        options: ["A's, because it passed the demo", "Neither tells you anything", "Both are equally strong", "B's: repeated runs show its real pass rate"],
        answer: 3,
        why: "One run can be luck. Repeated trials estimate how often the agent actually succeeds.",
      },
    ],
  },
];
