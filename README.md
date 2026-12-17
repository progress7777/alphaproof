# AlphaProof v0.1.0

**Public preview** · Windows setup verified · local static builds only. Live URLs, sign-in and remote hosting are not supported. macOS and Linux have not yet been verified.

[한국어 시작 안내](README.ko.md)

AlphaProof is a local, offline static-site QA tool. It records what happened when it opened a page, clicked a supported control, or returned from a detail page. In particular, a restored URL does not prove that the active tab, filter or slide was restored. An observed reset without an approved requirement is flagged for review, not called a defect.

## Quick start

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
- The report shell and setup instructions are in English. Detailed engine observations currently include Korean labels.
- Reports can include screenshots and content from the inspected build. They are written locally and ignored by Git by default. Review them before sharing. Never point the tool at a home folder or a directory containing secrets.
- Linux may need additional Chromium system libraries; see the [Playwright installation guide](https://playwright.dev/docs/browsers#install-system-dependencies). The initial candidate's setup was validated on Windows only.

## License

[MIT](LICENSE) for AlphaProof. See [NOTICE](NOTICE.md) for separately installed dependencies.
