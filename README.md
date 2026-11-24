# Grunity (그루니티)

그루니티(Grunity)는 일상 속 친환경 활동을 지원하는 웹 및 Android 서비스입니다. 분리배출 가이드, 다회용기 매장 정보, 만보기 및 리워드 등의 기능을 제공합니다.

이 저장소에는 React 웹 클라이언트, Node.js/Express 백엔드, Kotlin 기반 Android 앱, MySQL 데이터베이스 구조 SQL 및 웹·앱 시연 영상이 포함되어 있습니다.

> **실행 전 확인**  
> 이 저장소는 프로젝트 소스 코드와 실행 설정 예시를 공유합니다. 다운로드만으로 온라인 서비스가 자동 실행되지는 않습니다. 전체 기능을 실행하려면 Node.js, MySQL, Android 개발 환경과 네이버 지도 API 설정이 필요합니다. 별도의 상시 운영 서버는 제공하지 않으므로, 사용자가 자신의 PC 또는 서버에 실행 환경을 구성해야 합니다.

## 1. 저장소 구성

```text
Grunity-Release/
├── README.md
│
├── Android/
│   ├── .gitignore
│   ├── build.gradle.kts
│   ├── gradle.properties
│   ├── gradlew
│   ├── gradlew.bat
│   ├── settings.gradle.kts
│   ├── app/
│   │   ├── .gitignore
│   │   ├── build.gradle.kts
│   │   ├── proguard-rules.pro
│   │   └── src/
│   │       ├── androidTest/
│   │       ├── main/
│   │       │   ├── AndroidManifest.xml
│   │       │   ├── java/
│   │       │   ├── keepRules/
│   │       │   └── res/
│   │       └── test/
│   └── gradle/
│       ├── gradle-daemon-jvm.properties
│       ├── libs.versions.toml
│       └── wrapper/
│           ├── gradle-wrapper.jar
│           └── gradle-wrapper.properties
│
├── Database/
│   └── grunity_schema.sql
│
├── Demo/
│   ├── Grunity_Demo_APP.mp4
│   └── Grunity_Demo_WEB.mp4
│
└── Web/
    ├── .gitignore
    ├── react-mysql-client/
    │   ├── .env
    │   ├── .gitignore
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── README.md
    │   ├── public/
    │   └── src/
    └── react-mysql-server/
        ├── .env
        ├── package.json
        ├── package-lock.json
        ├── server.js
        └── uploads/
```

`node_modules`, Android의 Gradle 캐시 및 `local.properties`, 각 프로젝트의 빌드 결과물은 저장소에 포함하지 않습니다. Node.js 패키지는 `npm ci` 명령으로 다시 설치하며, Android 빌드 구성요소는 Android Studio와 Gradle Wrapper를 통해 준비합니다.

## 2. 필요한 개발 환경

| 구성 | 필요 환경 |
|---|---|
| 웹 클라이언트 | Node.js 및 npm |
| 백엔드 서버 | Node.js 및 npm |
| 데이터베이스 | MySQL 8.0 이상 권장 |
| Android 앱 | Android Studio, JDK 17, Android SDK API 37 |
| Android 빌드 | 저장소에 포함된 Gradle Wrapper |

백엔드 `server.js`는 Node.js의 `process.loadEnvFile()` 기능을 사용합니다. 이 기능을 지원하는 Node.js 버전이 필요합니다. 개발 시 사용한 버전은 Node.js 24.11.1이며, Node.js 20.12.0 이상을 사용하세요.

프로젝트를 처음 실행할 때는 npm 패키지, Gradle 및 Android SDK 구성요소를 내려받을 수 있도록 인터넷 연결이 필요합니다. 별도의 Gradle 설치는 필요하지 않습니다.

## 3. 데이터베이스 준비

### 3.1 MySQL 설치 및 SQL 가져오기

1. MySQL Server 8.0 이상을 설치하고 실행합니다.
2. MySQL Workbench에서 MySQL 서버에 접속합니다.
3. 상단 메뉴에서 **Server → Data Import**를 선택합니다.
4. **Import from Self-Contained File**을 선택하고 저장소의 `Database/grunity_schema.sql` 파일을 지정합니다.
5. 가져오기를 실행하고 `grunity` 데이터베이스와 테이블이 생성되었는지 확인합니다.

이 SQL 파일은 테이블 구조를 생성하기 위한 파일입니다. 회원, 걸음 수, 포인트, 매장 및 분리배출 정보 등의 실제 행 데이터는 포함하지 않습니다. 따라서 가져오기 후 데이터베이스는 비어 있으며, 기능별 화면에 표시할 데이터가 필요한 경우 별도의 샘플 데이터를 추가해야 합니다.

> **주의: 기존 데이터베이스에 실행하지 마세요.**  
> SQL 파일에는 `DROP TABLE IF EXISTS` 구문이 포함되어 있습니다. 이미 사용 중인 `grunity` 데이터베이스에 실행하면 같은 이름의 테이블과 그 데이터가 삭제될 수 있습니다. 새 데이터베이스 또는 데이터가 없는 테스트 환경에서 실행하세요.

### 3.2 데이터가 없는 경우의 제한

스키마만 가져온 상태에서는 테이블과 관계만 생성됩니다. 예를 들어 지역 정보가 비어 있으면 지역을 참조하는 회원 가입이나 지역별 분리배출 정보 기능이 정상적으로 진행되지 않을 수 있습니다. 매장, 메뉴, 가이드라인 등도 데이터가 없으면 조회 결과가 표시되지 않습니다.

실제 회원정보나 개인 활동 기록을 공개 저장소에 추가하지 마세요. 기능 확인이 필요한 경우 개인정보가 없는 별도의 테스트용 데이터를 사용하세요.

## 4. 웹 및 백엔드 실행

웹 프로젝트는 React 클라이언트와 Express 백엔드로 나뉩니다. 두 프로젝트에서 각각 패키지를 설치하고 실행해야 합니다.

### 4.1 백엔드 환경 설정

백엔드 폴더는 다음 위치입니다.

```text
Web/react-mysql-server/
```

이 폴더의 `.env` 파일을 열고 자신의 MySQL 접속 정보로 수정합니다.

```env
DB_HOST=localhost
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=grunity
```

- `DB_HOST`: MySQL 서버 주소
- `DB_USER`: MySQL 사용자 계정
- `DB_PASSWORD`: 해당 계정의 비밀번호
- `DB_NAME`: 데이터베이스 이름

저장소에 포함된 `.env`는 실행 설정을 위한 예시값만 담고 있습니다. 실행하는 사람은 자신의 MySQL 계정과 비밀번호로 수정해야 합니다. 실제 비밀번호나 개인 인증정보를 공개 저장소에 커밋하지 마세요. 가능하면 애플리케이션에 필요한 권한만 가진 별도 MySQL 계정을 사용하는 것을 권장합니다.

`server.js`는 Node.js 기본 기능인 `process.loadEnvFile()`을 사용해 같은 폴더의 `.env` 파일을 읽습니다. 별도의 `dotenv` 패키지는 필요하지 않습니다.

### 4.2 백엔드 패키지 설치 및 실행

터미널을 열고 백엔드 폴더로 이동한 뒤 다음 명령을 실행합니다.

```bash
cd Web/react-mysql-server
npm ci
node server.js
```

기본 백엔드 포트는 `4000`입니다. 서버를 사용하는 동안 백엔드 터미널 창을 닫지 마세요.

이미지 업로드 파일은 `uploads/` 폴더에 저장되고 `/uploads` 경로로 제공됩니다. 저장소에 포함된 파일은 프로젝트 시연용 샘플 이미지입니다. 사용자가 새 이미지를 업로드하면 해당 폴더에 파일이 추가됩니다.

### 4.3 React 환경 설정

웹 클라이언트 폴더는 다음 위치입니다.

```text
Web/react-mysql-client/
```

이 폴더의 `.env` 파일을 열고 자신의 실행 환경에 맞게 수정합니다.

```env
REACT_APP_API_BASE_URL=http://localhost:4000
REACT_APP_NAVER_MAP_CLIENT_ID=YOUR_NAVER_MAP_CLIENT_ID
```

- `REACT_APP_API_BASE_URL`: 백엔드 API 서버의 기본 주소
- `REACT_APP_NAVER_MAP_CLIENT_ID`: 네이버 지도 JavaScript API의 Client ID

웹 클라이언트와 백엔드가 같은 PC에서 실행된다면 `http://localhost:4000`을 사용할 수 있습니다. 백엔드가 다른 PC나 외부 서버에서 실행된다면 해당 서버의 접근 가능한 주소로 변경해야 합니다.

네이버 지도 Client ID는 브라우저에서 사용되는 공개 식별자이므로 브라우저에서 확인될 수 있습니다. 네이버 클라우드 플랫폼에서 사용할 웹 서비스 URL을 등록하고 접근 범위를 제한한 뒤 발급받은 Client ID를 입력하세요. Client Secret 등 서버용 비밀키는 React 코드나 웹 `.env`에 입력하지 마세요.

`.env` 값을 변경한 경우 실행 중인 React 개발 서버를 종료한 뒤 다시 시작해야 합니다. `REACT_APP_` 환경변수는 프런트엔드 빌드 결과에 포함되므로 비밀번호나 비밀키를 저장하는 용도로 사용하면 안 됩니다.

### 4.4 React 패키지 설치 및 실행

새 터미널을 열고 웹 클라이언트 폴더에서 실행합니다.

```bash
cd Web/react-mysql-client
npm ci
npm start
```

Create React App 기본 설정을 사용하는 경우 웹 브라우저에서 `http://localhost:3000`으로 접속해 화면을 확인할 수 있습니다.

### 4.5 웹 실행 순서 요약

1. MySQL Server를 실행하고 `Database/grunity_schema.sql`을 새 데이터베이스 환경에 가져옵니다.
2. 필요하다면 화면과 기능 확인을 위한 개인정보 없는 샘플 데이터를 준비합니다.
3. `Web/react-mysql-server/.env`에 자신의 MySQL 접속 정보를 입력합니다.
4. 백엔드 폴더에서 `npm ci`를 실행하고 `node server.js`로 서버를 시작합니다.
5. `Web/react-mysql-client/.env`에 API 주소와 네이버 지도 Client ID를 입력합니다.
6. 클라이언트 폴더에서 `npm ci`를 실행하고 `npm start`로 웹을 시작합니다.
7. 브라우저에서 `http://localhost:3000`에 접속합니다.

## 5. Android 앱 실행

### 5.1 Android Studio에서 프로젝트 열기

1. GitHub 저장소에서 **Code → Download ZIP**을 선택해 전체 프로젝트를 다운로드합니다.
2. ZIP 파일의 압축을 해제합니다.
3. Android Studio를 실행하고 **Open**을 선택합니다.
4. 압축을 해제한 프로젝트의 `Android` 폴더를 선택합니다. `app` 폴더가 아니라 `settings.gradle.kts`와 `gradlew`가 있는 Android 프로젝트 최상위 폴더를 선택해야 합니다.
5. Gradle Sync가 완료될 때까지 기다립니다. SDK 설치 또는 라이선스 동의 창이 표시되면 안내에 따라 진행합니다.

### 5.2 앱 개발 환경 및 사양

| 항목 | 설정 |
|---|---|
| 개발 언어 | Kotlin |
| Android namespace | `com.example.grunitystep` |
| Application ID | `com.example.grunity` |
| 최소 지원 Android 버전 | Android 8.0 (API 26) 이상 |
| Compile SDK | API 37 |
| Target SDK | API 37 |
| 빌드 시스템 | Gradle Wrapper / Kotlin DSL |

JDK 17과 Android SDK API 37을 준비하세요. Gradle은 프로젝트에 포함된 Wrapper를 사용하므로 별도로 설치할 필요가 없습니다. 필요한 SDK가 설치되어 있지 않으면 Android Studio의 안내에 따라 설치합니다.

### 5.3 Android 앱의 웹 및 API 주소 설정

Android 앱은 다음 Gradle 속성을 사용합니다.

- `GRUNITY_WEB_URL`: 앱의 WebView에서 열 React 웹 서비스 주소
- `GRUNITY_API_URL`: Android 앱이 통신할 백엔드 API 주소

Windows 기준으로 파일 탐색기 주소창에 아래 경로를 입력합니다.

```text
%USERPROFILE%\.gradle
```

해당 폴더의 `gradle.properties` 파일을 열거나 새로 만들고, 실행 환경에 맞는 주소를 입력합니다.

**Android Emulator에서 PC의 웹·백엔드 서버에 접속하는 경우**

```properties
GRUNITY_WEB_URL=http://10.0.2.2:3000/
GRUNITY_API_URL=http://10.0.2.2:4000/
```

**실제 Android 휴대폰에서 같은 Wi-Fi에 연결된 개발 PC의 서버에 접속하는 경우**

```properties
GRUNITY_WEB_URL=http://개발PC의_내부IP:3000/
GRUNITY_API_URL=http://개발PC의_내부IP:4000/
```

실제 휴대폰에서 테스트하려면 PC와 휴대폰이 같은 네트워크에 연결되어 있어야 하며, PC 방화벽에서 필요한 포트의 접근을 허용해야 합니다.

**외부에 배포된 서버에 접속하는 경우**에는 실제 웹 및 API 서버의 HTTPS 주소를 입력합니다. 주소 끝에 `/`를 포함하세요.

이 `gradle.properties`는 개인 PC의 Gradle 사용자 폴더에 저장하는 설정으로, 저장소의 `Android/gradle.properties`와 다른 파일입니다. 저장소에 포함된 기본 예시 주소(`https://example.invalid/`)를 실제 주소로 바꾸지 않으면 앱의 웹 화면과 API 기능은 동작하지 않습니다.

### 5.4 앱 실행

1. MySQL, 백엔드 서버 및 React 웹 서비스가 실행 중인지 확인합니다.
2. 5.3절의 웹 및 API 주소를 설정합니다.
3. Android Studio에서 **Sync Project with Gradle Files**를 실행합니다.
4. Android Emulator 또는 실제 Android 기기를 연결합니다.
5. 실행 대상을 선택하고 **Run**을 클릭합니다.
6. 앱에서 요청하는 활동 인식 및 알림 권한 등을 허용합니다.

걸음 수 측정은 활동 인식 센서가 있는 실제 Android 기기에서 확인하는 것을 권장합니다. Health Connect 연동 기능은 기기 및 Android 버전에 맞는 Health Connect 환경과 사용자 권한이 필요합니다.

### 5.5 APK 생성

1. Android Studio 메뉴에서 **Build → Build Bundle(s) / APK(s) → Build APK(s)**를 선택합니다.
2. 빌드가 완료되면 안내 메시지의 **locate**를 눌러 APK 파일 위치를 확인합니다.
3. 일반적인 Debug APK 경로는 다음과 같습니다.

```text
Android/app/build/outputs/apk/debug/app-debug.apk
```

생성된 APK를 Android 기기로 옮겨 설치할 수 있습니다. 기기 설정에 따라 외부 출처 앱 설치를 허용해야 할 수 있습니다. APK를 설치해도 웹 및 백엔드 서버가 함께 제공되는 것은 아니므로, 앱이 사용하는 웹/API 주소의 서버는 계속 실행 중이어야 합니다. Debug APK는 개발·테스트 용도이며 정식 배포에는 별도의 Release 서명 및 보안 검토가 필요합니다.

## 6. 시연 영상

- [웹 브라우저 버전 시연 영상](Demo/Grunity_Demo_WEB.mp4)
- [Android 앱 버전 시연 영상](Demo/Grunity_Demo_APP.mp4)

## 7. 문제 해결

| 문제 | 확인할 내용 |
|---|---|
| `npm ci` 실패 | Node.js 및 npm 설치 여부, `package-lock.json` 존재 여부, 인터넷 연결 확인 |
| 백엔드가 DB에 연결되지 않음 | MySQL 실행 여부, 서버 `.env`의 DB 접속 정보, DB 및 테이블 존재 여부 확인 |
| 웹 화면에서 API 요청 실패 | 백엔드 실행 여부, `REACT_APP_API_BASE_URL`, 4000번 포트 접근 가능 여부 확인 |
| 네이버 지도가 표시되지 않음 | Client ID 입력 여부, 네이버 클라우드 플랫폼의 Web 서비스 URL 등록·제한 확인 |
| Android Gradle Sync 실패 | Android Studio의 Gradle JDK, SDK API 37 설치, 인터넷 연결 확인 |
| Android 앱에서 웹 화면이 열리지 않음 | `GRUNITY_WEB_URL`이 실제 접속 가능한 주소인지 확인 |
| Android 앱에서 API 통신 실패 | `GRUNITY_API_URL`, 서버 실행 여부, 네트워크 및 방화벽 확인 |
| Emulator에서 PC의 localhost 접속 실패 | Emulator에서는 `localhost` 대신 `10.0.2.2` 사용 |
| 걸음 수가 측정되지 않음 | 실제 기기의 센서 지원, 활동 인식 권한, Health Connect 설정 확인 |

## 8. 공개 저장소 및 보안 유의사항

- 저장소에 포함된 Web 및 Server의 `.env` 파일은 다운로드한 사용자가 수정할 수 있도록 예시값만 포함해야 합니다. 실제 DB 비밀번호나 개인 인증정보를 입력한 파일을 공개 저장소에 올리지 마세요.
- React의 `REACT_APP_` 환경변수는 브라우저에 전달되므로 DB 비밀번호, Client Secret, JWT 비밀키 등을 넣으면 안 됩니다.
- 네이버 지도 Client ID는 브라우저에서 노출되는 값이므로 허용 웹 서비스 URL을 제한해야 합니다.
- 실제 회원정보, 개인 활동 기록, DB 백업 등 개인정보가 포함된 파일은 공개 저장소에 올리지 마세요.
- `Web/react-mysql-server/uploads/`에는 프로젝트에 포함된 시연용 이미지와 실행 중 업로드되는 파일이 저장됩니다. 공개 가능한 이미지인지 확인하고 개인 또는 민감한 자료는 포함하지 마세요.
- `.gitignore`는 이미 Git이 추적 중인 파일을 자동으로 저장소에서 제거하지 않습니다. 업로드 전에 Git 변경 목록에서 `node_modules`, 실제 비밀번호가 포함된 파일 및 개인 설정 파일이 제외되었는지 확인하세요.

## 9. 실행 범위 및 제한

이 저장소는 소스 코드, DB 테이블 구조 및 시연 자료를 제공합니다. 별도의 운영 서버나 공용 데이터베이스는 제공하지 않습니다. 따라서 다운로드한 사용자는 자신의 PC 또는 서버에 MySQL, 백엔드, 웹 서비스를 구성해야 전체 기능을 실행할 수 있습니다.

`Database/grunity_schema.sql`은 테이블 구조를 생성하는 SQL이며 실제 회원, 매장, 가이드라인, 일정, 걸음 수 등의 데이터는 포함하지 않습니다. 따라서 SQL을 가져온 직후에는 빈 데이터베이스가 생성됩니다. 각 기능에서 조회할 데이터가 필요한 경우 개인정보가 없는 샘플 데이터를 별도로 준비해야 합니다.

## 10. 프로젝트 정보

- 프로젝트명: Grunity (그루니티)
- 개발팀: MinRiCode
- 웹 클라이언트: React
- 백엔드: Node.js / Express
- 데이터베이스: MySQL
- Android 앱: Kotlin
