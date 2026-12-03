# 圖片／媒體管理規範（content media）

本文定調站上**策展圖片**（盒裝、說明書、廣告、截圖…）的存放、命名、授權、處理與頁面呈現。

> 區分兩種圖：
> - **來源抓取圖**（既有）：`raw/<來源>/img/`，gitignored，只有 manifest 進版控，**不部署、不顯示**，是「我們本地有這些源圖」的 provenance 紀錄（frontmatter 的 `images{ chiuinan, rwv_cover, fandom }`）。
> - **策展媒體**（本文主題）：人工挑選、標好來源、轉成 WebP、**進版控並隨站部署、會顯示**（frontmatter 的 `media[]`）。策展媒體常由來源抓取圖或自行掃描衍生而來。

## 0. 定調（已拍板）

- **存放**：策展圖進 repo `public/media/`，隨 GitHub Pages 部署。
- **授權**：百科慣例——**標註出處即顯示**；每張圖強制附 `source` 與（可得時）`credit`／`source_url`。僅收「合理使用＋註明出處」可接受的圖；明顯不可用者不上。
- **格式**：**原圖存檔（archival）＋ 交付用 WebP**（全圖＋縮圖）。截圖用無損／近無損；掃描照片用 lossy q≈80。

## 1. 兩層：archive vs delivery

| 層 | 路徑 | 版控 | 部署 | 用途 |
|---|---|---|---|---|
| **delivery（交付）** | `public/media/games/cdg-NNNN/*.webp` | ✅ 進版控 | ✅ | 站上實際顯示 |
| **archive（存檔）** | `raw/media/games/cdg-NNNN/`（原始高解析 PNG/JPG） | gitignore（比照 raw）；附 committed manifest | ❌ | 重出圖、保真 |

archive 非必要，但建議保留原始掃描，日後可重壓不同尺寸／格式。

## 2. 目錄與命名

- **一款一資料夾**：`public/media/games/cdg-NNNN/`。
- **檔名 = `<kind>[-NN].webp`**；縮圖放 `thumb/`（360px）與 `mini/`（160px）子夾、**同名**。
- 多張同類用 `-01`、`-02`（zero-pad，依頁序／邏輯序）。
- 全小寫、kebab-case，不含中文／空白（中文資訊放 frontmatter 的 `caption`）。

### `kind` 控制詞彙（對應你列的類別）

控制詞彙、顯示標籤與類別分組見 `src/lib/media.js`（`KIND_LABELS`、`CATEGORIES`）為單一真實來源；以下表為對照：

| kind | 顯示標籤 | 分組 | 說明 |
|---|---|---|---|
| `key-visual` | 主視覺 | 主視覺 | 繪師為遊戲繪製的代表性原畫／宣傳主圖（會被印上盒裝／海報／廣告的那張素材本身；MobyGames／abandonware 常單獨列出的 key art）。有別於 `box-front`（實體盒裝掃描）、`poster`（實體特典海報）、`ad`（付費廣告版面）。**infobox 封面首選** |
| `box-front` | 包裝封面 | 盒裝 | 通常即封面 |
| `box-back` | 包裝背面 | 盒裝 | |
| `box-spine` | 包裝側面 | 盒裝 | 只有一張側面、或分不出左右時用；3D 檢視兩側都貼它 |
| `box-left` | 包裝左側 | 盒裝 | **正面朝向自己時左手邊那一面**。圖存成盒子直立時肉眼看到的方向（上端朝上） |
| `box-right` | 包裝右側 | 盒裝 | 正面朝向自己時右手邊那一面；方向規則同 `box-left` |
| `box-top` | 包裝頂面 | （不進圖庫） | 只給立體檢視用。盒子直立時的頂面；圖的上緣＝盒子背面那側，正面朝向自己俯視時看到的方向 |
| `box-bottom` | 包裝底面 | （不進圖庫） | 只給立體檢視用。盒子直立時的底面；圖的上緣＝盒子正面那側（翻起來仰看的方向） |
| `package` | 包裝 | 盒裝 | 整套擺拍、外盒以外配件合照 |
| `bonus` | 特典 | 附件／特典 | 盒中夾附的特典／贈品通用 kind：作者卡、書籤、月曆、明信片、貼紙、回函卡等。多張用 `bonus-01`、`bonus-02`…；具體類型寫在 `caption` |
| `poster` | 海報 | 附件／特典 | 特典海報（獨立 kind，方便圖庫單獨呈現） |
| `disc` | 光碟 | 光碟／磁片 | |
| `floppy` | 磁片 | 光碟／磁片 | |
| `manual-cover` | 說明書封面 | 說明書 | |
| `manual` | 說明書內頁 | 說明書 | 多頁用 `manual-01…` |
| `ad` | 廣告 | 廣告 | 雜誌廣告等（廠商**付費**宣傳，與下方編輯報導 `press` 區別）|
| `press` | 報導 | 報導 | 雜誌等媒體對遊戲的**編輯報導**：發售前介紹、發售後評論、攻略、開發團隊訪談等。**刊名＋期號＋子類一併寫在 `caption`**（如「電腦遊戲世界 第124期・產業巡禮」）；`source` 用**數位來源** code（`scan`／`boneash`…，指誰數位化的，非刊物本身），不把雜誌放 `source`（否則 registry 會隨期號暴增）。多張用 `press-01…` |
| `title` | 標題畫面 | 截圖 | |
| `screenshot` | 遊戲畫面 | 截圖 | 多張用 `screenshot-01…` |
| `map` | 地圖 | 地圖 | 大地圖／世界地圖；盒內附圖、遊戲畫面拼貼或 dump 皆歸此類，出處差異寫 `source`／`caption`。多張用 `map-01…` |
| `credits` | 製作名單 | 製作名單 | 工作人員列表；來自說明書或片尾 rolling staff 截圖。為 frontmatter `staff[]` 的來源佐證 |
| `logo` | 標誌 | 標誌 | 公司頁 |
| `product` | 產品 | 產品 | 公司頁 |
| `building` | 辦公室 | 照片 | 公司頁 |
| `portrait` | 人物照 | 照片 | 人物頁 |
| `photo` | 照片 | 照片 | 人物頁 |
| `other` | 圖片 | 其他 | 不便歸前面任一類者 |

**分組內排序**：先看 `order`（顯式），再看 kind 在分組 `kinds[]` 中的位置（box-front → box-back → box-spine → box-left → box-right；title 前於 screenshot），最後按 src 檔名 fallback。

### 範例

```
public/media/games/cdg-1564/
├── box-front.webp
├── box-back.webp
├── box-spine.webp
├── disc.webp
├── manual-cover.webp
├── manual-01.webp
├── manual-02.webp
├── ad-01.webp
├── title.webp
├── screenshot-01.webp
├── screenshot-02.webp
├── thumb/
│   ├── box-front.webp
│   ├── screenshot-01.webp
│   └── …（與上對應、同名）
└── mini/
    └── …（同上，160px）
```

## 3. Frontmatter（schema 擴充）

在 `schema/game.schema.mjs` 的 game schema 新增：

```js
media: z.array(z.object({
  src: z.string(),                 // 檔名，相對於 public/media/games/<id>/，如 "box-front.webp"
  kind: z.enum([
    "box-front","box-back","box-spine","box-left","box-right","box-top","box-bottom","package","disc","floppy",
    "manual-cover","manual","ad","press","title","screenshot","map","credits","other",
  ]),
  caption: z.string().optional(),  // 中文圖說
  source: z.string(),              // 來源代碼（必填）：見 data/media-sources.json；渲染時展開為名稱＋連結
  source_url: z.string().url().optional(),  // 單張特定頁 URL（覆寫 registry 的站台 URL）
  credit: z.string().optional(),   // 提供者／攝者
  box_faces: z.object({ … }).optional(),  // 僅遊戲：一張圖含多個盒面時各面的 [x,y,w,h] 比例，見下方「立體盒裝檢視」
  cover: z.boolean().optional(),   // 標記為封面（infobox/OG 用）；至多一張
  slot: z.enum(["hero"]).optional(),// 粗略槽位：hero=正文頂；其餘留待擴充
  order: z.number().optional(),    // 同類別內排序（小→前），不給則依檔名
  gallery: z.boolean().optional(), // false=不列入底部圖庫（通常因已在正文嵌入）
})).default([]),
```

- **封面決定順序**（`coverOf()` in `src/lib/media.js`）：
  1. `media[]` 中 `cover: true` 的那張（即便 `gallery: false` 也照用）。
  2. 否則從**未被 `gallery: false` 隱藏**的項目中，依 kind 優先序找第一張：
     `key-visual` → `box-front` → `title` → `manual-cover` → `logo` → `portrait`（**遊戲頁另在鏈末納入 `ad`**，其他集合不納）。
  3. 都沒有 → infobox 顯示「封面待補」佔位。
  - 設計：`key-visual`（繪師主視覺原畫）排最前——純插畫無盒裝雜訊（條碼／代理商貼紙／反光），最適合 infobox 縮圖與 og:image；`ad` 只對遊戲頁生效且排在最後——遊戲廣告印的是該作自身美術，缺盒裝／標題圖時可暫代門面；公司／人物／團隊頁的廣告屬時代文獻而非門面，一律不當封面（改用 `media:` 嵌進正文）；`gallery: false` 的 ad（如第三波代理光榮廣告，因已聚合到多遊戲頁、企業頁不再單獨呈現）也不會被偷渡成 og:image。供 infobox 縮圖與 `og:image`。
- **`source` 是代碼**（如 `boneash`），渲染時查 `data/media-sources.json` 展開為「骨灰集散地」＋連結；未登錄則原樣顯示。`source_url` 可覆寫成單張的特定頁網址。
- **必填欄位**：`src`/`kind`/`source`。`validate` 會擋掉缺 `source`、`src` 檔案不存在、或多於一張 `cover` 的情況。
- 既有 `cover`（字串）與 `images{}` 維持為來源 provenance 紀錄，**新顯示邏輯只看 `media[]`**；舊 `cover.png` 之類（指向 raw）不再用於顯示，逐步以 `media[]` 取代。

## 4. 頁面呈現

三種呈現方式，可並用：

1. **infobox 封面**：cover 縮圖取代現有「封面待補」佔位，點擊開 lightbox。
2. **底部「媒體」圖庫（預設、主力）**：正文下方一個 section，縮圖 grid；點縮圖開 **lightbox** 看全圖。**未被特別擺位的圖一律自動落到這裡**，零維護。
   - **分組方案**：**遊戲頁用 4 組粗分類** `GAME_CATEGORIES`——①包裝實體（盒裝/附件/光碟磁片/說明書）②遊戲畫面（標題/截圖）③宣傳與報導（廣告/海報/報導/地圖/製作名單）④其他——避免一款圖橫跨多細類、每類只一兩張造成頁面冗長空洞；**公司／人物頁維持細分類** `CATEGORIES`（標誌/產品/照片各自成組，語意乾淨）。兩者皆只渲染有圖的組。
   - **自適應排版**（`Gallery.astro`）：圖少時（只一組、或總數 ≤ `FLAT_MAX`=4）collapse 成**單一 flat wrap grid、無分組標題**，緊密排列；圖多才出現各分組 `<h3>` 標題以利瀏覽。
   - 每張縮圖以 `<figure class="media-card">` 包：上為點擊用的 `<button class="media-thumb">` + `<img>`，下為 `<figcaption class="media-cap">` 顯示圖說（**縮圖點開前可見**）。
   - 圖說字串由媒體 helper `galleryCaption(m, coll)`（`src/lib/media.js`）產生，**分組感知**：以 caption 為主，只在「多 kind 分組」才把 kind 標籤用全形括號附在後以資區分（如「珍藏版112（包裝封面）」「全地圖畫面拼接（地圖）」）；當某 kind 是其分組唯一成員時（細分類下的 地圖／製作名單／標誌…），因分組標題 `<h3>` 已等於 kind 而不重複附上。sole-kind 集合分別由 `GAME_CATEGORIES`（遊戲）與 `CATEGORIES`（實體頁）自動推導。沒有手寫 caption 時以 kind 標籤代用，不留白。Lightbox 顯示與此一致。
   - infobox 封面下方的 figcaption 與 cover lightbox 採另一個 helper `coverFigcaption`：永遠以 kindLabel 開頭、有 caption 才以「・」附在後（`包裝封面・1995 初版盒裝`）；讓讀者隨時能辨識是哪種圖（封面／標題畫面／說明書封面／廣告…）。
3. **正文嵌入（維基式右浮動圖）**：把編輯上重要的圖放進文章某段旁，見下方「擺位機制」。

### 擺位機制（指定某張圖放某個位置）

由粗到細三層：

| 機制 | 放哪 | 怎麼標 |
|---|---|---|
| **封面** | infobox（＋og:image） | `media[]` 那筆加 `cover: true`；不給則 `coverOf` 自動沿 priority 鏈找（key-visual → box-front → title → manual-cover → logo → portrait，跳過 `gallery: false`）。**`ad` 只在遊戲頁納入鏈末**——遊戲廣告印的就是該作自己的美術，沒有盒裝/標題圖時可當門面；公司／人物／團隊頁的廣告是關於該實體的時代文獻、不是它的門面，一律不當封面，改用 `media:` 語法嵌進正文|
| **粗略槽位／排序** | 正文頂、或調類別內順序 | `slot: "hero"`（置頂大圖）、`order: N`（同類排序） |
| **正文任意位置** | 文章中任一段旁 | 在 `.md` 正文寫 `![圖說](media:screenshot-01.webp#right)`（**檔名要帶副檔名**；對齊寫在 `#` 之後，right／left／center，省略即 right）|

**`media:` 正文嵌入語法**：由 rehype 外掛（比照站上既有 `rehypeBaseLinks`）把 `media:<src>` 解析成該實體的 `public/media/<coll>/<slug>/<src>`、包成 `<figure>`＋圖說，依 `#right|#left|#center` 浮動（預設 right）。`<src>` 是**完整檔名含副檔名**（`ad-01.webp`）——少了副檔名會產生壞連結、圖片不顯示。games／companies／people 三種集合皆適用。被嵌入的圖若設 `gallery: false` 則不再重複出現在底部圖庫（預設仍保留）。

### 其他

- **og:image**：該款有 cover 時，`/games/[id]` 的 OpenGraph 圖改用該封面（無則維持站台預設圖）——社群預覽與 AEO 更佳。
- **預設 OG 圖**：可編輯來源為 `assets/og-default.svg`；修改後以 `rsvg-convert -w 1200 -h 630 -o public/og-default.png assets/og-default.svg` 重新產生 1200×630 PNG。
- **授權呈現**：圖說與 lightbox 顯示「來源：〔展開後的來源名〕」（可點），滿足「標註出處」定調。
- **立體盒裝檢視**：遊戲同時有 `box-front`、`box-back`，且有側面實拍（`box-spine`，或至少一側有）時，infobox 封面下方出現「360° 檢視盒裝」按鈕，開啟可拖曳旋轉、縮放的 3D 盒子（`src/components/BoxViewer.astro`，純 CSS 3D）。各面取圖：先找該面自己的掃描（`box_faces` 區塊優先，其次同名 kind 的整張圖）；左右兩面缺圖時依序借「對側 → `box-spine`」，頂面和底面互相補位，都沒有就填正面上緣取樣的顏色。盒子厚度由側面圖的寬高比推算。檢視左上角會標示「六面皆為實拍」，或列出哪些面是借圖、填色推估的；六面皆為實拍時，按鈕改為金色實心並加上立方體圖示（提示文字「六面實拍」）。目錄頁「圖片」篩選區可挑出「六面實拍」或所有「360° 檢視」的條目（後者含六面實拍），判斷由 `src/lib/boxView.js` 依 media 標記計算。
- **擺拍與下載（已實作，目前只在 dev server 顯示：`BoxViewer.astro` 的 `.box3d-tools` 在 production build 帶 `hidden`）**：3D 檢視上方有工具列。「擺拍」把盒子停在斜前方約 30°，正面加一個側面（優先實拍的那側）；再按一次恢復自動旋轉。背景可選暗色、淺色、攝影棚、木桌、透明；木桌會在盒底放一片程式產生木紋的桌面（`src/lib/woodTexture.js`），只隨視角俯仰、不隨盒子轉。「下載 PNG」以目前角度、縮放與背景輸出兩倍解析度圖檔：瀏覽器無法把 CSS 3D 畫面直接存成圖，所以按下時才載入 three.js（`src/lib/boxSnapshot.js`）依同樣的貼圖重畫一次。盒底有一片跟著盒子轉的柔邊地面陰影（透明背景不加）。
- **一張圖含多個面（`box_faces`，僅遊戲）**：攤平掃描（例如背面連著左右側條）不必裁成多張。在該筆 media 加 `box_faces`，以 `[x, y, w, h]`（佔整張圖的比例，0–1）標出各面位置，可用的鍵為 `front`／`back`／`left`／`right`／`top`／`bottom`。圖庫仍顯示整張原圖，3D 檢視則只取各區塊。**左右依「正面朝向自己」定義**：看著背面時，左邊那條是盒子的 `right`。範例（cdg-4752）：

  ```yaml
  - src: box-back-01.webp
    kind: box-back
    box_faces:
      right: [0, 0, 0.038, 1]
      back: [0.038, 0, 0.919, 1]
      left: [0.957, 0, 0.043, 1]
  ```
- **側面由兩張圖的側標拼成（多層 CD 盒）**：側面若是「一張圖的側標＋中間的盒體＋另一張圖的側標」，`left`／`right` 改寫成 `{ rect, at }`：`at: start` 放在該側面的左端、`at: end` 放在右端（同樣以正對該側面時的左右為準），中間留給盒體，3D 檢視以深色塑膠色示意。盒體寬度可用 `gap`（佔盒高的比例）指定，預設 0.08。範例（cdg-4460，左側＝背面圖右邊側標｜盒體｜正面圖左邊側標）：

  ```yaml
  - src: box-back.webp
    kind: box-back
    box_faces:
      right: { rect: [0, 0, 0.0459, 1], at: end }
      back: [0.0459, 0, 0.9100, 1]
      left: { rect: [0.9559, 0, 0.0441, 1], at: start }
  - src: box-front.webp
    kind: box-front
    box_faces:
      left: { rect: [0, 0, 0.0441, 1], at: end }
      front: [0.0441, 0, 0.9082, 1]
      right: { rect: [0.9532, 0, 0.0468, 1], at: start }
  ```
- **沒有印刷的側面（純色）**：`left`／`right` 也可以寫成色碼字串，例如盒子開口那側是黑的。範例（cdg-3834）：在 `box-spine` 那筆寫 `box_faces: { left: [0, 0, 1, 1], right: '#000' }`，左側用側面圖，右側塗黑，不再兩側共用同一張側面圖。
- **側面同時有整片圖和側條時**：整片矩形（`[x, y, w, h]`）優先於 `{ rect, at }` 側條，例如 CD 盒外套的側面紙條蓋在兩片側條上。範例（cdg-2393）：`box-spine` 寫 `box_faces: { left: [0, 0, 1, 1] }`；實際蓋在哪一側、先前放頂面的寫法，都以 YAML 註解記在該筆 media 旁。
- **掃描是橫躺的（`box_rotate`）**：盒裝圖若要轉 90° 才是盒子的正向，加 `box_rotate: 90`（順時針）或 `-90`（逆時針），只在 3D 檢視裡轉正，媒體區仍顯示原圖。此時 `box_faces` 的 rect 一律以**轉正後**的座標寫。範例：cdg-4154（正面圖順時針、背面圖逆時針，兩張都帶上下兩條側標）。
- **類別專屬強化（可選）**：盒裝 front／back／spine 並排成組；說明書多頁做翻頁 viewer；截圖橫向 carousel。非必要，先以分類 grid 為準。

## 5. 交付流程（你給圖 → 我入庫）

> **`_inbox` 之前還有一層 `_hold`**：人工挑好的圖先進 `raw/media/_hold/<來源資料夾>/`，
> 由 `scripts/triage_media.mjs` 識圖、配序號、改名後才移進 `_inbox`。
> 讀圖的 OCR 與抽出的硬資訊會落成 sidecar，補條目時直接讀、不重讀圖。
> 操作見 **`docs/media-triage.md`**；本節（§5）講的是 `_inbox` 之後。

### 5.1 收件夾（inbox）＋ `process_media.mjs`

把原圖丟進 **`raw/media/_inbox/`**（gitignored），檔名照 §5.2 帶資訊。由 **`scripts/process_media.mjs`** 入庫，兩種模式：

```
node scripts/process_media.mjs            # PLAN：解析+驗證 inbox，印出將寫入的 media[]；零副作用
node scripts/process_media.mjs --write     # APPLY：實際執行
```

`--write` 一趟自足且依序：①**先全部驗證**（id 對應的 `.md` 存在、kind 合法、source 有值）——任一檔有問題就**整批中止、不動任何檔**；②轉 WebP＋縮圖（≤1MP；截圖/標題/標誌無損，其餘 q82）→ `public/media/<coll>/<slug>/`；③把 `media[]` **合併寫進**該條目 `.md`（依 `src` 去重）；④原圖搬到 archive `raw/media/<coll>/<slug>/`＋`manifest.jsonl`；⑤清空 inbox。

- **冪等**：可安全重跑——空 inbox 是 no-op、webp skip-if-exists、`media[]` 依 `src` 去重不重覆；magick 對既有輸出是覆寫不報錯，PLAN 不碰檔案，所以「先 PLAN 再 --write」不會消耗掉自己的輸入。
- **fail-fast**：PLAN 與 --write 都會先列出所有問題檔；--write 有錯就零副作用中止，修好 inbox 再跑即可。
- **可反覆交付**：每次丟新圖、跑 `--write` 即可；已入庫的不會被重複處理。

### 5.2 怎麼標 kind／來源／圖說 —— 用「檔名」帶資訊

檔名格式（欄位以 `__` 雙底線分隔）：

```
<cdg-id>__<kind>[-NN]__<source>[__<圖說>][__~<註記>].<ext>
```

- `<cdg-id>`：`cdg-1564` 或省略前綴的 `1564`。
- `<kind>`：第 2 節控制詞彙；多張同類用 `-01`、`-02`。
- `<source>`：**來源代碼**（見 5.4），如 `boneash`、`haruo`、`self`。
- `<圖說>`：選填，中文可，過長就省略、改用對話告訴我或寫進 5.3 的 sidecar。
- `<~註記>`：選填，**以 `~` 開頭的欄位是給人看的註記，入庫時整欄丟棄、不會進 caption**。
  `triage_media` 移進 `_inbox` 時會自動蓋上該條目的 `title_zh`（讓你用檔名就能核對圖有沒有派錯款），
  你也可以直接在後面加自己的備忘（`__~妖魔道 這張存疑`）。
- `<ext>`：png／jpg／webp 皆可。

範例：
```
cdg-1564__box-front__boneash.png                 → 盒裝正面，來源 骨灰集散地
cdg-1564__manual-01__haruo__角色設定頁.jpg        → 說明書內頁1，來源 哈魯歐，附圖說
1564__screenshot-01__self.png                     → 自行截圖
cdg-1564__title__self__cover.png                  → 標題畫面，且指定為封面（末欄寫 cover）
```

- **指定封面**：預設用 `box-front`；要改用別張，檔名末欄加 `cover`（如上）。
- **替代寫法（懶得打 kind 在檔名）**：用子資料夾分款——`_inbox/cdg-1564/box-front__boneash.png`，id 由資料夾名取得。

### 5.3 圖說／來源的其他提供方式

- **最簡**：放檔名末欄（見上）。
- **批次**：在 inbox 放一個 `captions.txt`（`檔名 = 圖說` 每行一筆），或直接在對話裡列給我。
- **覆寫單張來源 URL**：在對話告知，我寫進 `media[].source_url`。

### 5.4 來源簡碼（registry）

來源用**短碼**，由 `data/media-sources.json` 展開為「全名＋網址」，前端顯示時自動帶連結：

```json
{ "boneash": { "name": "骨灰集散地", "url": "https://…" },
  "haruo":   { "name": "哈魯歐遊戲廳", "url": "https://…" },
  "self":    { "name": "自行掃描／截圖", "url": null } }
```

- 你只要寫 `boneash`／`haruo`，渲染就展開成「骨灰集散地」「哈魯歐遊戲廳」並附對應網址。
- 新來源 → 在 `data/media-sources.json` 加一筆即可（一處改、全站套用）。未登錄的代碼會原樣顯示並提醒補登。

### 5.5 公司／人物／團隊的圖，以及「一圖涵蓋多款」的代理廣告

公司、人物與團隊**沿用同一套 `media[]`**，差別：

| | 路徑 | kind 詞彙 | 封面（infobox） | 交付 |
|---|---|---|---|---|
| 公司 | `public/media/companies/<公司名>/` | `logo`／`building`／`product`／`ad`／`press`／`other` | `logo` | `_inbox/companies/<公司名>/<kind>__<來源>…` |
| 人物 | `public/media/people/<人名>/` | `portrait`／`photo`／`press`／`other` | `portrait` | `_inbox/people/<人名>/<kind>__<來源>…` |
| 團隊 | `public/media/teams/<團隊名>/` | `logo`／`photo`／`ad`／`press`／`other` | `logo` | `_inbox/teams/<團隊名>/<kind>__<來源>…` |

（slug 是中文名，所以用**子資料夾**交付，不放進扁平檔名。）

**一張廣告涵蓋多款代理遊戲**（如一張第三波廣告含多款光榮中文版）：圖只存**一份**在發行商名下，並在該筆 `media[]` 標 `games: [cdg-…]`：

```yaml
# content/companies/第三波.md
media:
- src: ad-koei-01.webp
  kind: ad
  source: boneash
  caption: 第三波代理光榮遊戲中文版廣告
  games: [cdg-0906, cdg-0907, cdg-0908]
```

效果：此圖同時出現在**第三波公司頁**的「廣告」區，並**自動聚合到 cdg-0906/0907/0908 三款遊戲頁**的「廣告」區（不複製檔案、來源標註一致）。`process_media.mjs` 會在 `ad` 類旁提示補 `games`。

## 6. 格式與品質

- **WebP 交付**（理由見下）；**原圖存檔**於 archive 層。
- **尺寸上限**：全圖面積上限約 **1 百萬像素（1 MP）**——超過才等比縮（`magick … -resize "1000000@>"`，不放大）；夠看、夠 zoom，又不讓 repo 膨脹。
- **品質建議**：
  - 截圖（DOS 256 色／像素）→ WebP **無損或近無損**（檔案本就很小）。
  - 盒裝／說明書／廣告（照片、掃描）→ WebP **lossy q≈80**。
  - 縮圖 → 兩種尺寸，皆 q≈75：
    - `thumb/` 寬 **360px** — 給條目頁圖庫（卡片最大 200 CSS px，需應付 Retina）。
    - `mini/` 寬 **160px** — 給首頁精選牆（磚塊在手機上僅約 84 CSS px；供 360px 檔等於白費一半流量）。兩者以 `srcset` 一併提供，由視窗自行挑選。
    - 補產既有圖的 `mini/`：`node scripts/backfill_mini.mjs`（冪等，`--dry-run` 可先看）。
- **工具**：`magick`（已安裝）；入庫自動化見 `scripts/process_media.mjs`（見 §5.1）。

### 掃描建議（archive 原檔）

| 物件 | 建議 dpi | 說明 |
|---|---|---|
| 盒裝各面（正、背、側、頂、底） | **300** | 大盒正面約 2000×2800px，交付與 3D 檢視綽綽有餘，盒上小字也可考據 |
| 說明書、攻略本、型錄 | **300**，一頁一張 | 不掃跨頁；單頁約 1800×2500px，小字、座標表可辨識，也夠做 OCR |
| 磁片標籤、光碟盤面、序號貼紙、版權頁小字 | **600** | 物件小、細節密，才值得提高 |

- **原檔不縮圖**：掃完照原樣存 archive（JPEG 高品質，或 PNG／TIFF），縮圖一律交給 `process_media`。事後統一縮到固定寬度（如 1280px）損失最大，而且檔案內的 dpi 標記不會跟著改，之後無從得知真實解析度。
- **判讀外來掃描的 dpi**：先看檔案標記（`magick identify -format '%x %U'`），再用「像素 ÷ 實物尺寸」交叉檢查。若一批檔案的長邊或寬度全部是同一個整數（1280、1600…），就是事後縮過圖，標記的 dpi 不可信。
- 600 dpi 掃整個盒子，檔案會變成 4 倍大，多出來的主要是印刷網點，反而容易出現摩爾紋，不建議。

> **WebP vs tinified JPG**：同畫質 WebP 通常小 25–35%，且支援透明與無損（截圖划算）；tinified JPG 僅勝在古董相容性，對本站無意義。原始掃描以原格式存 archive，交付一律轉 WebP。

## 7. 版控與檔案大小

- WebP 體積小（盒掃 q80 約 50–150KB、縮圖約 10–20KB），**直接 commit 即可**。
- `.gitignore`：`raw/media/` 比照 raw gitignore；`public/media/` 進版控。
- **若日後圖庫膨脹**才考慮 Git LFS——但注意：GitHub Pages 需在 Actions 的 `actions/checkout` 設 `lfs: true` 才會把 LFS 內容部署出去（否則只拿到指標檔）。非必要先不導入。

## 8. 實作待辦（follow-up，本文僅規範、尚未實作）

- [ ] `schema/game.schema.mjs`：加 `media[]`（含 `slot`/`order`/`gallery`/`cover`）。
- [ ] `data/media-sources.json`：來源簡碼 registry（已建初版，URL 待補）。
- [ ] `scripts/validate_content.mjs`：檢查 `media[].src` 檔案存在、`source` 必填且在 registry 內、至多一張 `cover`。
- [ ] rehype 外掛：解析正文 `media:<src>{align=…}` 嵌入語法（從內容檔路徑取 id）。
- [ ] 元件：`Gallery.astro`（分類 grid）＋ lightbox（輕量 JS）＋ infobox 封面；`/games/[id]` 的 `og:image` 改用 cover；圖說展開來源簡碼。
- [x] 腳本：`scripts/process_media.mjs`（PLAN／`--write` 兩模式；fail-fast 先驗證、冪等；轉 WebP＋縮圖入 `public/`、**自動合併寫入 `media[]`**、原圖搬 archive＋manifest、清空 inbox。見 §5.1）。
- [ ] `CLAUDE.md` 關鍵慣例加一行指向本文。
- [x] 公司／人物 `media[]`（logo/portrait→infobox、圖庫、lightbox）；多款代理廣告以 `games:[…]` 聚合到各遊戲頁（見 §5.5）。
