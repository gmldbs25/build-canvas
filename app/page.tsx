// Keep the newest work first. Add future projects at the top with the next index.
const works = [
  { index: "08", title: "소수의 파동, 기계가 쓴 증명", type: "RIEMANN HYPOTHESIS · LEAN FORMAL VERIFICATION", year: "2026.11", href: "./riemann-lean/" },
  {
    index: "07",
    title: "The Evolution of the Web",
    type: "WEB HISTORY · INTERACTIVE EXHIBIT",
    year: "2026.11",
    href: "./web-evolution/",
    inProgress: false,
  },
  {
    index: "06",
    title: "FAB FLOW",
    type: "SEMICONDUCTOR LOGISTICS · INTERACTIVE DOCUMENTARY",
    year: "2026.10",
    href: "./fab-flow-preview/",
  },
  {
    index: "05",
    title: "KotoMachi를 만들며",
    type: "DEVELOPMENT JOURNAL",
    year: "2026.10",
    href: "./kotomachi/",
  },
  {
    index: "04",
    title: "컴퓨터가 기억하는 방식",
    type: "NAND FLASH · INTERACTIVE EXPLAINER",
    year: "2026.09",
    href: "./nand-flash/",
  },
  {
    index: "03",
    title: "LLM to AGENT",
    type: "AI · INTERACTIVE EXPLAINER",
    year: "2026.08",
    href: "./transformer-to-agent/",
  },
  {
    index: "02",
    title: "World Models × ORCA",
    type: "AI · INTERACTIVE STORY",
    year: "2026.07",
    href: "./orca/",
  },
  {
    index: "01",
    title: "TEXAS TRACE",
    type: "TRAVEL · MAP EXPERIENCE",
    year: "2026.05",
    href: "./texas-trace/",
  },
];

export default function Home() {
  return (
    <main className="canvas-page">
      <section className="identity" aria-labelledby="site-title">
        <h1 id="site-title" className="wordmark">
          <button
            className="wordmark-trigger"
            type="button"
            popoverTarget="nz-poster"
            popoverTargetAction="show"
            aria-label="Open New Zealand South Island travel poster"
          >
            build <span className="cursor-mark" aria-hidden="true">_</span> canvas
          </button>
        </h1>
        <div
          id="nz-poster"
          className="poster-popover"
          popover="auto"
          role="dialog"
          aria-label="New Zealand South Island travel poster"
        >
          <div className="poster-popover-header">
            <p>NEW ZEALAND · SOUTH ISLAND ROAD TRIP</p>
            <button
              className="poster-close"
              type="button"
              popoverTarget="nz-poster"
              popoverTargetAction="hide"
              aria-label="Close travel poster"
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <img
            className="poster-image"
            src="./nz-south-island-poster.webp"
            alt="New Zealand South Island road trip poster for December 9–19, 2026, with photos of Aoraki, Lake Tekapo, Tasman Glacier, Wanaka, Queenstown, Milford Sound, a route map, and the night sky."
            loading="lazy"
            decoding="async"
          />
        </div>
        <p className="statement">
          <a className="identity-link" href="./elsewhere/">by heeyoon. ✦</a>
        </p>
      </section>

      <section className="works" aria-labelledby="works-title">
        <h2 id="works-title">works</h2>
        <ol className="work-list">
          {works.map((work) => (
            <li key={work.index}>
              <a className="work-row" href={work.href}>
                <span className="work-index-group">
                  <span className="work-index">{work.index}</span>
                  {work.inProgress && (
                    <span className="work-status">
                      작업 중
                    </span>
                  )}
                </span>
                <strong>{work.title}</strong>
                <span className="work-type">{work.type}</span>
                <span className="work-year">{work.year}</span>
                <span className="work-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
