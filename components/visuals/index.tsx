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
};

export function Visual({ id }: { id: string }) {
  const V = MAP[id];
  return V ? <V /> : null;
}
