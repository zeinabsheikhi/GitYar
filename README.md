<img src="brand.svg" width="72" alt="GitYar">

# GitYar | گیت‌یار

**[Live demo · اجرای آنلاین گیت‌یار](https://zeinabsheikhi.github.io/GitYar/)** · [کارگاه](https://zeinabsheikhi.github.io/GitYar/START.html) · [درسنامه](https://zeinabsheikhi.github.io/GitYar/LESSONS.html)

Offline Persian Git workshop with 15 lessons, 70 exercises, 30 session questions, a five-question diagnostic and a multi-file branch simulator. Download the repository as a ZIP, extract it, then open index.html in a browser. No build, account or server is required for the local lessons.

[راهنمای فارسی](README.fa.md) · [Roadmap](ROADMAP.md)

## Contents
- index.html — start here for the sandbox, diagnostic quiz and WordPress handoff exercise
- START.html — guided practice, copy buttons, personal notes and progress backup
- LESSONS.html — searchable quick reference
- workshop.js — browser-only enhancements shared by the workshop pages
- shop and automation — starter files for the training tasks

## Practice safely
Copy shop and automation into a separate empty directory outside this repository before running the Git exercises. Keep them side by side. Use a disposable practice repository for the GitHub sessions. Do not initialize a nested repository inside this checkout. Backup files may contain personal notes. Browser storage is tied to the current browser and file location.

## Development
Run python test_workshop.py and node --check workshop.js. Open the pages locally to test the UI. Run python test_browser.py with Chrome installed. Pull requests and pushes to main run .github/workflows/checks.yml. The separate automation directory contains a teaching sample. No deployment is configured.

## Credits
Practice topics inspired by Jadi’s Git and GitHub course on Maktabkhooneh. AI-assisted implementation and educational content. Vazirmatn is distributed under the SIL Open Font License included in the embedded font notices.
