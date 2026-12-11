
import { useMemo, useRef, useState } from "react";

const sampleRequest =
  "Hey! We need a modern website for our bakery. Keep it simple and easy to use. It should have a home page, a menu, and a way for people to contact us. We need it ASAP. Please make sure it looks great on phones too.";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const statusLabels = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing"
};

const categoryLabels = {
  deliverable: "Deliverable",
  feature: "Feature",
  constraint: "Constraint",
  date: "Date",
  responsibility: "Responsibility",
  definition_of_done: "Definition of done",
  other: "Other"
};

function Icon({ name, size = 18 }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    alert: <><path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    quote: <><path d="M3 21c3-2 5-5 5-9V5H2v7h4" /><path d="M15 21c3-2 5-5 5-9V5h-6v7h4" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></>
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <a className="brand" href="#" aria-label="BriefReady home">
      <span className="brand-mark"><Icon name="sparkle" size={19} /></span>
      <span>brief<span className="brand-light">ready</span></span>
    </a>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status}`}>
      <span className="status-dot" />
      {statusLabels[status]}
    </span>
  );
}

function SectionTitle({ icon, eyebrow, title, count }) {
  return (
    <div className="section-title">
      <span className="section-icon"><Icon name={icon} size={17} /></span>
      <div className="section-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h3>{title}</h3>
      </div>
      {count !== undefined && <span className="count-pill">{count}</span>}
    </div>
  );
}

function AnalysisResults({ result, sourceText }) {
  const [briefText, setBriefText] = useState("");
  const [checked, setChecked] = useState({});
  const [copied, setCopied] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const briefSections = useMemo(() => {
    const groups = [
      ["deliverable", "Deliverables"],
      ["feature", "Features"],
      ["constraint", "Constraints"],
      ["date", "Dates & timeline"],
      ["responsibility", "Responsibilities"],
      ["definition_of_done", "Definition of done"],
      ["other", "Other confirmed details"]
    ];

    return groups
      .map(([category, label]) => ({
        label,
        items: result.brief[category] || []
      }))
      .filter((section) => section.items.length);
  }, [result]);

  const generatedBrief = briefSections
    .map((section) =>
      `${section.label}\n${section.items.map((item) => `• ${item}`).join("\n")}`
    )
    .join("\n\n");

  const currentBrief = briefText || generatedBrief;

  const filteredRequirements = result.requirements.filter(
    (item) => activeFilter === "all" || item.status === activeFilter
  );

  const confirmedCount = result.requirements.filter(
    (item) => item.status === "confirmed"
  ).length;

  const unclearCount = result.requirements.filter(
    (item) => item.status === "unclear"
  ).length;

  const missingCount = result.requirements.filter(
    (item) => item.status === "missing"
  ).length;

  async function copyText(value, key) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
      window.alert("Clipboard access was blocked. Select and copy the text instead.");
    }
  }

  const questionsText = result.questions
    .map((item, index) =>
      `${index + 1}. [${item.priority.toUpperCase()}] ${item.question}`
    )
    .join("\n");

  return (
    <section className="results" aria-label="Project analysis results">
      <div className="results-header">
        <div>
          <div className="eyebrow accent-eyebrow">
            <span className="live-dot" /> ANALYSIS COMPLETE
          </div>
          <h2>Your brief, <span className="gradient-text">at a glance.</span></h2>
          <p>Every detail is grounded in the request. Review what's clear and what needs a follow-up.</p>
        </div>

        <button
          className="button button-quiet"
          onClick={() => document.getElementById("request-input")?.focus()}
        >
          <Icon name="refresh" size={16} /> New analysis
        </button>
      </div>

      <div className="overview-grid">
        <article className="panel source-panel">
          <SectionTitle icon="quote" eyebrow="SOURCE" title="Original request" />
          <div className="source-quote">{sourceText}</div>
          <div className="source-foot">
            <span className="source-indicator" />
            Source text is preserved for evidence checks
          </div>
        </article>

        <article className="panel status-panel">
          <SectionTitle icon="sparkle" eyebrow="REQUIREMENTS" title="Confidence overview" />
          <div className="status-counts">
            <button
              className={`status-count confirmed-count ${activeFilter === "confirmed" ? "selected" : ""}`}
              onClick={() => setActiveFilter(activeFilter === "confirmed" ? "all" : "confirmed")}
            >
              <span className="count-number">{confirmedCount}</span>
              <span>Confirmed</span>
            </button>

            <button
              className={`status-count unclear-count ${activeFilter === "unclear" ? "selected" : ""}`}
              onClick={() => setActiveFilter(activeFilter === "unclear" ? "all" : "unclear")}
            >
              <span className="count-number">{unclearCount}</span>
              <span>Unclear</span>
            </button>

            <button
              className={`status-count missing-count ${activeFilter === "missing" ? "selected" : ""}`}
              onClick={() => setActiveFilter(activeFilter === "missing" ? "all" : "missing")}
            >
              <span className="count-number">{missingCount}</span>
              <span>Missing</span>
            </button>
          </div>
          <div className="status-hint">Select a status to filter the requirement list.</div>
        </article>
      </div>

      <div className="main-grid">
        <div className="main-column">
          <article className="panel requirements-panel">
            <div className="panel-topline">
              <SectionTitle
                icon="file"
                eyebrow="EVIDENCE-BASED"
                title="Requirement analysis"
                count={filteredRequirements.length}
              />
              {activeFilter !== "all" && (
                <button className="text-button" onClick={() => setActiveFilter("all")}>
                  Clear filter
                </button>
              )}
            </div>

            <div className="requirement-list">
              {filteredRequirements.map((item, index) => (
                <div className="requirement-row" key={`${item.category}-${item.text}-${index}`}>
                  <div className="requirement-meta">
                    <StatusBadge status={item.status} />
                    <span className="category-label">
                      {categoryLabels[item.category] || "Other"}
                    </span>
                  </div>

                  <p className="requirement-text">{item.text}</p>

                  {item.evidence && (
                    <div className="evidence">
                      <Icon name="quote" size={13} />
                      <span>{item.evidence}</span>
                    </div>
                  )}
                </div>
              ))}

              {filteredRequirements.length === 0 && (
                <div className="empty-filter">No items in this category.</div>
              )}
            </div>
          </article>

          <article className="panel brief-panel">
            <div className="panel-topline">
              <SectionTitle
                icon="file"
                eyebrow="CONFIRMED DETAILS ONLY"
                title="Editable project brief"
              />

              <button
                className="button button-small button-outline"
                onClick={() => copyText(currentBrief, "brief")}
              >
                <Icon name={copied === "brief" ? "check" : "copy"} size={14} />
                {copied === "brief" ? "Copied" : "Copy brief"}
              </button>
            </div>

            {briefSections.length === 0 ? (
              <div className="empty-state compact-empty">
                <span className="empty-icon"><Icon name="alert" /></span>
                <p>No confirmed details to put in the brief yet.</p>
                <span>Use the clarification questions below before treating any details as settled.</span>
              </div>
            ) : (
              <>
                <div className="confirmed-note">
                  <Icon name="check" size={14} />
                  This draft includes only details marked as confirmed. Review and edit it to suit your workflow.
                </div>

                <textarea
                  className="brief-editor"
                  aria-label="Editable project brief"
                  value={briefText || generatedBrief}
                  onChange={(event) => setBriefText(event.target.value)}
                  rows={Math.max(7, generatedBrief.split("\n").length + 1)}
                />
              </>
            )}
          </article>
        </div>

        <aside className="side-column">
          <article className="panel checklist-panel">
            <div className="panel-topline">
              <SectionTitle
                icon="check"
                eyebrow="READY TO TRACK"
                title="Deliverables checklist"
                count={result.checklist.length}
              />

              {result.checklist.length > 0 && (
                <button
                  className="text-button"
                  onClick={() => setChecked({})}
                  title="Reset checklist"
                >
                  Reset
                </button>
              )}
            </div>

            {result.checklist.length === 0 ? (
              <p className="muted-copy">No deliverables were explicitly confirmed.</p>
            ) : (
              <div className="checklist">
                {result.checklist.map((item, index) => (
                  <label
                    className={`check-item ${checked[index] ? "is-checked" : ""}`}
                    key={`${item.label}-${index}`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checked[index])}
                      onChange={() =>
                        setChecked((previous) => ({
                          ...previous,
                          [index]: !previous[index]
                        }))
                      }
                    />

                    <span className="custom-check">
                      <Icon name="check" size={13} />
                    </span>

                    <span className="check-content">
                      <span className="check-label">{item.label}</span>
                      <small className="check-evidence">
                        Source: "{item.evidence}"
                      </small>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </article>

          <article className="panel questions-panel">
            <div className="panel-topline">
              <SectionTitle
                icon="alert"
                eyebrow="NEXT BEST ACTION"
                title="Ask your client"
                count={result.questions.length}
              />

              {result.questions.length > 0 && (
                <button
                  className="icon-button"
                  aria-label="Copy clarification questions"
                  title="Copy questions"
                  onClick={() => copyText(questionsText, "questions")}
                >
                  <Icon name={copied === "questions" ? "check" : "copy"} size={15} />
                </button>
              )}
            </div>

            <p className="side-description">
              Prioritized questions to close the gaps before work begins.
            </p>

            <div className="question-list">
              {result.questions.map((item, index) => (
                <div className="question-item" key={`${item.question}-${index}`}>
                  <span className={`priority-dot ${item.priority}`} />
                  <div>
                    <p>{item.question}</p>
                    <span className="priority-label">{item.priority} priority</span>
                  </div>
                </div>
              ))}

              {result.questions.length === 0 && (
                <p className="muted-copy">No clarification questions were generated.</p>
              )}
            </div>

            {result.questions.length > 0 && (
              <button
                className="button button-secondary full-button"
                onClick={() => copyText(questionsText, "questions")}
              >
                <Icon name={copied === "questions" ? "check" : "copy"} size={15} />
                {copied === "questions" ? "Copied to clipboard" : "Copy questions"}
              </button>
            )}
          </article>

          <article className="panel vague-panel">
            <SectionTitle
              icon="alert"
              eyebrow="WORDS TO CLARIFY"
              title="Vague terms"
              count={result.vagueTerms.length}
            />

            {result.vagueTerms.length > 0 ? (
              <div className="vague-list">
                {result.vagueTerms.map((item, index) => (
                  <div className="vague-item" key={`${item.term}-${index}`}>
                    <span className="vague-term">{item.term}</span>
                    <p>{item.reason}</p>
                    <small>“{item.evidence}”</small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">No common vague terms detected.</p>
            )}
          </article>
        </aside>
      </div>

      <div className="trust-footer">
        <span className="trust-icon"><Icon name="check" size={14} /></span>
        <span>
          <strong>Evidence over assumptions.</strong>
          Missing details stay missing until your client confirms them.
        </span>
      </div>
    </section>
  );
}

export default function App() {
  const [request, setRequest] = useState("");
  const [result, setResult] = useState(null);
  const [analyzedRequest, setAnalyzedRequest] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Prevent duplicate requests, including rapid double-clicks.
  const requestLock = useRef(false);

  async function analyze(event) {
    event.preventDefault();

    if (requestLock.current) return;

    const requestText = request.trim();

    setError("");

    if (!requestText) {
      setError("Paste a project request before starting the analysis.");
      return;
    }

    if (requestText.length > 12000) {
      setError("Your request is too long. Maximum allowed length is 12,000 characters.");
      return;
    }

    requestLock.current = true;
    setLoading(true);
    setResult(null);

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 90000);

    try {
      const response = await fetch(`${apiBaseUrl}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          request: requestText
        }),
        signal: controller.signal
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          payload.error || `Analysis failed (${response.status}). Please try again.`
        );
      }

      if (!payload.requirements || !payload.brief || !payload.checklist || !payload.questions) {
        throw new Error("The analysis service returned an incomplete response. Please retry.");
      }

      setAnalyzedRequest(requestText);
      setResult(payload);

      window.setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 80);

    } catch (caught) {
      setError(
        caught.name === "AbortError"
          ? "Analysis took too long (90 seconds). Please try again."
          : caught.message || "Could not reach the analysis service. Check your connection and retry."
      );

    } finally {
      window.clearTimeout(timeoutId);
      requestLock.current = false;
      setLoading(false);
    }
  }

  function loadSample() {
    setRequest(sampleRequest);
    setError("");
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <Brand />

        <nav className="top-nav">
          <a href="#how-it-works">How it works</a>
          <a href="#workspace">Workspace</a>
        </nav>

        <a className="top-cta" href="#workspace">
          Start a brief <Icon name="arrow" size={15} />
        </a>
      </header>

      <main>
        <section className="hero" id="workspace">
          <div className="hero-copy">
            <div className="pill-label">
              <span className="pill-spark">
                <Icon name="sparkle" size={13} />
              </span>
              THE CLARITY LAYER FOR EVERY PROJECT
            </div>

            <h1>
              Good work starts<br />
              with a <span className="gradient-text">clear brief.</span>
            </h1>

            <p className="hero-description">
              Turn the “quick idea” in your inbox into a plan you can actually build.
              Every detail traced back to the original ask.
            </p>

            <div className="hero-proof">
              <span className="proof-check"><Icon name="check" size={13} /></span>
              Confirmed-only brief
              <span className="proof-divider" />
              <span className="proof-check"><Icon name="check" size={13} /></span>
              Evidence-linked analysis
            </div>
          </div>

          <form className="input-card" onSubmit={analyze}>
            <div className="input-card-head">
              <div className="input-title-wrap">
                <span className="input-icon"><Icon name="file" size={17} /></span>
                <div>
                  <h2>Start with the request</h2>
                  <p>Paste a client message, email, or project idea.</p>
                </div>
              </div>

              <span className="private-label">
                <span /> NO APP STORAGE
              </span>
            </div>

            <label className="sr-only" htmlFor="request-input">
              Project request
            </label>

            <textarea
              id="request-input"
              value={request}
              onChange={(event) => {
                setRequest(event.target.value.slice(0, 12000));
                if (error) setError("");
              }}
              placeholder={'“We need a simple site for our studio, ideally ready soon...”'}
              rows="6"
              maxLength="12000"
              aria-describedby="request-counter"
            />

            <div className="input-footer">
              <span id="request-counter">
                {request.length.toLocaleString()} / 12,000 characters
              </span>

              <button
                type="button"
                className="sample-button"
                onClick={loadSample}
                disabled={loading}
              >
                <Icon name="plus" size={14} /> Try a sample
              </button>
            </div>

            {error && (
              <div className="error-banner" role="alert" aria-live="assertive">
                <Icon name="alert" size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              className="button button-primary analyze-button"
              type="submit"
              disabled={loading || !request.trim()}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Analyzing your request...
                </>
              ) : (
                <>
                  <Icon name="sparkle" size={17} />
                  Analyze request
                  <Icon name="arrow" size={16} />
                </>
              )}
            </button>

            <p className="privacy-note">
              Sent to the configured AI provider for analysis; not saved by this app.
            </p>
          </form>

          <div className="hero-orbit orbit-a" />
          <div className="hero-orbit orbit-b" />
        </section>

        {loading && (
          <div className="loading-note" role="status" aria-live="polite">
            <span className="spinner" />
            Finding the details, gaps, and questions in your request…
          </div>
        )}

        {result && (
          <div id="results">
            <AnalysisResults result={result} sourceText={analyzedRequest} />
          </div>
        )}

        <section className="how-section" id="how-it-works">
          <div className="section-kicker">FROM INBOX TO IN CONTROL</div>

          <h2>Clarity, in three steps.</h2>

          <p className="how-intro">
            A practical first pass at the questions every project should answer.
          </p>

          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <span className="step-icon"><Icon name="file" /></span>
              <h3>Bring the raw request</h3>
              <p>Paste the message as it arrived. Keep the original context intact.</p>
            </article>

            <article className="step-card">
              <span className="step-number">02</span>
              <span className="step-icon"><Icon name="sparkle" /></span>
              <h3>See what’s really there</h3>
              <p>Separate explicit details from ambiguity and information that’s still missing.</p>
            </article>

            <article className="step-card">
              <span className="step-number">03</span>
              <span className="step-icon"><Icon name="check" /></span>
              <h3>Move forward with confidence</h3>
              <p>Edit the confirmed brief, track deliverables, and send focused follow-up questions.</p>
            </article>
          </div>
        </section>

        <section className="bottom-cta">
          <div>
            <span className="section-kicker">LESS GUESSING. BETTER PROJECTS.</span>
            <h2>Make the next brief a better one.</h2>
          </div>

          <a className="button button-primary" href="#workspace">
            Analyze a request <Icon name="arrow" size={16} />
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <Brand />
        <span>Built for the details that make projects work.</span>
        <span className="footer-status">
          <i /> Evidence-first by design
        </span>
      </footer>
    </div>
  );
}
