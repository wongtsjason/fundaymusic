# 親子音樂製作課程

香港布廠商會朱石麟中學開放日音樂工作坊小工具。同學一步步選好歌種、樂器、速度、編曲、氛圍、語言和人聲，由一兩句起點寫成一首感謝屋企人的完整歌詞，然後把 **Style** 和 **Lyrics** 複製到 [Suno](https://suno.com) 的 Custom 模式，生成一首可以帶走的歌。

頁面是靜態的：沒有登入、沒有伺服器、沒有分析、沒有 API 金鑰。歌詞只留在該分頁的瀏覽器裡，用來組成可以複製的文字；關掉分頁就會清掉。

## 在本機打開

用瀏覽器直接打開 `index.html`，或在這個資料夾啟動一個小伺服器：

```bash
python3 -m http.server 8741
```

然後打開 <http://127.0.0.1:8741>。

歌種旁的 YouTube 會在新分頁打開官方影片，需要網絡。這些例子只供聆聽，不會寫進 Style。歌詞一步可以複製一段提示到 [Gemini](https://gemini.google.com)，請它寫成有主歌和副歌的完整歌詞，再貼回來改一次。網站不會呼叫 Gemini，也沒有 API 金鑰。

## 發佈到 GitHub Pages

網站檔案在倉庫根目錄，適合用 Pages 從根目錄發佈，也適合印成工作紙上的 QR code。

1. 把這個資料夾推上 GitHub。倉庫請設為 **Public**（免費帳戶的 GitHub Pages 需要公開倉庫）。
2. 打開倉庫的 **Settings → Pages**。
3. **Build and deployment** 選 **Deploy from a branch**。
4. Branch 選 `main`，Folder 選 **`/ (root)`**，然後 Save。
5. 等一兩分鐘，網址會是 `https://<帳號>.github.io/<倉庫名>/`。
6. 用這個網址做 QR code，印在工作紙上。同學用電話掃描即可。

已附上空白的 `.nojekyll`，避免 GitHub Pages 的 Jekyll 忽略某些檔案。頁面用相對路徑，所以放在個人網站或專案網站的子路徑都可以。

如果學校想改為從 `/docs` 發佈：把 `index.html`、`css/`、`js/`、`favicon.svg` 和 `.nojekyll` 放進 `docs/`，Pages 的 folder 改選 `/docs`。

課堂流程見 [LESSON.md](LESSON.md)。

## 聆聽例子

每個歌種旁有一個 YouTube 連結，打開官方影片，方便家長和同學聽出風格。網站沒有下載或存放那些歌曲。Style 只寫英文製作說明，不會寫入歌名或歌手。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 工作坊頁面 |
| `css/styles.css` | 樣式 |
| `js/app.js` | 步驟、Style、複製 |
| `LESSON.md` | 約 40 分鐘課堂流程 |
| `favicon.svg` | 小圖示 |

## English

Static, phone-first wizard for the HKWMA Chu Shek Lun Secondary School open-day course **親子音樂製作課程**. Students pick a genre (a YouTube example opens in a new tab), instruments, tempo, arrangement, mood, language, and vocal type, start from a short family detail, optionally expand it with a copied Gemini prompt into a full song, then copy an English Suno style brief and their lyrics.

No build step. Open `index.html`, or serve the folder and enable GitHub Pages from the repository root (`main` / `/ (root)`). The YouTube links are listening references only. Commercial recordings are not stored in this repo, and song or artist names are not written into the Style text.
