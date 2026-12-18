# Keshav Singla · Portfolio

Machine-learning engineer working on the privacy and security of ML systems.
B.Tech CSE, SRM IST Chennai, class of 2028.

**Live:** https://keshavhacker1609.github.io/portfolio/

## What's on the page
- An editorial layout with light and dark themes, a quick-navigation menu (Ctrl K or /) and expandable project entries.
- Fig. 1: a small interactive toy example of attribute erasure. The probe accuracy it shows is computed from the dots on screen.
- Fig. 2: ObscuraAI's benchmark results (leakage vs. verification for each defence). It is read live from
  [`results/benchmark/summary.json`](https://github.com/keshavhacker1609/ObscuraAI/blob/main/results/benchmark/summary.json),
  so the page always shows the latest numbers, with nothing typed in by hand.

## Stack
One HTML file with plain CSS and JavaScript. No build step, no frameworks.
Fonts: Instrument Serif, Inter Tight and JetBrains Mono.

## Run locally
```bash
python -m http.server 3000
# open http://localhost:3000
```

## Projects
- **ObscuraAI**: measures demographic leakage in face embeddings and compares LEACE, INLP, adversarial training and noise as defences
- **AutoJustice AI Nexus**: cybercrime reporting and FIR drafting with evidence forensics and fake-report checks
- **TrustLens**: refund-fraud detection that combines a five-layer rule engine with gradient boosting and an Isolation Forest
- **EduBid**: education-loan marketplace where lenders bid on student requests (4th of 200+ teams, Ideathon 6.0)
- **Phantom Protocol**: security middleware for AI agents that answers attackers with a decoy and profiles them
- **Network Security Scanner**: Nmap-based scanner with risk scoring, scan diffs, SARIF output and CI gating

---
© 2026 Keshav Singla
