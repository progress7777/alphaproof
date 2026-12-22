# Contributing to AlphaProof

Thank you for trying the public preview. External feedback is welcome, including failed installations. Testing does not require an account in AlphaProof, payment, or a customer project.

## Try one small test

1. Download the [v0.1.1 source ZIP](https://github.com/progress7777/alphaproof/releases/tag/v0.1.1) and follow the [quick-start guide](README.md).
2. Run the included fictional demo and open `report.html`. Check whether the viewport coverage and observed filter reset are understandable.
3. Optionally try a dedicated static build you own, with no private or customer data. Live URLs are not supported.
4. Share one honest result via [GitHub Issues](https://github.com/progress7777/alphaproof/issues/new/choose): version, OS, Node version, whether setup and report generation worked, what was confusing or inaccurate, and steps to reproduce any issue. You do not need to attach a report.

Please never post secrets, credentials, local absolute paths, customer files or screenshots containing private information. Use the synthetic demo to reproduce problems. If security-sensitive details are involved, do not post them publicly; request a safe private reporting method without including the details.

## Contribute code or documentation

- Open an issue with the proposed change before a broad change. Focus on a reproducible problem, documentation, regression coverage, or a well-scoped fix.
- Fork the public repository, make a separate branch and run `npm ci`, `npx playwright install chromium --only-shell`, and `npm test`. Linux may require the documented system dependencies. Keep Chromium sandboxing enabled; see the Ubuntu 24.04 limitation in the README.
- In your pull request, explain the behavior change and list tests run. Add a regression test for a changed decision. Do not mark unknown results as passed, weaken isolation, or add customer data or paid-service dependencies.
- The public GitHub Actions workflow runs the existing regression tests on Windows Server 2025, macOS 15, and Ubuntu 22.04. A green run is not a production-site certification.

Contributions to the public repository are under its [MIT license](LICENSE). Please only submit material that you have permission to contribute.

## 한국어

외부 테스트 경험을 환영합니다. 설치가 실패한 경우도 유용한 피드백입니다.

1. [v0.1.1 다운로드](https://github.com/progress7777/alphaproof/releases/tag/v0.1.1) 후 [한국어 안내](README.ko.md)대로 동봉 예제를 실행해 주세요.
2. 보고서가 생성되었는지, 화면 크기와 필터 초기화 내용을 이해할 수 있는지 확인해 주세요. 원한다면 본인 소유의 정적 빌드도 시험하세요.
3. [GitHub 이슈](https://github.com/progress7777/alphaproof/issues/new/choose)에 운영체제, Node 버전, 설치·실행 결과, 이해하기 어려웠던 점, 오류 재현 방법을 남겨 주세요. 보고서 첨부는 필수가 아닙니다.

개인정보·고객 자료·인증 정보·로컬 절대 경로는 공개 이슈에 올리지 마세요. 보안 문제는 세부 내용을 공개하지 않고 비공개 제보 방법을 요청해 주세요. 코드 기여는 작은 변경부터 진행하며 `npm test`를 실행하고 변경 목적과 검증 결과를 적어 주세요. 미확인을 통과로 바꾸거나 보안 샌드박스를 약화해서는 안 됩니다.
