# 微縮島嶼世界 · Miniature Island

A Little World of Tranquility — Phase 1

以 Three.js、JavaScript、Vite 製作的微縮地中海島嶼。滑鼠或單指拖曳可旋轉，滾輪或雙指捏合可縮放。喇叭旁的四個圖示依序控制自動旋轉、場景動畫、視角重設及全螢幕。

![桌面實際渲染](docs/desktop.png)

[手機尺寸截圖](docs/mobile.png)

## 本地開發

使用 Node.js 24 與支援 WebGL 2 的瀏覽器。在專案根目錄執行以下指令。

```sh
npm install
npm run dev
```

開啟 Vite 輸出的網址，路徑為 /miniature-island-3d/。正式建置與本地預覽使用以下指令。

```sh
npm run build
npm run preview
```

## GitHub Pages

在 Settings → Pages → Build and deployment 將 Source 設為 GitHub Actions。PR 會檢查建置。合併到 main 後，.github/workflows/pages.yml 使用 npm ci 建置並發佈 dist。也可以在 Actions → Pages 選擇 main 手動執行。

預期網址 https://tomcity2004-tom.github.io/miniature-island-3d/

## 實作與限制

所有模型、紋理及圖示都由程式產生，無外部素材或 API 金鑰。Three.js 與 Vite 採 MIT 授權。接觸陰影以漸層平面近似環境遮蔽，日照陰影固定於初始姿態。水面透射需要額外渲染，軟體 WebGL 或低階手機可能較慢。可再依硬體動態調整水面解析度。全螢幕功能依賴瀏覽器 Fullscreen API。

## 音樂與自然聲

點選喇叭，可獨立開啟舒緩鋼琴或自然環境音，也可同時播放。音量滑桿控制兩者，瀏覽器允許本機儲存時會記住音量。每次載入預設靜音。點選面板外或按 Esc 可收起選單，播放會繼續。

sound.js 以 Web Audio API 在首次啟用各音軌時合成 48 秒循環。鋼琴使用原創旋律與疊加泛音，自然聲包含海浪、風與樹葉、鳥鳴和風鈴。無需外部音檔。音效與場景動畫可分開控制。
