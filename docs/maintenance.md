# 維護與交接說明

## 本機預覽

使用 Node.js 24（與目前部署環境一致），在專案資料夾執行：

```powershell
npm ci
npm run dev
```

用瀏覽器開啟終端機顯示的網址。

## 更新與發布

先確認修改內容與建置結果：

```powershell
git status
git diff
npm run check:courses
npm run check:events
npx tsc --noEmit
npm run build
```

確認只包含要發布的檔案後，將下方 `<檔案路徑>` 換成實際修改的檔案；多個檔案可用空格分隔：

```powershell
git add -- <檔案路徑>
git commit -m "Update AISA website"
git push origin main
```

推送到 `main` 後，GitHub Actions 會自動建置並發布。可在儲存庫的 Actions 查看結果。

科目表更新請參考[課程資料維護](course-data.md)。

## 活動資訊

活動資料放在 `src/data/events.ts`；首頁行事曆與 `/events/` 分頁共用這份資料。
修改後執行 `npm run check:events` 與 `npm run build`。

目前系遊日期依表單標題「115-1」整理為 2026 年。活動資訊為人工整理的靜態資料，
不會自動同步 Google 表單；修改日期、費用或行程時請核對原表單。
不要把報名者姓名、信箱或表單回覆放進公開儲存庫，也不要推測剩餘名額或成團狀態。

## 校務時程與系上動態

校務日期放在 `src/data/academicDates.ts`。按[教務處公告](https://www.cgu.edu.tw/academic/Contents?nodeId=10845)核對學期、起迄日期、時間與來源。日期含首尾兩天，時間採台灣時間，全天提醒省略起迄時間。建置時會一併產生可匯入的 `.ics`。更新後同步檢查 `scripts/verify-events.mjs` 與 `scripts/verify-calendar-export.mjs` 的日期案例。

系上動態放在 `src/data/departmentNews.ts`。從[系網](https://www.cgu.edu.tw/ai)挑選消息，填入原公告日期、簡短標題與單篇連結即可。這兩份資料都由系學會人工更新。
