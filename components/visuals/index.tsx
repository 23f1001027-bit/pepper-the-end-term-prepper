import { Safe } from "../SelfHeal";
import { CssPickerVisual, GroupByVisual, GraphWalkVisual, PixelGrayVisual } from "./ga/w0";
import { EncodeHashSignVisual, ApiExplorerVisual, PageRobotVisual } from "./ga/w1";
import { StreamBytesVisual, ComposeNetVisual, MiddlewareOnionVisual } from "./ga/w2";
import { ApprovalMatchVisual, DiagnoseVisual, MorphPointsVisual } from "./ga/w3";
import { PairwiseVisual, SharedPotVisual, OneStoryVisual } from "./ga/w4";
import { ModelOverlapVisual, BallTrackVisual, SafetyGateVisual, ForecastBandVisual, SplitPeopleVisual } from "./ga/w5";
import { NightWatchVisual, SmallNumbersVisual, TenSecondsVisual, OverlapTimeVisual, TimeBoxVisual } from "./ga/w6";
import { TerminalVisual } from "./Terminal";
import { VenvVisual } from "./Venv";
import { HttpVisual } from "./Http";
import { DevtoolsVisual } from "./Devtools";
import { GitVisual } from "./Git";
import { ApisVisual } from "./Apis";
import { DataVisual } from "./Data";
import { LlmVisual } from "./Llm";
import { ChartsVisual } from "./Charts";
import { TestingVisual } from "./Testing";
import {
  BashPipeVisual, CurlVisual, FormatsVisual, GitHistoryVisual, LatexVisual,
  PagesVisual, ProxyVisual, SqliteVisual, UvFilesVisual, VscodeVisual,
} from "./w1";
import {
  ConfigLayersVisual, CorsCheckVisual, DeployReadyVisual, DockerCacheVisual, FastapiRoutesVisual,
  IdempotencyVisual, JwtVerifyVisual, LlmMemoryVisual, ObserveVisual, TunnelVisual,
} from "./w2";
import {
  ContextBudgetVisual, EmbedSearchVisual, GatewayVisual, ImageTilesVisual, MailroomVisual,
  PromptBuilderVisual, SchemaCheckVisual, TemperatureVisual, TokenCostVisual, ToolLoopVisual,
} from "./w3";
import {
  ChunkContextVisual, ChunkerVisual, HybridRrfVisual, QueryRewriteVisual, RagasMeterVisual,
  RagFailuresVisual, RagPipelineVisual, RerankVisual, SemanticCacheVisual, VectorIndexVisual,
} from "./w4";
import {
  AgentLoopVisual, AsyncTimelineVisual, EvalRunsVisual, McpPlugVisual, MemoryShelfVisual,
  ReliabilityMathVisual, SandboxVisual, StateMachineVisual, SupervisorVisual, ToolContractVisual,
} from "./w5";
import {
  BriefBuilderVisual, ContaminationVisual, FanOutVisual, LadderVisual, MastSortVisual,
  MemoryLayersVisual, RalphLoopVisual, RatchetVisual, TaskBoardVisual, TeamPatternsVisual,
} from "./w6";
import {
  CryptoPickerVisual, CvssMeterVisual, IdorVisual, InjectionLabVisual, JwtCheckVisual, LeakPlaybookVisual,
  OwaspMapVisual, PseudonymiseVisual, ScopeCheckVisual, SsrfCsrfVisual, SupplyChainVisual,
  BrowserLockVisual, HostPickerVisual,
} from "./w7";
import {
  AgentStackVisual, EvalPickerVisual, FingerprintVisual, LongRunVisual, PoisonedPageVisual,
  ToolReviewVisual, TraceTreeVisual, TrifectaVisual, WatchListVisual,
  BugChainVisual, CrashLedgerVisual, GuessWhoVisual, MerkleTreeVisual, ResearchDeskVisual, ShrinkModelVisual, SolverBridgeVisual, SpecInterviewVisual,
} from "./w8";

const MAP: Record<string, () => React.JSX.Element> = {
  terminal: TerminalVisual,
  venv: VenvVisual,
  "python-env": VenvVisual,
  http: HttpVisual,
  devtools: DevtoolsVisual,
  git: GitVisual,
  apis: ApisVisual,
  data: DataVisual,
  llm: LlmVisual,
  charts: ChartsVisual,
  testing: TestingVisual,
  // Week 1
  vscode: VscodeVisual,
  "uv-files": UvFilesVisual,
  "bash-pipe": BashPipeVisual,
  formats: FormatsVisual,
  "git-history": GitHistoryVisual,
  curl: CurlVisual,
  sqlite: SqliteVisual,
  pages: PagesVisual,
  proxy: ProxyVisual,
  latex: LatexVisual,
  // Week 2
  "fastapi-routes": FastapiRoutesVisual,
  "cors-check": CorsCheckVisual,
  "config-layers": ConfigLayersVisual,
  "docker-cache": DockerCacheVisual,
  observe: ObserveVisual,
  "jwt-verify": JwtVerifyVisual,
  "deploy-ready": DeployReadyVisual,
  tunnel: TunnelVisual,
  "llm-memory": LlmMemoryVisual,
  idempotency: IdempotencyVisual,
  // Week 3
  "prompt-builder": PromptBuilderVisual,
  "schema-check": SchemaCheckVisual,
  "embed-search": EmbedSearchVisual,
  "token-cost": TokenCostVisual,
  mailroom: MailroomVisual,
  "context-budget": ContextBudgetVisual,
  "tool-loop": ToolLoopVisual,
  temperature: TemperatureVisual,
  "image-tiles": ImageTilesVisual,
  gateway: GatewayVisual,
  // Week 4
  "rag-pipeline": RagPipelineVisual,
  chunker: ChunkerVisual,
  "hybrid-rrf": HybridRrfVisual,
  rerank: RerankVisual,
  "ragas-meter": RagasMeterVisual,
  "vector-index": VectorIndexVisual,
  "query-rewrite": QueryRewriteVisual,
  "semantic-cache": SemanticCacheVisual,
  "chunk-context": ChunkContextVisual,
  "rag-failures": RagFailuresVisual,
  // Week 5
  "agent-loop": AgentLoopVisual,
  "tool-contract": ToolContractVisual,
  "mcp-plug": McpPlugVisual,
  sandbox: SandboxVisual,
  "reliability-math": ReliabilityMathVisual,
  "memory-shelf": MemoryShelfVisual,
  supervisor: SupervisorVisual,
  "async-timeline": AsyncTimelineVisual,
  "state-machine": StateMachineVisual,
  "eval-runs": EvalRunsVisual,
  ladder: LadderVisual,
  "brief-builder": BriefBuilderVisual,
  "ralph-loop": RalphLoopVisual,
  ratchet: RatchetVisual,
  "fan-out": FanOutVisual,
  "task-board": TaskBoardVisual,
  "team-patterns": TeamPatternsVisual,
  "memory-layers": MemoryLayersVisual,
  contamination: ContaminationVisual,
  "mast-sort": MastSortVisual,
  "scope-check": ScopeCheckVisual,
  "injection-lab": InjectionLabVisual,
  idor: IdorVisual,
  "jwt-check": JwtCheckVisual,
  "leak-playbook": LeakPlaybookVisual,
  "owasp-map": OwaspMapVisual,
  "ssrf-csrf": SsrfCsrfVisual,
  "crypto-picker": CryptoPickerVisual,
  "supply-chain": SupplyChainVisual,
  "cvss-meter": CvssMeterVisual,
  pseudonymise: PseudonymiseVisual,
  "browser-lock": BrowserLockVisual,
  "host-picker": HostPickerVisual,
  // Week 8
  "poisoned-page": PoisonedPageVisual,
  trifecta: TrifectaVisual,
  "tool-review": ToolReviewVisual,
  fingerprint: FingerprintVisual,
  "trace-tree": TraceTreeVisual,
  "eval-picker": EvalPickerVisual,
  "agent-stack": AgentStackVisual,
  "long-run": LongRunVisual,
  "watch-list": WatchListVisual,
  "bug-chain": BugChainVisual,
  "research-desk": ResearchDeskVisual,
  "spec-interview": SpecInterviewVisual,
  "solver-bridge": SolverBridgeVisual,
  "crash-ledger": CrashLedgerVisual,
  "merkle-tree": MerkleTreeVisual,
  "guess-who": GuessWhoVisual,
  "shrink-model": ShrinkModelVisual,
  // From the GAs and projects, Weeks 0 to 6
  "css-picker": CssPickerVisual,
  "group-by": GroupByVisual,
  "graph-walk": GraphWalkVisual,
  "pixel-gray": PixelGrayVisual,
  "encode-hash-sign": EncodeHashSignVisual,
  "api-explorer": ApiExplorerVisual,
  "page-robot": PageRobotVisual,
  "stream-bytes": StreamBytesVisual,
  "compose-net": ComposeNetVisual,
  "middleware-onion": MiddlewareOnionVisual,
  "approval-match": ApprovalMatchVisual,
  "diagnose": DiagnoseVisual,
  "morph-points": MorphPointsVisual,
  "pairwise": PairwiseVisual,
  "shared-pot": SharedPotVisual,
  "one-story": OneStoryVisual,
  "model-overlap": ModelOverlapVisual,
  "ball-track": BallTrackVisual,
  "safety-gate": SafetyGateVisual,
  "forecast-band": ForecastBandVisual,
  "split-people": SplitPeopleVisual,
  "night-watch": NightWatchVisual,
  "small-numbers": SmallNumbersVisual,
  "ten-seconds": TenSecondsVisual,
  "overlap-time": OverlapTimeVisual,
  "time-box": TimeBoxVisual,
};

export function Visual({ id }: { id: string }) {
  const V = MAP[id];
  return V ? <Safe fallback="This picture hit a snag. The rest of the page is fine."><V /></Safe> : null;
}
