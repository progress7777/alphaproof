# AlphaProof v0.1.1 · 공개 프리뷰

내 컴퓨터의 정적 홈페이지를 검사하고, 화면 크기·대표 이동·상세에서 돌아왔을 때의 선택 상태를 보고서로 기록하는 도구입니다. Windows Server 2025, macOS 15, Ubuntu 22.04에서 설치·실행을 검증했으며 라이브 URL 검사는 지원하지 않습니다.

[v0.1.1 다운로드](https://github.com/progress7777/alphaproof/releases/tag/v0.1.1) · [테스트 및 피드백 참여 안내](CONTRIBUTING.md#한국어) · [자동 회귀 검증 결과](https://github.com/progress7777/alphaproof/actions/workflows/regression.yml)

## 실제 검수 보고서 예시

![AlphaProof v0.1.1 실제 예제 보고서](docs/report-ko-1440.png)

동봉된 가상 Northstar Workshop 예제로 직접 생성한 보고서입니다. 확인 34건, 관찰 10건, 미확인 9건이며 미확인은 통과가 아닙니다. 예제에서 의도적으로 재현하는 상세 페이지 복귀 후 필터 초기화를 중요 확인 사항으로 표시합니다. 실제 고객 사이트나 외부 사용자 검수 기록은 아닙니다.

## 활용 사례

- 홈페이지 납품 전: 승인된 정적 빌드를 불러와 화면 폭과 대표 이동 경로를 살핍니다.
- 작업 사례·상품 목록 변경 후: 상세를 보고 돌아왔을 때 탭이나 필터가 의도대로 유지되는지 비교합니다.
- 수정 내용을 공유할 때: 캡처가 포함된 HTML 보고서를 검토하고 수정 뒤 다시 실행합니다. 고객 자료나 개인정보가 포함된 보고서는 외부에 공유하지 않습니다.

## Windows에서 클릭으로 실행하기

1. 전체 ZIP을 압축 해제하세요. Node.js 22 이상이 없다면 [공식 Node.js 사이트](https://nodejs.org/ko)에서 설치하세요.
2. 압축을 푼 폴더에서 **Start AlphaProof.cmd**를 두 번 클릭하세요.
3. 한국어(1) → 예제로 시작(1)을 선택하세요. 첫 실행은 필요한 구성 요소를 이 폴더에 설치할지 묻습니다. 인터넷 연결과 저장 공간이 필요하며, 동의하면 Y를 입력합니다.
4. 검사가 끝나면 기본 브라우저에서 보고서가 열립니다. **주요 확인: 선택 초기화**를 확인해 보세요. 예제는 이를 일부러 재현하며, 기획 의도 없이는 결함으로 확정하지 않습니다.
5. 내 정적 홈페이지를 검사하려면 2번에서 index.html이 있는 전용 폴더를 지정하세요. 고객 비밀이나 개인 자료가 들어 있는 폴더는 지정하지 마세요.

## 막혔을 때

- Node.js/npm 없음: 공식 사이트에서 Node.js 설치 후 실행 파일을 다시 여세요.
- 첫 설치 실패: 인터넷·프록시·저장 공간을 확인한 뒤 메뉴 3번(설치 복구)을 선택하세요. 프로젝트 폴더 내부의 의존성을 다시 설치할 수 있으며 생성된 보고서는 유지합니다.
- 뷰어가 안 열림: 출력된 results/run-…/report.html을 직접 열면 됩니다.
- 회사 정책으로 실행 파일이 차단됨: 보안 정책을 해제하지 말고 승인된 방법으로 실행하세요.

### Linux 설치 제한 — Ubuntu 24.04

- Ubuntu 24.04 GitHub 검증 환경에서는 설치 후 Chromium 실행 시 `No usable sandbox` 오류가 발생했습니다. 비특권 사용자 네임스페이스 제한과 관련된 실행 환경 문제이며 모든 Ubuntu 24.04 PC가 영향을 받는다고 확인한 것은 아닙니다.
- Chromium 샌드박스와 AppArmor 등 시스템 보안 설정을 해제하지 마세요. 보안 설정을 유지한 Ubuntu 22.04 검증 환경에서는 동일 소스로 검사와 보고서 생성까지 통과했습니다. 해당 환경 또는 관리자에게 승인받은 샌드박스 지원 환경을 이용하세요.
- Linux 시스템 라이브러리가 누락된 경우 시스템 패키지 설치 권한이 있는 환경에서 `npx playwright install --with-deps chromium --only-shell`을 사용하세요. [Playwright 설치 안내](https://playwright.dev/docs/browsers#install-system-dependencies) · [Chromium 제한 설명](https://chromium.googlesource.com/chromium/src/+/main/docs/security/apparmor-userns-restrictions.md). 보안을 약화하는 우회 방법은 사용하지 마세요.

## 기존처럼 터미널로 실행

```sh
npm ci
npx playwright install chromium --only-shell
node cli.cjs --demo --ko
```

직접 폴더를 검사할 때: `node cli.cjs --preview ./dist --ko`. 6가지 화면 폭은 `--six`를 추가하세요.

검수 결과는 로컬에 저장되며, 미확인은 통과가 아닙니다. macOS 15 및 Ubuntu 22.04에서도 실행을 검증했지만 Ubuntu 24.04는 위 제한이 있습니다. PC에서 모의 모바일 화면을 사용하므로 실제 휴대폰 테스트는 아닙니다. [검증 기록](VERIFY.md) · [영문 안내](README.md) · [MIT 라이선스](LICENSE)
