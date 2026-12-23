"use client";
import { Component, useEffect, useState, type ReactNode } from "react";

declare global { interface Window { pepperHeal?: () => number } }

/** For the crash screens: try once without reloading, then let pepperHeal take over. Says if it's still trying. */
export function useRecovery(error: unknown, retry: () => void) {
  const [trying, setTrying] = useState(true);
  useEffect(() => {
    console.error(error);
    const last = Number(sessionStorage.getItem("pepper-retry") || 0);
    if (Date.now() - last > 20_000) {
      sessionStorage.setItem("pepper-retry", String(Date.now()));
      const t = setTimeout(retry, 500);
      return () => clearTimeout(t);
    }
    setTrying((window.pepperHeal?.() ?? -1) >= 0);
  }, [error, retry]);
  return trying;
}

/** Keeps one broken part from taking the page with it: quietly tries it again twice, then shows `fallback`. */
export class Safe extends Component<{ children: ReactNode; fallback?: ReactNode }, { broken: boolean; tries: number }> {
  state = { broken: false, tries: 0 };
  timer?: ReturnType<typeof setTimeout>;
  static getDerivedStateFromError = () => ({ broken: true });
  componentDidCatch(e: unknown) {
    console.error("[pepper] a part of the page stopped", e);
    if (this.state.tries < 2) this.timer = setTimeout(() => this.setState((s) => ({ broken: false, tries: s.tries + 1 })), 600 * (this.state.tries + 1));
  }
  componentWillUnmount() { clearTimeout(this.timer); }
  render() {
    if (!this.state.broken) return this.props.children;
    if (this.state.tries < 2 || !this.props.fallback) return null;
    return (
      <div className="safe-note" role="status">
        {this.props.fallback}{" "}
        <button type="button" className="linklike" onClick={() => this.setState({ broken: false, tries: 0 })}>Try again</button>
      </div>
    );
  }
}
