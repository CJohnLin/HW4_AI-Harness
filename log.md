# Homework 4：AI 輔助設計與開發過程記錄 (log.md)

本文件記錄了本專案（緊急災害現場搜救與通訊中繼動態編排器）從概念設計到系統實作的 AI 協同設計歷程、架構演進決策以及除錯修正過程。

---

## 一、 AI 互動與協同設計歷程 (AI Interaction History)

在開發初始階段，開發者與 AI 進行了多輪的架構對齊與需求拆解：

### 階段 1：情境定義與工具提煉
- **Prompt 設計要點**：
  > *「我們需要設計一個針對火災/地震現場的無人機搜救編排器。請推薦三個最核心的無人機工具，並且必須展現 LLM 如何處理『因通訊中斷導致感測器無法發揮作用，需要先解決基礎通訊問題，再進行網格掃描與路徑決策』的依賴關係。」*
- **設計決策**：
  AI 建議將工具鍊設計為具有拓樸依賴關係的 API：
  1. `deploy_mesh_relay`：解決物理層/網絡層通訊故障。
  2. `scan_thermal_human_signature`：依賴通訊鏈路傳輸遙測熱影像。
  3. `calculate_fire_vector`：依賴氣象數據與歷史圖像，做環境威脅評估。

---

## 二、 系統設計迭代過程 (System Design Iteration)

### 迭代 1：靜態順序 vs 動態自適應
- **初始設計**：原先規劃將流程設計為一條簡單的線性 pipeline（先 Deploy $\rightarrow$ 再 Scan $\rightarrow$ 再 Calculate $\rightarrow$ 最後 Push）。
- **架構調整**：AI 指出，災害現場充滿不確定性。如果 UAV-1 的 mesh relay 被風吹偏或帶寬降級，系統控制器（LLM）必須能動態決定是否「重新調整 Mesh 座標」而非繼續盲目搜救。
- **改進方案**：在 `agent.js` 中引入 LLM 狀態循環（Observe-Plan-Act-Verify 循環），使 AI Harness 具備閉環控制（Closed-loop control）能力。

### 迭代 2：前端地圖模擬器
- **初始設計**：僅在終端機輸出 console.log 資訊。
- **改進方案**：為了符合作業中「資訊圖表 (Infographic)」與「Aesthetics（豐富美學）」的高標準要求，AI 建議建立一個包含 Canvas 地圖、UAV 動畫、火擴散向量與 ATAK 路線的 dashboard 模擬介面，將 AI Harness 的工具調用以視覺化方式呈現。

---

## 三、 關鍵決策與架構抉擇 (Architectural Decisions)

| 決策項目 | 方案 A (選用方案) | 方案 B (放棄方案) | 抉擇理由 |
| :--- | :--- | :--- | :--- |
| **前端開發框架** | **Vanilla HTML5 + Modern CSS + ESM Javascript** | React / Next.js / Vue | 災害應變與作業展示要求 100% 可攜性與極速載入。使用原生 Web API 能免去 `npm install` 與建置工具的複雜程序，且能使用高級 CSS 完成同等質感的 Dark-mode UI。 |
| **通訊恢復設計** | **動態高空幾何中心計算** | 定點 HQ 直接廣播 | 地形混亂時定點訊號極易被遮蔽。透過 UAV-1 移動至 HQ 與搜救小隊的幾何中點（Center of Gravity）能最大化通訊頻寬。 |
| **路徑規劃演算法** | **A* 避火路由 (火勢向量防護圈)** | 直線最短路徑 | 直線路徑會帶領隊伍穿過火源擴散區，A* 演算法將火勢向量與半徑計算為「無形障礙物」，能算出真正安全的救援通道。 |

---

## 四、 問題分析與修正過程 (Error Analysis & Fixes)

在開發與測試階段，我們遇到了以下問題，並藉由 AI 輔助進行了修正：

### 問題 1：無人機熱成像掃描在斷網時的錯誤處理
- **現象**：當模擬啟動，若在 `deploy_mesh_relay` 尚未執行前調用 `scan_thermal_human_signature`，系統會直接 crash。
- **原因**：沒有對物理層鏈路狀態進行 mock 阻斷，導致 LLM 在推理時如果出現順序錯誤（幻覺），系統無法優雅拒絕。
- **修正**：在 `tools.js` 的 `scan_thermal_human_signature` 中加入通訊狀態檢查：
  ```javascript
  if (DisasterSceneState.commsStatus === "DOWN" && area_quadrant === "A") {
    return {
      success: false,
      error: "LINK_FAILURE",
      message: "Cannot transmit thermal sensor data..."
    };
  }
  ```
  這讓 LLM 接收到明確的工具錯誤回傳（Observation），從而能自主修正行為（Self-correction），先調用 Tool 2 恢復通訊，再調用 Tool 1。

### 問題 2：SVG Infographic 縮放與排版問題
- **現象**：在小螢幕上，SVG 的 Sequence Diagram 會被壓縮，導致文字重疊無法閱讀。
- **原因**：SVG viewBox 比例固定，但 HTML 容器沒有加上 `overflow-x: auto` 與適當的寬度限制。
- **修正**：為資訊圖表面板設計 `.scrollable-canvas` 樣式，並設定 `min-width: 800px`，讓小螢幕使用者能以水平滑動方式查閱完整的 Sequence Diagram。
