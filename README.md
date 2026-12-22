# AlphaProof v0.1.1 • public preview

**Public preview** · Windows Server 2025, macOS 15 and Ubuntu 22.04 verified · local static builds only. Live URLs, sign-in and remote hosting are not supported. See below for the Ubuntu 24.04 limitation.

[한국어 시작 안내](README.ko.md) · [Download v0.1.1](https://github.com/progress7777/alphaproof/releases/tag/v0.1.1) · [Try it and give feedback](CONTRIBUTING.md)

[![Regression checks](https://github.com/progress7777/alphaproof/actions/workflows/regression.yml/badge.svg)](https://github.com/progress7777/alphaproof/actions/workflows/regression.yml)

AlphaProof is a local, offline static-site QA tool. It records what happened when it opened a page, clicked a supported control, or returned from a detail page. In particular, a restored URL does not prove that the active tab, filter or slide was restored. An observed reset without an approved requirement is flagged for review, not called a defect.

## What an actual report looks like

![AlphaProof v0.1.1 report showing viewport coverage and selection reset review](docs/report-en-1440.png)

Actual screenshot from the included fictional Northstar Workshop demo, not a customer site. The run recorded 34 checked items, 10 observations and 9 unconfirmed items; the latter are not treated as passes. The demo deliberately resets a filter after returning from a detail page, so the report presents this for review rather than assuming a defect. Detailed observations may be in Korean.

## When to use AlphaProof

- **Before handing off a static portfolio or landing page:** export a trusted local build, run the audit, and review viewport and navigation findings before publishing.
- **After changing a catalog or project gallery:** check that visiting an item and returning preserves the intended tab or filter. Compare the observation with the actual requirement.
- **Before sharing a fix with a teammate:** use the local HTML report and captured evidence to explain what happened. Re-run after the fix; share only evidence you have reviewed for privacy.

These are intended workflows, not claims of external customer adoption or comprehensive production-site validation.

## Quick start — Windows (no terminal commands)
1. Extract the complete folder. Install Node.js 22+ from [nodejs.org](https://nodejs.org/) if needed.
2. Double-click `Start AlphaProof.cmd`. Choose English (2), then Demo (1).
3. If asked, type Y to install the pinned Playwright package and Chromium locally. This first setup needs internet and disk space. The launcher opens the report in your default browser.
4. For your own trusted build, choose option 2 and enter its folder path (must contain index.html). Option 3 repairs only the dependencies in this project folder; it may reinstall them. Existing reports are kept.

No account, API key or administrator access is requested by AlphaProof. If Node/npm is missing, install Node from its official site, then reopen the launcher. If download errors occur, check internet/proxy/disk space, run option 3, or follow the manual commands below. If Windows blocks the script under your organization’s policy, do not bypass it; ask your administrator or use the allowed manual procedure. If the report does not open automatically, open its printed report.html path.

### Linux troubleshooting — Ubuntu 24.04

Chromium may fail at launch with `No usable sandbox`, even after installation succeeds, because of restrictions on unprivileged user namespaces. This was reproduced on the Ubuntu 24.04 GitHub-hosted runner; it does not establish that every Ubuntu 24.04 machine is affected. Do not disable Chromium sandboxing, AppArmor, or system security restrictions. Use an approved environment that supports Chromium sandboxing: the same source passed on an Ubuntu 22.04 runner without changing security settings. If system libraries are missing, see [Playwright system dependencies](https://playwright.dev/docs/browsers#install-system-dependencies); on Linux, `npx playwright install --with-deps chromium --only-shell` is the tested installation command when system package installation is permitted. For background, see the [Chromium namespace documentation](https://chromium.googlesource.com/chromium/src/+/main/docs/security/apparmor-userns-restrictions.md). Do not apply security-weakening workarounds.

## Manual terminal setup

Prerequisites: Node.js 22 or newer, npm, and a platform supported by Playwright's Chromium. Use a terminal in this directory. No Codex installation, account, API key, or paid service is required.

```sh
npm ci
npx playwright install chromium --only-shell
npm run demo
```

Open the `results/run-…/report.html` path printed by the last command. The report should show two viewport sizes, verified detail navigation among the checked items, and **Priority review: observed selection resets**. Open `audit.json` in the same directory for raw observations. The fictional Northstar Workshop demo deliberately resets a project filter. The report highlights the reset without assuming that it is a defect.

Run `npm test` to verify return-state decisions and run the offline demo from a clean working directory. The test makes a temporary output directory and prints the result.

## Audit your own build

```sh
node cli.cjs --preview ./dist
node cli.cjs --preview ./dist examples/index.html --six
```

Pass a dedicated directory containing only static output you own or are authorized to inspect. Default entry: `index.html`. `--six` adds desktop, tablet and small phone sizes; these are emulated CSS viewports, not physical-device tests. Run from a writable directory. Exit code 1 means the command failed or arguments are invalid; 2 means the audit was partially completed and you should inspect the report. A completed run is **not** a release approval.

- No live URL, login, remote/browser-profile connection, form submission, or backend service is supported. Use relative URLs and local assets. Pages are rendered from local files in an isolated, offline Chromium context. Internet access is used for dependency and browser installation, not for the audit.
- This release is a representative sampler, not a complete crawler or accessibility certification. Unmatched controls, remote dependencies and behavior requiring a server may be unknown or unsupported. Keep manual checks for important flows.
- The report shell supports Korean (`--ko`) and English (default); engine observation text may be in Korean. Example: `node cli.cjs --demo --ko`. The Windows launcher selects the report language for you.
- Reports can include screenshots and content from the inspected build. They are written locally and ignored by Git by default. Review them before sharing. Never point the tool at a home folder or a directory containing secrets.
- Cross-platform verification covers the simulated menu on Windows and terminal installation on macOS 15 and Ubuntu 22.04. The Ubuntu 24.04 runner remains unsupported by the tested setup. See [VERIFY.md](VERIFY.md) for limits and results.

## License

[MIT](LICENSE) for AlphaProof. See [NOTICE](NOTICE.md) for separately installed dependencies.
