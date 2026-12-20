# 上架 Google Play 操作指南（TWA / Android AAB）

本遊戲已完成 **PWA + Android Trusted Web Activity (TWA)**、**Google Play Digital Goods Billing**、**隱私權政策**、**帳號與資料刪除頁** 與 **Digital Asset Links** 基礎架構。請依下列步驟打包 `.aab` 並提交至 Google Play Console。

---

## 步驟 1：確認公開部署網址與法規頁面

先確認正式公開 HTTPS 網址可正常開啟以下路徑：

- 遊戲首頁：`https://ais-pre-4sktivaexdlfh5pjkpm4y2-858324016659.asia-east1.run.app/`
- Web Manifest：`.../manifest.webmanifest`
- 隱私權政策（Play Console 必填）：`.../privacy`
- 帳號與資料刪除（Play Console 必填）：`.../delete-account`
- Android 網域驗證檔：`.../.well-known/assetlinks.json`

---

## 步驟 2：打包成 Google Play 專用 `.aab` 安裝包

### 方式 A：PWABuilder（最簡單，免裝 Android Studio）
1. 前往 [https://www.pwabuilder.com](https://www.pwabuilder.com)。
2. 貼上本遊戲的正式公開網址並點 **Start**。
3. 確認 PWA 檢測通過後，點 **Package for stores → Android → Generate Package**。
4. 設定套件名稱（Package ID）：`com.rickie2015.voxelworld`。
5. 勾選 **Enable Google Play Billing**（對應本遊戲已內建的 Play 內購程式碼）。
6. 下載壓縮檔，裡面會包含上傳用的 **`.aab` 檔** 與 **`assetlinks.json`**。

### 方式 B：Bubblewrap CLI（開發者進階）
專案根目錄已附預先填好的 `twa-manifest.json`：
```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://ais-pre-4sktivaexdlfh5pjkpm4y2-858324016659.asia-east1.run.app/manifest.webmanifest
bubblewrap build
```
執行完成後會產出 `app-release-bundle.aab` 與簽章金鑰 `android.keystore`（**請務必妥善備份 keystore**）。

---

## 步驟 3：綁定 Digital Asset Links（隱藏手機網址列）

1. 在 [Google Play Console](https://play.google.com/console) 建立應用程式並上傳 `.aab` 後，前往：
   **「設定」→「應用程式完整性」→「應用程式簽署金鑰憑證」**，複製 **SHA-256 憑證指紋**。
2. 將該指紋填入環境變數（推薦）：
   ```env
   ANDROID_PACKAGE_NAME="com.rickie2015.voxelworld"
   ANDROID_ASSETLINKS_SHA256="AA:BB:CC:..."
   ```
   或直接修改 `public/.well-known/assetlinks.json` 並重新部署。
3. 驗證 `/.well-known/assetlinks.json` 回傳正確的 JSON 與 HTTP 200，Android 手機開啟 App 即會是純全螢幕無網址列模式。

---

## 步驟 4：Google Play Console 內購商品（SKU）設定

本遊戲已內建以下 Google Play Billing SKU（可於 Play Console「營利」→「應用程式內商品 / 訂閱」對應建立）：

| 商品名稱 | 類型 | SKU ID | 價格 (TWD) |
| --- | --- | --- | --- |
| 新手試玩包 (100 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_100` | NT$ 100 |
| 冒險者特惠包 (550 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_500` | NT$ 150 |
| 勇者探險包 (1,700 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_1500` | NT$ 200 |
| 建築大師包 (4,000 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_3500` | NT$ 280 |
| 以太天神包 (7,000 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_6000` | NT$ 340 |
| 終極傳奇包 (12,500 方塊幣) | 單次購買 (inapp) | `com.rickie2015.coins_10000` | NT$ 400 |
| 全季限定節日方塊典藏包 | 單次購買 (inapp) | `com.rickie2015.festival_blocks_pack` | NT$ 60 |
| 節日限定人物造型 + 方塊奢華包 | 單次購買 (inapp) | `com.rickie2015.festival_grand_pack` | NT$ 120 |
| 創世 VIP 尊榮月卡 | 定期訂閱 (subs) | `com.rickie2015.vip_monthly` | NT$ 10 / 月 |

---

## 步驟 5：商店審核重要檢查清單

- **隱私權政策網址**：填入 `https://<你的網域>/privacy`
- **帳號／資料刪除網址**：填入 `https://<你的網域>/delete-account`
- **商店圖示與截圖**：
  - 應用程式圖示：512×512 PNG（可使用 `public/pwa-512x512.png`）
  - 專題圖像（Feature Graphic）：1024×500 PNG／JPG
  - 手機螢幕截圖：至少 2 張實際遊戲畫面截圖（建議 4–8 張）
- **資料安全性表單（Data Safety）**：勾選有使用 Firebase 帳號（Email／名稱／使用者 ID）、應用程式內購買紀錄、以及多人聊天訊息（皆以 HTTPS 傳輸加密且支援使用者申請刪除）。
- **內容分級（IARC）**：包含輕微奇幻戰鬥（方塊怪物與 Boss）與線上文字互動。
- **商標與名稱提醒**：提交 Google Play 審核時，**建議商店名稱與簡介避免使用「Minecraft」、「盜版」等第三方商標或易誤導字詞**（建議使用原創名稱如 `Rickie-2015 方塊沙盒世界`），避免遭到商標侵權退審。
- **測試軌道**：個人開發者新帳號通常須先完成「封閉測試（12 位測試者連續 14 天）」方可申請正式上架。
