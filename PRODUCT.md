# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js + strict TypeScript for structure; Rust compiled to WebAssembly for the simulation engine; Web Worker for computation; Canvas 2D for rendering; plain CSS with a design-token system. Minimal dependencies, no UI component library. (User-specified in prompt.md §6, §9.)

## Users

Two audiences, weighted about equally (confirmed 2026-12-17):
- **Evaluators** — systems/infra engineers, interviewers and recruiters deciding quickly whether the engineering work is real and deep.
- **Peers** — fellow builders and creative-coders who will linger, play with the simulation, and read the writing.

## Product Purpose

Personal portfolio of Baltej Singh at new.baltej.me. It should show a systems-minded engineer who builds things from first principles, and do that through how the site itself is built as well as through its content. Success: an evaluator finds substantive projects within seconds; a peer stays to play with the artwork and finds it computationally honest.

## Positioning

The centrepiece is a real, verifiably correct Conway's Game of Life (B3/S23) running in Rust→WASM in a worker. Cell colour encodes actual cell age, and all telemetry is read from runtime state. The site's argument: complex behaviour from simple rules, and understanding what's beneath abstractions. The site is not a generic full-stack developer portfolio.

Framing (user, 2026-12-17): do **not** position Baltej as a "systems engineer". That reads as a senior role and over-claims for an undergraduate. Present him as a student engineer who learns by building things from scratch: databases, servers, bindings, ML, simulations. Backend and distributed-systems work appears as projects and interests, not as a job title. Curiosity and range come first, specialisation second.

## Operating Context

Visitors arrive from résumé links, GitHub, LinkedIn, hackathon contexts and posts.baltej.me. Desktop and mobile both matter.

## Capabilities and Constraints

- All work lives in ~/Desktop/files/new.baltej.me/. The old site (~/Desktop/files/baltej.me/) is read-only and serves as a source of facts only, never of design.
- No deployment without explicit permission.
- The site must stay fully usable if WASM or the simulation fails.
- The simulation must never alter its rules for aesthetics and must never show fabricated telemetry. Any auto-reseed must be disclosed.
- Writing lives at posts.baltej.me (external; do not modify).

## Brand Commitments

- Name: Baltej Singh. Working title of the artwork: "Emergence" (provisional).
- Voice: specific, understated, authentic. Avoid generic developer slogans.
- Independent of the friend's (Saurya's) portfolio, which is a quality bar only. No screenshot was provided, so the work proceeds from the written description.
- Personal interests named in About (owner-approved, 2026-12-17): Hindustani classical music, poetry, learning languages, reading, journaling, running. The teentaal figure illustrates the Hindustani interest.

## Evidence on Hand

Verified from the old site and résumé (public/resume.pdf):
- **Education:** B.Tech Computer Science, Thapar Institute of Engineering and Technology, Patiala, Aug 2024 – May 2028.
- **DukeDB** (Jun 2026, Go): distributed key-value store; zero dependencies; consistent hashing, gossip-based membership, custom TCP protocols, request forwarding. Stress-tested at 100K+ ops, 100% success rate, 0.9 s per 10,000 batched PUT/GET. github.com/baltej223/dukedb
- **duke-client** (Jun 2026, JS): client for DukeDB. github.com/baltej223/duke-client
- **HTTP server in C** (Mar 2026): HTTP/1.1 over raw POSIX sockets, single-threaded, no dependencies; byte-level parser. ApacheBench: 21,000+ req/s, sub-5 ms average latency, 50 concurrent clients, 100K requests, no keep-alive. github.com/baltej223/Http_in_C
- **opencl-rs** (Jul 2026, Rust/C): Rust FFI bindings to OpenCL plus a dev container for Intel GPUs. github.com/baltej223/opencl-rs
- **Mirage AR Showdown** (Nov 2025): Express, Firebase, Docker, Kubernetes; 5-node autoscaling for 2,000 concurrent users; Firebase security rules; 99.99% uptime on live campus event traffic. Show on site.
- **Nivesh Assist** (Feb 2026): AI-powered fintech platform (portfolio analysis, mutual-fund comparison); won 1st at Makeathon 8.0. Show on site.
- **multiple_linear_regression** (ML): github.com/baltej223/multiple_linear_regression (details to read from repo).
- **Predictor-for-Malaria-Cells** (ML): github.com/baltej223/Predictor-for-Malaria-Cells (details to read from repo).
- **Experience:** Backend Developer, Electronics Department, Thapar University (Jun–Jul 2026): NOC generation pipeline (TypeScript, PostgreSQL); 20+ REST endpoints. (The owner removed "serving 250+ students" from the site on 2026-12-17; don't reintroduce it.)
- **Awards:** 1st place, Makeathon 8.0, Thapar (Feb 2026), project Nivesh Assist; Runner-up, Web3 Hackathon, Tantrafiesta 2025, IIIT Nagpur (Oct 2025).
- **Writing:** posts.baltej.me (e.g. "CAP Theorem", Nov 2026).
- **Links:** github.com/baltej223, linkedin.com/in/baltej223 (confirmed), x.com/Baltej_223, leetcode.com/baltej_singh, stackoverflow user 18618367, youtube @baltejsingh21, instagram baltej_223, email baltej963@gmail.com, résumé PDF, PGP pubkey page.

Resolved with user (2026-12-17):
- HTTP server date: Mar 2026 (résumé is authoritative).
- LinkedIn: /in/baltej223.
- The old about-page copy is discarded and will be rewritten from scratch.
- ML is represented by the two repos above. (An earlier note removed OS from the interests; the owner's own About text, 2026-12-17, now names operating systems among the systems he is fascinated by.)
- No phone number on the site.
- Mirage AR Showdown and Nivesh Assist both appear on the site.

## Product Principles

1. Truth over decoration: every number, colour and label is real state or a verified fact.
2. Show depth through construction: the site's own engineering is part of the portfolio.
3. Fast to evaluate, rewarding to explore: serve both the 30-second reader and the person who lingers.
4. Restraint is a choice, not an absence of design.

## Accessibility & Inclusion

Respect prefers-reduced-motion; provide an accessible pause control for the simulation; keep text readable regardless of simulation state; support keyboard and touch; WCAG AA contrast.
