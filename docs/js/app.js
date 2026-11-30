import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11.4.0/dist/mermaid.esm.min.mjs';

const app = document.getElementById('app');
const isTopicPage = location.pathname.endsWith('topic.html');

const SECTIONS = [
  { category: 'businessEntity', title: 'Key Business Entities', subtitle: 'The core objects that the business creates, tracks, and pays.' },
  { category: 'lineOfBusiness', title: 'Lines of Business', subtitle: 'The main kinds of P&C insurance, what each covers, and who buys it.' },
  { category: 'stakeholder', title: 'Key Stakeholders', subtitle: 'The people and organizations that take part in insurance transactions.' },
];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

function setTitle(name) {
  document.title = name ? `${name} - P&C Insurance Domain` : 'P&C Insurance Domain';
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

function renderHome(topics) {
  setTitle('');
  const sections = SECTIONS.map((section) => {
    const tiles = topics
      .filter((item) => item.category === section.category)
      .map((item) => `
        <div class="col-12 col-sm-6 col-lg-4">
          <a class="domain-tile accent-${esc(item.accent)}" href="topic.html?id=${encodeURIComponent(item.slug)}">
            <div class="tile-icon" aria-hidden="true"><i class="bi bi-${esc(item.icon)}"></i></div>
            <h3 class="tile-name h5">${esc(item.name)}</h3>
            <p class="tile-tagline">${esc(item.tagline)}</p>
          </a>
        </div>`).join('');
    return `
      <h2 class="section-title h4">${esc(section.title)}</h2>
      <p class="section-subtitle">${esc(section.subtitle)}</p>
      <div class="row g-3">${tiles}</div>`;
  }).join('');

  app.innerHTML = `
    <section class="text-center py-4">
      <h1 class="display-6 fw-bold">Understanding the P&amp;C Insurance Domain</h1>
      <p class="lead text-muted mb-0">
        Property and casualty (P&amp;C) insurance covers losses to property and liability to others.
        Select a tile to learn what it is and how it fits into the business.
      </p>
    </section>
    ${sections}`;
}

function renderGuide(guide) {
  let lastPhase = '';
  let stepNumber = 0;
  const steps = guide.steps.map((step) => {
    stepNumber++;
    let heading = '';
    if (step.phase !== lastPhase) {
      lastPhase = step.phase;
      heading = `<h3 class="h6 mt-4 text-uppercase text-muted">${esc(step.phase)}</h3>`;
    }
    return `${heading}
      <div class="process-step">
        <span class="step-number">${stepNumber}</span>
        <h3 class="h6 mb-1">${esc(step.title)}</h3>
        <p class="small text-muted mb-2"><strong>Who:</strong> ${esc(step.actor)} &nbsp;|&nbsp; <strong>When:</strong> ${esc(step.timeframe)}</p>
        <p>${esc(step.summary)}</p>
        <ul class="mb-0">${step.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      </div>`;
  }).join('');

  const diagrams = guide.diagrams.length ? `
    <h2 class="h5 mt-4">Diagrams</h2>
    ${guide.diagrams.map((d) => `
      <h3 class="h6 mt-3">${esc(d.title)}</h3>
      <p class="text-muted small">${esc(d.caption)}</p>
      <div class="diagram-box"><pre class="mermaid">${esc(d.mermaidSource)}</pre></div>`).join('')}` : '';

  return `
    <h2 class="h5 mt-4">Step-by-step process</h2>
    <p>${esc(guide.intro)}</p>
    ${steps}
    ${diagrams}`;
}

function renderWorked(workedExamples) {
  if (!workedExamples.length) return '';
  const items = workedExamples.map((w) => `
      <section class="worked-example">
        <h3 class="h6 mb-1">${esc(w.title)}</h3>
        <p class="formula small mb-2">${esc(w.formula)}</p>
        <p>${esc(w.scenario)}</p>
        <table class="table table-sm mb-2">
          <tbody>
            ${w.lines.map((l) => `<tr><td>${esc(l.label)}</td><td class="text-end text-nowrap fw-semibold">${esc(l.value)}</td></tr>`).join('')}
          </tbody>
        </table>
        <p class="mb-1"><strong>Answer:</strong> ${esc(w.answer)}</p>
        <p class="text-muted mb-0"><strong>Why it matters:</strong> ${esc(w.takeaway)}</p>
      </section>`).join('');
  return `
    <h2 class="h5 mt-4">Worked examples</h2>
    <p class="text-muted small">The numbers are made up to keep the arithmetic simple.</p>
    ${items}`;
}

function renderExamples(examples) {
  if (!examples.length) return '';
  return `
    <h2 class="h5 mt-4">Real-world examples</h2>
    <ul class="list-unstyled">
      ${examples.map((e) => `<li class="mb-2"><strong>${esc(e.name)}</strong><br /><span class="text-muted">${esc(e.note)}</span></li>`).join('')}
    </ul>`;
}

function renderRelated(related) {
  if (!related.length) return '';
  return `
    <h2 class="h5 mt-4">Related topics</h2>
    <div class="d-flex flex-wrap gap-2">
      ${related.map((r) => `<a class="btn btn-outline-primary btn-sm" href="topic.html?id=${encodeURIComponent(r.slug)}">${esc(r.name)}</a>`).join('')}
    </div>`;
}

function renderTopic(topic, detail, topicsBySlug) {
  setTitle(topic.name);
  const { guide = null, realWorldExamples = [], workedExamples = [] } = detail;
  const related = topic.relatedSlugs.map((slug) => topicsBySlug[slug]).filter(Boolean);

  app.innerHTML = `
    <nav aria-label="breadcrumb" class="mt-3">
      <a href="index.html">&larr; Back to all topics</a>
    </nav>
    <article class="detail-card mt-3">
      <header class="d-flex align-items-start gap-3 mb-3">
        <div class="tile-icon large accent-${esc(topic.accent)}" aria-hidden="true"><i class="bi bi-${esc(topic.icon)}"></i></div>
        <div>
          <span class="badge text-bg-secondary mb-2">${esc(topic.categoryLabel)}</span>
          <h1 class="h2 mb-1">${esc(topic.name)}</h1>
          <p class="text-muted mb-0">${esc(topic.tagline)}</p>
        </div>
      </header>

      <h2 class="h5 mt-4">Overview</h2>
      <p>${esc(topic.overview)}</p>

      <h2 class="h5 mt-4">${esc(topic.responsibilitiesHeading)}</h2>
      <ul>${topic.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>

      <h2 class="h5 mt-4">Key terms</h2>
      <div class="d-flex flex-wrap gap-2">
        ${topic.keyTerms.map((t) => `<span class="badge rounded-pill text-bg-light border">${esc(t)}</span>`).join('')}
      </div>

      ${guide ? renderGuide(guide) : ''}
      ${renderWorked(workedExamples)}
      ${renderExamples(realWorldExamples)}
      ${renderRelated(related)}
    </article>`;

  if (guide && guide.diagrams.length) {
    mermaid.initialize({ startOnLoad: false, theme: 'neutral', flowchart: { useMaxWidth: true } });
    mermaid.run({ querySelector: '.mermaid' });
  }
}

function showError(message) {
  app.innerHTML = `<div class="alert alert-warning mt-3">${esc(message)}</div>`;
}

async function main() {
  try {
    const topics = await loadJson('data/topics.json');
    if (!isTopicPage) {
      renderHome(topics);
      return;
    }
    const id = (new URLSearchParams(location.search).get('id') || '').toLowerCase();
    const topic = topics.find((t) => t.slug.toLowerCase() === id);
    if (!topic) {
      setTitle('Not found');
      showError('That topic does not exist. Return to the topic list to pick one.');
      return;
    }
    const details = await loadJson('data/details.json');
    const topicsBySlug = Object.fromEntries(topics.map((t) => [t.slug, t]));
    renderTopic(topic, details[topic.slug] ?? {}, topicsBySlug);
  } catch (error) {
    showError(error.message);
  }
}

main();
