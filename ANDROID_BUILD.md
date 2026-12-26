# 파크가드 체험판 Android 빌드 안내

웹 화면(`out/`)을 Capacitor 8로 감싼 앱입니다. 웹 파일은 APK 안에 들어가므로 별도 서버가 필요 없고, 지도 타일을 받을 때만 인터넷을 씁니다.

## 현재 상태

| 항목 | 상태 |
|---|---|
| Android 프로젝트 구성 | 완료 |
| 타입 검사, 정적 빌드, `cap sync` | 통과 |
| 화면 동작 | 네이티브 연결부를 흉내 낸 Chromium에서 통과 (지도·주차장 응답은 가짜 데이터 사용) |
| Gradle로 APK 빌드 | **아직 안 함** (작업 환경에서 Google·Maven 서버 접근 차단) |
| 정식 서명 | **아직 안 함** |
| 실제 휴대폰 테스트 | **아직 안 함** |

## 방법 1. GitHub에서 빌드 (컴퓨터에 설치할 것 없음)

1. 이 폴더를 GitHub 비공개 저장소의 최상위에 올립니다. `.github` 폴더도 포함해야 합니다.
2. 저장소의 Actions 탭에서 **Android APK**를 엽니다. `main`에 올리면 자동으로 시작되고, Run workflow로 직접 실행할 수도 있습니다.
3. 완료된 실행의 Artifacts에서 `parkguard-demo-apk`를 받습니다. ZIP을 풀면 `parkguard-demo.apk`가 나옵니다.

## 방법 2. 내 컴퓨터에서 빌드

필요한 것: Node.js 22, pnpm 11.25.0, JDK 21, Android SDK Platform 36이 설치된 Android Studio(2025.2.1 이상).

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm android:sync     # 웹 빌드 + Android 프로젝트에 복사
pnpm android:open     # Android Studio로 열기
```

Android Studio에서 Build > Build App Bundle(s) / APK(s) > Build APK(s)를 누르거나, 터미널에서 실행합니다.

```bash
cd android
./gradlew assembleDebug        # Windows는 gradlew.bat assembleDebug
```

결과 파일: `android/app/build/outputs/apk/debug/app-debug.apk`

웹 코드를 고친 뒤에는 `pnpm android:sync`를 꼭 다시 실행하세요. 빠뜨리면 예전 화면이 APK에 들어갑니다.

## 친구에게 보낼 때

- APK를 열면 휴대폰이 "이 출처의 앱 설치 허용"을 물을 수 있습니다. 설치 후에는 다시 꺼 두는 것이 안전합니다.
- Play 스토어 심사를 받은 앱이 아니므로 Play 프로텍트 경고가 나올 수 있습니다.
- Android 7.0 이상을 대상으로 합니다.
- 화면의 CCTV는 모두 가상 예시입니다. 실제 주차 판단에 쓰지 않도록 함께 알려 주세요.

## 서명

테스트용 APK(debug)는 빌드한 컴퓨터의 임시 키로 서명됩니다. 다른 컴퓨터나 GitHub에서 다시 빌드하면 키가 달라져 기존 앱 위에 업데이트되지 않습니다. 이때는 앱을 지우고 다시 설치해야 하며, 저장한 북마크도 사라집니다.

계속 업데이트하며 나눠 줄 계획이면 본인 키를 한 번 만들어 계속 사용하세요.

```bash
cd android
keytool -genkeypair -v -keystore parkguard-release.jks -alias parkguard -keyalg RSA -keysize 2048 -validity 10000
```

`android/keystore.properties`를 만들고 본인 값으로 채웁니다.

```properties
storeFile=parkguard-release.jks
storePassword=본인_비밀번호
keyAlias=parkguard
keyPassword=본인_비밀번호
```

`./gradlew assembleRelease`를 실행하면 `android/app/build/outputs/apk/release/app-release.apk`가 만들어집니다.

키 파일과 비밀번호는 두 곳 이상에 따로 보관하세요. 잃어버리면 같은 앱으로 업데이트할 수 없습니다. 두 파일은 `.gitignore`에 들어 있지만, 폴더를 직접 압축해 공유할 때는 반드시 빼야 합니다.

## 앱 ID 바꾸기

지금 ID `com.example.parkguard.demo`는 개발용 예시입니다. 정식 배포 전에 아래 두 곳을 같은 값으로 바꾸세요.

- `capacitor.config.ts`의 `appId`
- `android/app/build.gradle`의 `applicationId` (`namespace`는 그대로 둡니다)

ID를 바꾸면 휴대폰은 다른 앱으로 인식합니다. 처음 배포한 뒤에는 바꾸지 마세요.

## 휴대폰에서 확인할 항목

- [ ] 설치, 아이콘, 시작 화면, 첫 실행 안내
- [ ] 상태바·내비게이션바에 화면이 가리지 않는지 (제스처 방식과 3버튼 방식)
- [ ] 실제 지도 타일 표시
- [ ] 내 위치 점과 오차 원이 실제 위치와 맞는지, 정확한 위치 허용, 대략적 위치만 허용, 거부, GPS 꺼짐
- [ ] 지도를 눌러 지점 선택, 반경 변경, 목록·마커·상세 연동
- [ ] 북마크가 앱을 완전히 종료한 뒤에도 남는지
- [ ] 뒤로가기로 열린 창부터 닫히고, 마지막에 두 번 눌러 종료되는지
- [ ] 비행기 모드 안내와 연결 후 지도 복구
- [ ] 가로·세로 회전, 검색창 키보드
- [ ] OpenStreetMap 출처 링크가 외부 브라우저로 열리는지

## 보안과 지도 이용

- 앱이 선언한 권한은 인터넷, 네트워크 상태, 위치(대략·정확)입니다. 백그라운드 위치는 쓰지 않습니다.
- 외부 사이트 링크는 앱 안이 아니라 브라우저로 열도록 두었습니다. HTTP 통신과 혼합 콘텐츠는 막았습니다.
- OpenStreetMap 공개 타일은 소규모 체험용으로만 쓰세요. 사용자가 늘거나 정식 공개하기 전에는 [타일 이용 정책](https://operations.osmfoundation.org/policies/tiles/)을 확인하고 상용 지도 제공자로 바꾸는 것을 검토하세요.
- `pnpm audit`에 남는 PostCSS·sharp 경고는 Next.js 빌드 도구에 포함된 것이며 APK에는 들어가지 않습니다.
