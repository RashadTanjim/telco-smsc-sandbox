export const HeroSection = () => {
  return (
    <header className="hero" id="home">
      <div className="hero-content">
        <p className="eyebrow">Telco SMSC Sandbox</p>
        <h1>Landing Page + Netlify API Mock Playground</h1>
        <p className="hero-copy">
          This sandbox mirrors the request/response style of GP, Banglalink, Robi, and Teletalk SMS
          gateway APIs so you can test flows before integrating real operator credentials.
        </p>
        <div className="hero-actions">
          <a href="#sandbox" className="btn btn-primary">
            Open Sandbox
          </a>
          <a href="#providers" className="btn btn-ghost">
            API Coverage
          </a>
          <a href="#documentation" className="btn btn-ghost">
            Documentation
          </a>
        </div>
      </div>
      <div className="hero-badge">
        <p>Netlify Ready</p>
        <strong>/api/* -&gt; Netlify Function Router</strong>
      </div>
    </header>
  );
};
