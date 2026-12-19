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
};

export function Visual({ id }: { id: string }) {
  const V = MAP[id];
  return V ? <V /> : null;
}
