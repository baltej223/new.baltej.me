/**
 * All factual content in one place. Sources: résumé (old site public/resume.pdf),
 * old site, public GitHub repos, and the owner's direct answers (see PRODUCT.md).
 * Nothing here is invented; unknowns are marked `placeholder: true`.
 */

export type Link = { label: string; href: string };

export type Project = {
  slug: string;
  name: string;
  line: string; // index one-liner
  lang: string;
  date: string; // display date
  /** Wrap key phrases in <Focus>…</Focus> to emphasise them. */
  summary: string;
  measured?: string;
  links: Link[];
  placeholder?: boolean;
  /** Shown large, with a plate. Everything else goes in the compact list. */
  featured?: boolean;
  /**
   * Optional hand-made illustration. Leave it out: featured projects without
   * one get a Game of Life plate seeded from their slug automatically.
   */
  plate?: { kind: "gossip" | "http" | "regression" | "autoscale"; title: string; ratio?: string };
};

export const person = {
  name: "Baltej Singh",
  intro:
    "Computer science undergraduate at Thapar Institute of Engineering and Technology, Patiala. I learn by building the parts most people import: a distributed key-value store in Go, an HTTP/1.1 server in C over raw sockets, Rust bindings to OpenCL, regression without a library.",
  studying: "B.Tech Computer Science, Thapar Institute, 2024–2028",
};

export const projects: Project[] = [
  {
    slug: "dukedb",
    name: "DukeDB",
    line: "Distributed key-value database",
    lang: "Go",
    date: "Jun 2026",
    summary:
      "A <Focus>distributed key-value database</Focus> that runs as a cluster with no external dependencies. Nodes learn about each other through a <Focus>gossip protocol</Focus>, keys are placed by consistent hashing, and any node accepts a request and forwards it to the owner. Node-to-node traffic runs over custom TCP protocols.",
    measured: "100K+ reads and writes under stress test at 100% success; 10,000 batched PUT/GETs in 0.9 s.",
    links: [{ label: "Source", href: "https://github.com/baltej223/dukedb" }],
    featured: true,
    plate: { kind: "gossip", title: "Illustration: push gossip, one row per round. Red marks nodes informed in the last 3 rounds", ratio: "16 / 9" },
  },
  {
    slug: "http-in-c",
    name: "HTTP server in C",
    line: "HTTP/1.1 over raw POSIX sockets",
    lang: "C",
    date: "Mar 2026",
    summary:
      "A single-threaded <Focus>HTTP/1.1 server</Focus> written directly against <Focus>POSIX sockets</Focus>, <Focus>without libraries</Focus>. Its parser handles headers and Content-Length, rejects malformed requests, and enforces request boundaries <Focus>at the byte level</Focus>.",
    measured: "21,000+ requests/s at under 5 ms mean latency. ApacheBench, 50 concurrent clients, 100K requests, no keep-alive.",
    links: [{ label: "Source", href: "https://github.com/baltej223/Http_in_C" }],
    featured: true,
    plate: { kind: "http", title: "Illustration: a request, parsed byte by byte", ratio: "5 / 2" },
  },
  {
    slug: "regression",
    name: "Multiple linear regression",
    line: "Ordinary least squares, from scratch",
    lang: "Rust",
    date: "Oct 2026",
    summary:
      "An <Focus>ordinary-least-squares</Focus> regression pipeline written <Focus>from scratch in Rust</Focus> and checked against <Focus>scikit-learn</Focus> on the same data.",
    measured: "Matches scikit-learn: RMSE 66,197, MAE 47,552, R² 0.698 (unstandardised features).",
    links: [{ label: "Source", href: "https://github.com/baltej223/multiple_linear_regression" }],
    featured: true,
    plate: { kind: "regression", title: "Illustration: least squares, refit on every point", ratio: "16 / 9" },
  },
  {
    slug: "opencl-rs",
    name: "opencl-rs",
    line: "Rust FFI bindings to OpenCL",
    lang: "Rust, C",
    date: "2026",
    summary: "Rust FFI bindings to OpenCL, with a dev container set up for OpenCL on Intel GPUs.",

    links: [{ label: "Source", href: "https://github.com/baltej223/opencl-rs" }],
  },
  {
    slug: "duke-client",
    name: "duke-client",
    line: "JavaScript client for DukeDB",
    lang: "JavaScript",
    date: "Jun 2026",
    summary: "The client SDK for DukeDB, for Node and Bun.",
    links: [{ label: "Source", href: "https://github.com/baltej223/duke-client" }],
  },
  {
    slug: "mirage",
    name: "Mirage AR Showdown",
    line: "Backend for a live AR event",
    lang: "Kubernetes",
    date: "Nov 2025",
    summary:
      "Backend for a campus-wide live AR event: Express and Firebase Realtime Database, on a five-node Kubernetes cluster with autoscaling.",
    measured: "2,000 concurrent users at sub-second response times.",
    links: [],
    featured: true,
    plate: {
      kind: "autoscale",
      title: "Illustration: pods scaling across five nodes under a synthetic event load",
      ratio: "16 / 9",
    },
  },
  {
    slug: "nivesh",
    name: "Nivesh Assist",
    line: "Portfolio analysis and fund comparison",
    lang: "—",
    date: "Feb 2026",
    summary:
      "An AI-assisted fintech platform for <Focus>portfolio analysis</Focus> and mutual-fund comparison, built during Makeathon 8.0, where it <Focus>took first place</Focus>.",
    links: [],
    placeholder: true,
  },
  {
    slug: "malaria",
    name: "Malaria cell predictor",
    line: "Placeholder: details to confirm",
    lang: "—",
    date: "—",
    summary: "Placeholder: the repository could not be read publicly. Description to be supplied.",
    links: [{ label: "Source", href: "https://github.com/baltej223/Predictor-for-Malaria-Cells" }],
    placeholder: true,
  },
];

export const recognition = [
  { what: "1st place", event: "Makeathon 8.0", where: "Thapar Institute", date: "Feb 2026" },
  { what: "Runner-up", event: "Web3 Hackathon, Tantrafiesta", where: "IIIT Nagpur", date: "Oct 2025" },
];

export const experience = [
  {
    role: "Backend developer",
    org: "Electronics Department, Thapar Institute",
    date: "Jun–Jul 2026",
    summary:
      "Built the <Focus>No Objection Certificate pipeline</Focus> for the university's internship portal in TypeScript and PostgreSQL, with 20+ REST endpoints for internships, student records and documents.",
  },
];

export const writing = {
  home: "https://posts.baltej.me",
  entries: [{ title: "CAP theorem and the design of distributed systems", date: "Nov 2026", href: "https://medium.com/@baltej223/cap-theorem-how-it-affects-the-design-decision-while-designing-a-distributed-system-c7a11c1ce90c" }],
};

export const contact: Link[] = [
  { label: "baltej963@gmail.com", href: "mailto:baltej963@gmail.com" },
  { label: "Résumé (PDF)", href: "https://baltej.me/resume.pdf" },
  { label: "GitHub", href: "https://github.com/baltej223" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/baltej223" },
  { label: "X", href: "https://x.com/Baltej_223" },
  { label: "LeetCode", href: "https://leetcode.com/baltej_singh/" },
];
