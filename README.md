# 競賽組隊平台

> 找比賽、找隊友、組隊、完賽後互評，一站完成的大專競賽組隊平台。資料庫管理（DBMS）課程期末專案。

**[線上展示](https://karen623.github.io/DBMS-Final-Project/)**：點頁面底部的「用示範帳號進入」即可體驗（或以帳號 `demo`、密碼 `demo1234` 登入）。

![競賽首頁與個人化推薦](docs/screenshots/home.png)

> [!NOTE]
> 線上展示版是純前端版本：畫面與正式版使用同一份程式碼，後端 API 由瀏覽器內的模擬資料取代。所有比賽、人物與隊伍皆為虛構，操作結果只存在你自己的瀏覽器。完整系統（Express + MySQL）請依下方步驟在本機執行。

## 目錄

- [為什麼做這個專案](#為什麼做這個專案)
- [主要功能](#主要功能)
- [技術架構](#技術架構)
- [資料庫設計](#資料庫設計)
- [專案結構](#專案結構)
- [本機執行](#本機執行)
- [API 一覽](#api-一覽)
- [GitHub Pages 展示版](#github-pages-展示版)
- [已知限制與後續改進](#已知限制與後續改進)
- [貢獻者](#貢獻者)

## 為什麼做這個專案

學生想參加競賽時，比賽資訊、招募貼文和隊友背景往往散落在不同地方，也很難事先知道對方是否好合作。這個平台把流程整合在一起：

1. 依興趣找到適合的比賽
2. 瀏覽該比賽正在招募的隊伍，或自己發起招募
3. 附上履歷申請，由隊長審核
4. 完賽後互相評價，成為下次組隊的參考

## 主要功能

| 功能 | 說明 |
| --- | --- |
| 競賽探索 | 關鍵字搜尋、依分類篩選、查看日期／費用／獎金 |
| 個人化推薦 | 依使用者設定的偏好標籤計分，主要標籤權重最高，列出前三名 |
| 發起招募 | 選擇比賽、設定人數上限與需求，並附上隊長履歷 |
| 申請與審核 | 選一份履歷送出申請；隊長可檢視履歷後通過或拒絕 |
| 隊伍管理 | 編輯隊伍、查看名單、剔除成員、退出隊伍、標記完賽或解散 |
| 多份履歷 | 同一帳號可為不同比賽建立多份履歷與專長標籤 |
| 收藏 | 收藏比賽與隊伍 |
| 人才與隊伍搜尋 | 搜尋使用者或隊伍，並查看對方的履歷與評價 |
| 隊友評價 | 只有同隊且已完賽的成員能互評，每場比賽限評一次，並過濾不當用語 |

| 申請審核 | 隊友評價 |
| --- | --- |
| ![隊長審核申請](docs/screenshots/manage.png) | ![隊友評價](docs/screenshots/review.png) |
| **比賽與隊伍列表** | **履歷管理** |
| ![比賽詳情](docs/screenshots/contest.png) | ![多份履歷](docs/screenshots/profile.png) |

## 技術架構

| 層級 | 技術 |
| --- | --- |
| 前端 | HTML、CSS、原生 JavaScript（ES Modules），未使用前端框架 |
| 後端 | Node.js、Express 5 |
| 資料庫 | MySQL（`mysql2` 連線池、SSL 連線） |
| 身分驗證 | Passport + JWT（效期 1 天）、`bcrypt` 密碼雜湊 |
| 內容過濾 | `mint-filter` 搭配自訂中英文詞庫 |

```mermaid
flowchart LR
  B["瀏覽器<br/>HTML / CSS / JS"] -->|"fetch /api/*<br/>Authorization: JWT token"| R["Express routes"]
  R --> P["Passport<br/>JWT 驗證"]
  P --> C["Controllers"]
  R -->|公開 API| C
  C --> W["不當用語過濾"]
  C -->|參數化查詢| D[("MySQL")]
```

實作重點：

- **交易（Transaction）**：建立隊伍會同時寫入 `Team` 與 `Membership`；儲存履歷會同步更新標籤關聯。任何一步失敗就全部復原。
- **避免超收**：申請入隊時以 `SELECT ... FOR UPDATE` 鎖定隊伍資料，再檢查人數與狀態。
- **多對多關聯**：比賽與分類、履歷與專長標籤皆以中介表處理，並用 `GROUP_CONCAT` 一次取回。
- **SQL Injection 防護**：使用者輸入一律以 `?` 參數帶入查詢。

## 資料庫設計

以下依程式碼中的 SQL 查詢整理，僅列出主要欄位：

```mermaid
erDiagram
  user ||--o{ Resumes : "建立"
  user ||--o{ Membership : "參與"
  Team ||--o{ Membership : "包含"
  Resumes ||--o{ Membership : "申請時附上"
  Competition ||--o{ Team : "招募"
  Competition ||--o{ ComCat : "分類"
  Com_type ||--o{ ComCat : "分類"
  user ||--o{ UserPreference : "偏好"
  Com_type ||--o{ UserPreference : "偏好"
  Resumes ||--o{ Resume_tags : "標註"
  Person_tags ||--o{ Resume_tags : "標註"
  user ||--o{ Review : "撰寫與收到"
  Competition ||--o{ Review : "所屬比賽"
  user ||--o{ user_favorites_team : "收藏"
  Team ||--o{ user_favorites_team : "被收藏"
  user ||--o{ user_favorites_com : "收藏"
  Competition ||--o{ user_favorites_com : "被收藏"

  user {
    int user_id PK
    string account
    string userName
    string userPsw "bcrypt 雜湊"
    string userEmail
  }
  Competition {
    int com_id PK
    string com_name
    date com_date
    date com_enroll_ddl
    string com_intro
    string com_link
    string com_location
    string com_reward
    string com_fee
  }
  Team {
    int team_id PK
    int com_id FK
    string team_name
    string demand
    int num_limit
    int current_member_count
    string teamStatus "active / completed / disbanded"
  }
  Membership {
    int user_id FK
    int team_id FK
    int resume_id FK
    string role "建立人 / 組員"
    string mem_status "申請中 / 通過"
  }
  Resumes {
    int resume_id PK
    int user_id FK
    string resume_name
    string user_pv_name
    string user_school
    string department_grade
    string user_intro
  }
  Review {
    int rev_id PK
    int com_id FK
    int userWrite_id FK
    int userRec_id FK
    int star "1-5"
    string rev_content
  }
  Com_type {
    int comType_id PK
    string comType_key
    string comType
  }
  Person_tags {
    int tag_id PK
    string tag_name
  }
```

## 專案結構

```text
.
├── server/
│   ├── index.js              # Express 進入點、靜態檔案與路由掛載
│   ├── config/passport.js    # JWT 驗證策略
│   ├── middleware/           # 登入檢查
│   ├── models/db.js          # MySQL 連線池
│   ├── routes/               # API 路由
│   ├── controllers/          # 商業邏輯與 SQL
│   ├── util/                 # 不當用語過濾與詞庫
│   └── views/StartPage/      # 前端頁面、樣式與腳本
│       └── modules/          # 隊伍管理中心的各個分頁
├── demo/mock-api.js          # 展示版用的模擬 API 與虛構資料
├── scripts/build-pages.mjs   # 產生展示版
├── docs/                     # 展示版輸出（自動產生，請勿手動修改）
├── openapi.yaml              # 初期 API 規劃，與目前實作不完全相同
└── test.http                 # API 手動測試
```

## 本機執行

### 1. 環境需求

- Node.js 20 以上
- pnpm
- 可用 SSL 連線的 MySQL，以及該資料庫的 CA 憑證

### 2. 下載與安裝

```bash
git clone https://github.com/karen623/DBMS-Final-Project.git
cd DBMS-Final-Project
pnpm install
```

### 3. 設定環境變數

在專案根目錄建立 `.env`：

```ini
DB_HOST=your-database-host
DB_PORT=3306
DB_USER=your-user
DB_PASSWORD=your-password
DB_NAME=your-database
# CA 憑證路徑，相對於專案根目錄
DB_CA_PATH=ca.pem
# 用來簽署 JWT，請使用足夠長的隨機字串
PASSPORT_SECRET=replace-with-a-long-random-string
```

`.env` 與 `*.pem` 已列入 `.gitignore`，請勿提交到版本控制。

### 4. 準備資料庫

目前 repo 未附建表 SQL，請先依[資料庫設計](#資料庫設計)建立資料表，或向專案成員取得資料庫連線資訊。接著測試連線：

```bash
node server/dbTest.js
```

### 5. 啟動

請在專案根目錄執行（不當用語詞庫以執行目錄定位）：

```bash
pnpm start
```

開啟 <http://localhost:3000>。

## API 一覽

需要登入的 API 必須帶上標頭 `Authorization: JWT <token>`。登入 API 回傳的 `token` 已包含 `JWT ` 前綴，可直接使用。

<details>
<summary><b>帳號 <code>/api/auth</code></b></summary>

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | :---: |
| POST | `/register` | 註冊 | |
| POST | `/login` | 登入並取得 token | |
| GET | `/preference-tags` | 偏好標籤（舊版） | |
| GET | `/users/search?q=` | 搜尋使用者 | ✓ |
| GET / PUT | `/users/:userId/preferences` | 讀取／更新偏好（舊版） | ✓ |
| GET | `/account` | 取得帳號 | ✓ |
| GET | `/userName` | 取得使用者名稱 | ✓ |
| PUT | `/password` | 更新密碼 | ✓ |

</details>

<details>
<summary><b>競賽 <code>/api/contests</code></b></summary>

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | :---: |
| GET | `/competitions` | 所有比賽與分類標籤 | |
| POST | `/toggle-favorite` | 收藏／取消收藏比賽 | |
| GET | `/getFavorites` | 我收藏的比賽 | ✓ |

</details>

<details>
<summary><b>隊伍 <code>/api/teams</code></b></summary>

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | :---: |
| GET | `/all` | 所有比賽與招募中的隊伍 | |
| GET | `/teamDetail?teamId=` | 隊伍與比賽資訊 | |
| GET | `/detail?teamId=` | 隊伍與成員名單 | |
| GET | `/contests/search?q=` | 搜尋比賽 | |
| POST | `/create` | 建立隊伍 | |
| POST | `/apply` | 申請加入 | |
| GET | `/apply-status?userId=&teamId=` | 查詢申請狀態 | |
| POST | `/review` | 審核申請（`pass` / `reject`） | |
| GET | `/my-joined?userId=` | 已加入的隊伍 | |
| GET | `/my-owned?userId=` | 建立的隊伍 | |
| GET | `/my-favorites?userId=` | 收藏的隊伍 | |
| POST | `/toggle-favorite` | 收藏／取消收藏隊伍 | |
| POST | `/update` | 編輯隊伍 | |
| POST | `/update-status` | 標記完賽或解散 | |
| POST | `/join` | 申請加入（需登入版本） | ✓ |
| POST | `/remove-member` | 剔除成員或退出隊伍 | ✓ |

</details>

<details>
<summary><b>履歷 <code>/api/pv</code></b></summary>

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | :---: |
| GET | `/getMyResumeList?userId=` | 履歷名稱列表 | |
| GET | `/loadPV` | 我的完整履歷 | ✓ |
| GET | `/getTargetResume?userId=&resumeId=` | 查看他人履歷 | ✓ |
| POST | `/savePV` | 新增或更新履歷 | ✓ |
| DELETE | `/deletePV/:id` | 刪除履歷（已用於隊伍者不可刪） | ✓ |

</details>

<details>
<summary><b>偏好 <code>/api/pref</code> 與評價 <code>/api/review</code></b></summary>

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | :---: |
| GET | `/api/pref/allPrefTags` | 所有分類標籤 | |
| GET | `/api/pref/getpref` | 我的偏好 | ✓ |
| POST | `/api/pref/savepref` | 儲存偏好 | ✓ |
| GET | `/api/review/list/:userId` | 某位使用者收到的評價 | ✓ |
| POST | `/api/review/submit-review` | 送出評價 | ✓ |
| DELETE | `/api/review/delete/:revId` | 刪除自己寫的評價 | ✓ |

</details>

## GitHub Pages 展示版

GitHub Pages 只提供靜態檔案，無法執行 Express 或 MySQL，因此展示版以 `demo/mock-api.js` 攔截 `/api/*` 請求並回傳模擬資料。

修改前端或模擬資料後，重新產生並提交 `docs/`：

```bash
npm run build:pages
```

首次啟用由 repo 擁有者操作：**Settings → Pages → Deploy from a branch**，選擇 `main` 分支與 `/docs` 資料夾。

## 已知限制與後續改進

- 部分隊伍 API 目前以請求中的 `userId` 判斷身分，正式上線前應全面改由 JWT 取得。
- 補上建表 SQL 與種子資料，讓專案能一鍵重建。
- 加入自動化測試；目前以 `test.http` 與手動操作驗證。
- 清理未使用的舊版檔案（`server/search.js`、`server/controllers/readRV.js`）。

## 貢獻者

本專案由課程小組共同開發，此 repo 為 [qianying-wu/DBMS-Final-Project](https://github.com/qianying-wu/DBMS-Final-Project) 的 fork，原始開發紀錄詳見 [Contributors](https://github.com/qianying-wu/DBMS-Final-Project/graphs/contributors)。
