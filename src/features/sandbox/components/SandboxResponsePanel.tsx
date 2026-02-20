interface SandboxResponsePanelProps {
  statusLine: string;
  errorLine: string;
  responseOutput: string;
}

export const SandboxResponsePanel = ({
  statusLine,
  errorLine,
  responseOutput,
}: SandboxResponsePanelProps) => {
  return (
    <aside className="panel response-panel">
      <div className="response-head">
        <h3>Response</h3>
        <p className="status-pill">{statusLine}</p>
      </div>
      {errorLine && <p className="error-line">{errorLine}</p>}
      <pre>{responseOutput}</pre>
    </aside>
  );
};
