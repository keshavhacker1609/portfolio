# Keshav Singla · Portfolio

I build across machine learning, backend systems and security.
B.Tech CSE, SRM IST Chennai, class of 2028.

**Live:** https://keshavhacker1609.github.io/portfolio/

## What's on the page
- An opening made of thousands of 3D pins that move into my initials and then my name. Type on the wall and it spells your word.
- Six projects, each with something to try: break an evidence seal, run a loan auction, judge a refund claim, attack an AI agent.
- ObscuraAI's results, read live from
  [`results/benchmark/summary.json`](https://github.com/keshavhacker1609/ObscuraAI/blob/main/results/benchmark/summary.json),
  so the page always shows the latest numbers.
- Light and dark themes, quick navigation (Ctrl K), and a simpler version for reduced motion or browsers without WebGL.

## Stack
Plain HTML, CSS and JavaScript, no frameworks. `index.html` is the page, `pins.js` the pin wall (WebGL2) and `demos.js` the project demos.
Fonts: Anybody and Mona Sans.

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
