# Local release-candidate verification

- Tested a separate clean source copy on Windows with Node 24.20.0, Playwright 1.62.1 and the Playwright-managed Chromium headless shell. Used the documented install and run sequence; the browser was installed in the disposable test copy, not taken from Codex or a signed-in browser.
- Verified the two default viewport sizes (1366×768 and 390×844), the demo detail navigation, and the observed selection reset being visible as a priority review rather than a confirmed defect.
- Verified an explicitly chosen local entry page and refusal of a live URL. Output was written locally as JSON and self-contained HTML.
- This is a clean-layout verification by the development environment, not an independent external-user run. macOS and Linux were not tested.
- Packaging review: no customer files, audit outputs, screenshots, private browser/configuration paths, account data, credentials or real-site URL list. The test copy and its installed browser are outside this source folder.
- MIT is prepared for AlphaProof code and the synthetic fixture. Upstream dependency notices are documented separately. Publication, OSS application and modification of existing operational versions remain out of scope.
