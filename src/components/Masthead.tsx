import { provider } from '../diagnostic';
import { useAppState } from '../state/store';
import { TOOLS } from '../webmcp/tools';

export function Masthead() {
  const { agentPresent, hostSource } = useAppState();

  return (
    <header className="masthead">
      <div className="masthead__top">
        <div>
          <h1>
            Study With <span>Your Agent</span>
          </h1>
          <p>
            A social work licensure readiness diagnostic your AI agent can actually operate.
            The agent asks, calls the tools and coaches. You answer and decide. The page you
            are looking at updates as it works.
          </p>
        </div>
        <span className={`status-pill ${agentPresent ? 'status-pill--live' : 'status-pill--demo'}`}>
          <span className={`status-dot ${agentPresent ? 'status-dot--live' : 'status-dot--demo'}`} />
          {agentPresent
            ? `Agent connected via ${hostSource ?? 'modelContext'}`
            : 'Demo mode, no agent'}
        </span>
      </div>
      <div className="masthead__tools">
        <span className="label">Tools published</span>
        {TOOLS.map((tool) => (
          <span key={tool.name} className="tool-chip">
            {tool.name}
          </span>
        ))}
        <span className="label" style={{ marginLeft: 'auto' }}>
          {provider.label}
        </span>
      </div>
    </header>
  );
}
