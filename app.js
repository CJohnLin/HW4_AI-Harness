// Main application entry and dashboard rendering coordinator

let canvas, ctx;
let orchestrator;
let currentInfographicTab = "architecture";
let animationFrameId;

// Embedded Markdown content for file:/// compatibility without CORS errors
const reportMarkdown = `# Homework 4：AI Harness 系統設計與分析報告

**專案名稱**：緊急災害（火災/地震）現場搜救與通訊中繼動態編排器 (Disaster Relief & Search-and-Rescue Orchestrator)  
**課程名稱**：AI Harness Systems Design and Analysis  

---

## 一、 問題定義與應用背景 (Problem Definition & Scenario)

在火災現場或地震震後初期等極端災害環境下，救援行動面臨以下核心痛點：
1. **通訊基礎設施中斷**：地面基地台可能因損壞或火燒而失效，導致搜救隊伍與指揮所失聯（形成通訊孤島）。
2. **高時效性與動態環境**：火勢擴散、餘震等環境變數極大，救援路徑若規劃不當可能導致搜救人員受困。
3. **多工與協同複雜度高**：需要在濃煙或黑夜環境中尋找受困者、評估火勢蔓延速度，並同時建立空中通訊鏈路。

### 系統定位與目標
本系統設計了一個 **LLM 作為系統控制器 (System Controller)** 的 AI Harness 框架。系統能在通訊中斷的混亂環境中，自主決策並編排多架無人機（UAV）協同作業：
- **UAV-1 (通訊中繼機)**：負責飛往幾何最佳點部署 Mesh 網狀網路，建立臨時 Wi-Fi/Tailscale 數據鏈路。
- **UAV-2 (熱成像搜救機)**：進行網格化熱成像掃描，穿透濃煙定位受困者。
- **AI 決策引擎**：融合火勢蔓延預測與位置資訊，計算出避開火勢的安全救援路徑，並發布至搜救隊的 ATAK 終端。

---

## 二、 AI Harness 系統架構 (AI System Architecture)

1. **System Controller (LLM 決策引擎)**：使用 Gemini 3.5 Flash 模型，扮演控制中樞。接收環境警報與感測器數據，決定工具調用的先後順序與引數。
2. **Context Memory (環境與狀態記憶)**：記錄各無人機的位置、電量、通訊狀態、火源座標及搜救隊位置。
3. **Tool Registry (工具註冊表)**：封裝無人機硬體控制介面、影像處理 API、氣象數據計算以及 ATAK 推送協定。
4. **Safety Guardrails (安全防護欄)**：定義硬性安全規則（如：禁止地面人員進入火勢向量預估擴散路徑的 100 公尺內）。

---

## 三、 工具設計說明 (Core Tool Design)

本系統設計了 3 個核心工具（及 1 個發布工具），以 JSON Schema 形式定義其輸入輸出。

### Tool 1: scan_thermal_human_signature
- 利用熱成像感應掃描指定空間網格，回傳生還者座標與體溫特徵。

### Tool 2: deploy_mesh_relay
- 控制通訊無人機移動到指定坐標並配置 Mesh 訊號，優化數據頻寬。

### Tool 3: calculate_fire_vector
- 整合歷史影像與即時氣流、風向感應器數據，預測火勢擴散方向與速度。

---

## 四、 Agent 工作流與邏輯編排 (Workflow Orchestration)

系統接收到 Ground HQ 警報：「A 區通訊中斷，兩名隊員失聯」後，LLM 開始以下編排：
1. **通訊恢復優先**：LLM 識別出目前「資料鏈路中斷」是阻礙救援的最大障礙，因此**首先**調用 \`deploy_mesh_relay\`。
2. **目標搜索**：通訊鏈路通暢後，LLM 調用 \`scan_thermal_human_signature\` 掃描 Area A 並獲取受困人座標。
3. **威脅預測**：在確認生還者座標後，LLM 調用 \`calculate_fire_vector\` 分析周邊火勢蔓延速率與擴散方向。
4. **自主路徑決策與調度**：LLM 整合上述數據，利用避火路徑演算法計算出安全通道，最後調用 \`push_to_atak\` 將路線推送至搜救小隊。

---

## 五、 系統評量方法 (Evaluation Methods)

1. **決策時效性 (Orchestration Latency)**：從警報響起至 ATAK 部署路徑，總決策延遲應低於 15 秒。
2. **安全極限 (Safety Margins)**：搜救隊路徑與擴散火勢前緣的最小防護圈距離必須大於 100 公尺。
3. **工具調用精確度 (Tool Call Accuracy)**：比對 50 種故障注入測試集的 LLM 決策鏈與專家標籤，評估決策精準度與 Recall 分數。
`;

const logMarkdown = `# Homework 4：AI 輔助設計與開發過程記錄 (log.md)

本文件記錄了本專案（緊急災害現場搜救與通訊中繼動態編排器）從概念設計到系統實作的 AI 協同設計歷程、架構演進決策以及除錯修正過程。

---

## 一、 AI 互動與協同設計歷程 (AI Interaction History)

在開發初始階段，開發者與 AI 進行了多輪的架構對齊與需求拆解：

### 階段 1：情境定義與工具提煉
- **Prompt 設計要點**：
  > *「我們需要設計一個針對火災/地震現場的無人機搜救編排器。請推薦三個最核心的無人機工具，並且必須展現 LLM 如何處理『因通訊中斷導致感測器無法發揮作用，需要先解決基礎通訊問題，再進行網格掃描與路徑決策』的依賴關係。」*
- **設計決策**：
  AI 建議將工具鍊設計為具有拓樸依賴關係的 API：
  1. \`deploy_mesh_relay\`：解決網路通訊。
  2. \`scan_thermal_human_signature\`：掃描受困人。
  3. \`calculate_fire_vector\`：預估火勢動態。

---

## 二、 系統設計迭代過程 (System Design Iteration)

### 迭代 1：靜態順序 vs 動態自適應
- **初始設計**：原先規劃將流程設計為一條簡單的線性 pipeline。
- **架構調整**：AI 指出，災害現場充滿不確定性。如果網速退化或中斷，系統控制器必須有閉環控制的能力。
- **改進方案**：在 \`agent.js\` 中引入 LLM 狀態循環（Observe-Plan-Act-Verify），讓 Agent 具有動態避障修復的自適應能力。

### 迭代 2：前端地圖模擬器
- **改進方案**：為了符合「資訊圖表 (Infographic)」與「Aesthetics（豐富美學）」的高標準要求，AI 建議建立一個包含 Canvas 地圖、UAV 動畫、火擴散向量與 ATAK 路線的 dashboard 模擬介面，以視覺化方式呈現 AI Harness 決策成果。

---

## 三、 關鍵決策與架構抉擇 (Architectural Decisions)

- **前端開發框架**：選用 Vanilla HTML5 + CSS + ESM JS，免去複雜建置環境，保障 100% 本地可執行性。
- **路徑規劃演算法**：以 A* 路徑規劃防護圈，避開火勢蔓延向量。

---

## 四、 問題分析與修正過程 (Error Analysis & Fixes)

### 問題 1：無人機熱成像掃描在斷網時的錯誤處理
- **現象**：若在 Mesh Relay 建立前直接掃描，會引發 crash。
- **原因**：沒有對物理層鏈路狀態進行 mock 阻斷。
- **修正**：在 \`tools.js\` 中加入通訊狀態判斷，讓工具能向 LLM 回報 \`LINK_FAILURE\`，迫使 LLM 進行 Self-correction。
`;

// Initialize components when DOM loads
window.addEventListener("DOMContentLoaded", () => {
  canvas = document.getElementById("simulation-canvas");
  ctx = canvas.getContext("2d");

  // Initialize Orchestrator Agent
  orchestrator = new AgentOrchestrator(onAgentUpdate);

  // Initialize Infographics
  const infographic = new InteractiveInfographic("infographic-diagram-container");
  window.infographicRenderer = infographic;
  infographic.render(currentInfographicTab);

  // Render markdown reports
  renderDocuments();

  // Run initial map draw
  drawMap();
});

// Tab Switcher
function switchTab(tabId) {
  const tabs = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => tab.classList.remove("active"));

  const tabBtns = document.querySelectorAll(".tab-btn");
  tabBtns.forEach(btn => btn.classList.remove("active"));

  document.getElementById(`tab-${tabId}`).classList.add("active");
  
  // Find button to set active
  const clickedBtn = Array.from(tabBtns).find(btn => btn.innerText.includes(
    tabId === "simulation" ? "模擬主控台" :
    tabId === "infographic" ? "系統資訊圖表" :
    tabId === "report" ? "書面研究報告" : "AI 開發日誌"
  ));
  if (clickedBtn) clickedBtn.classList.add("active");

  if (tabId === "simulation") {
    drawMap();
  } else if (tabId === "infographic") {
    window.infographicRenderer.render(currentInfographicTab);
  }
}

// Infographic Tab Switcher
function switchInfographic(diagramType) {
  currentInfographicTab = diagramType;
  
  const btns = document.querySelectorAll(".infographic-menu-btn");
  btns.forEach(btn => btn.classList.remove("active"));

  document.getElementById(`btn-${diagramType === 'architecture' ? 'arch' : diagramType === 'sequence' ? 'seq' : 'tchain'}`).classList.add("active");

  window.infographicRenderer.render(diagramType);
}

// Render local markdown reports using Marked
function renderDocuments() {
  if (typeof marked !== "undefined") {
    document.getElementById("report-md-content").innerHTML = marked.parse(reportMarkdown);
    document.getElementById("log-md-content").innerHTML = marked.parse(logMarkdown);
  } else {
    document.getElementById("report-md-content").innerHTML = `<pre>${reportMarkdown}</pre>`;
    document.getElementById("log-md-content").innerHTML = `<pre>${logMarkdown}</pre>`;
  }
}

// Start simulation run
function startSimulation() {
  const startBtn = document.getElementById("btn-start-sim");
  startBtn.disabled = true;
  startBtn.innerText = "⏳ 任務搜救編排中...";

  document.getElementById("global-status").innerText = "SEARCHING";
  document.getElementById("global-status").className = "badge";
  document.getElementById("global-status").style.backgroundColor = "rgba(139, 92, 246, 0.2)";
  document.getElementById("global-status").style.color = "var(--purple)";

  // Clear previous logs
  document.getElementById("terminal-logs-container").innerHTML = "";

  orchestrator.runWorkflow().then(() => {
    startBtn.disabled = false;
    startBtn.innerText = "⚡ 啟動 AI 編排搜救任務";
    
    document.getElementById("global-status").innerText = "SUCCESS";
    document.getElementById("global-status").className = "badge";
    document.getElementById("global-status").style.backgroundColor = "rgba(16, 185, 129, 0.2)";
    document.getElementById("global-status").style.color = "#10b981";
  });
}

// Reset Simulation State
function resetSimulation() {
  orchestrator.reset();
  document.getElementById("global-status").innerText = "READY";
  document.getElementById("global-status").className = "badge";
  document.getElementById("global-status").style.backgroundColor = "rgba(56, 189, 248, 0.1)";
  document.getElementById("global-status").style.color = "var(--cyan)";

  const startBtn = document.getElementById("btn-start-sim");
  startBtn.disabled = false;
  startBtn.innerText = "⚡ 啟動 AI 編排搜救任務";

  document.getElementById("terminal-logs-container").innerHTML = `
    <div class="log-entry system_event">
      <div class="log-header">
        <span>SYSTEM</span>
        <span>READY</span>
      </div>
      <div class="log-title">系統已準備就緒</div>
      <div class="log-body">請點擊左側「啟動 AI 編排搜救任務」按鈕，觸發「通訊中斷與搜救」警報，並檢視 LLM 如何自主控制無人機隊與通訊中繼。</div>
    </div>
  `;
  drawMap();
}

// Callback when agent outputs actions
function onAgentUpdate(latestEntry) {
  // Update Comms state badge
  const commsBadge = document.getElementById("sim-comms-badge");
  if (DisasterSceneState.commsStatus === "DOWN") {
    commsBadge.innerText = "Comms: Down";
    commsBadge.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
    commsBadge.style.color = "var(--red)";
  } else {
    commsBadge.innerText = "Comms: Online";
    commsBadge.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
    commsBadge.style.color = "#10b981";
  }

  // Update logs panel
  if (latestEntry) {
    const container = document.getElementById("terminal-logs-container");
    const div = document.createElement("div");
    div.className = `log-entry ${latestEntry.type}`;
    
    let codeBlock = "";
    if (latestEntry.code) {
      codeBlock = `<pre class="log-code"><code>${latestEntry.code}</code></pre>`;
    }

    div.innerHTML = `
      <div class="log-header">
        <span>${latestEntry.type.toUpperCase()}</span>
        <span>${latestEntry.timestamp}</span>
      </div>
      <div class="log-title">${latestEntry.title}</div>
      <div class="log-body">${latestEntry.detail}</div>
      ${codeBlock}
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  drawMap();
}

// Draw the Tactical Simulation Map
function drawMap() {
  if (!ctx) return;

  // Clear Canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw Quadrant lines and labels
  ctx.strokeStyle = "rgba(56, 189, 248, 0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Vertical center divider
  ctx.moveTo(200, 0); ctx.lineTo(200, 400);
  // Horizontal center divider
  ctx.moveTo(0, 200); ctx.lineTo(400, 200);
  ctx.stroke();

  // Draw Quadrant Labels
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.font = "bold 10px Outfit";
  ctx.textAlign = "left";
  ctx.fillText("Area B (NW)", 10, 18);
  ctx.textAlign = "right";
  ctx.fillText("Area A (NE) [INCIDENT ZONE]", 390, 18);
  ctx.textAlign = "left";
  ctx.fillText("Area C (SW)", 10, 218);
  ctx.textAlign = "right";
  ctx.fillText("Area D (SE)", 390, 218);

  // Draw Fire centroids (pulsating gradient)
  const time = Date.now() * 0.003;
  DisasterSceneState.fireFronts.forEach(fire => {
    const pulsate = Math.sin(time) * 5;
    const radGrd = ctx.createRadialGradient(fire.x, fire.y, 2, fire.x, fire.y, fire.size + pulsate);
    radGrd.addColorStop(0, "rgba(239, 68, 68, 0.7)");
    radGrd.addColorStop(0.3, "rgba(245, 158, 11, 0.4)");
    radGrd.addColorStop(1, "rgba(239, 68, 68, 0)");
    
    ctx.fillStyle = radGrd;
    ctx.beginPath();
    ctx.arc(fire.x, fire.y, fire.size + pulsate, 0, Math.PI * 2);
    ctx.fill();

    // Draw fire center point
    ctx.fillStyle = "var(--red)";
    ctx.beginPath();
    ctx.arc(fire.x, fire.y, 4, 0, Math.PI * 2);
    ctx.fill();

    // If comms are restored, show the calculated fire vectors
    if (DisasterSceneState.commsStatus === "RESTORED") {
      const windRad = (DisasterSceneState.wind.direction * Math.PI) / 180;
      const dx = Math.sin(windRad) * 45;
      const dy = -Math.cos(windRad) * 45;

      ctx.strokeStyle = "rgba(239, 68, 68, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fire.x, fire.y);
      ctx.lineTo(fire.x + dx, fire.y + dy);
      ctx.stroke();

      // Draw vector arrowhead
      drawArrowhead(ctx, fire.x + dx, fire.y + dy, windRad, "rgba(239, 68, 68, 0.8)");
      
      // Vector speed label
      ctx.fillStyle = "#f87171";
      ctx.font = "9px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.fillText("2.37 m/s NE", fire.x + dx, fire.y + dy - 6);
    }
  });

  // Draw Ground Base HQ (50, 50)
  ctx.fillStyle = "rgba(56, 189, 248, 0.3)";
  ctx.strokeStyle = "var(--cyan)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(50, 50, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "9px Outfit";
  ctx.textAlign = "center";
  ctx.fillText("HQ", 50, 53);

  // Draw Rescue Team Alpha
  const team = DisasterSceneState.groundTeam;
  ctx.fillStyle = "rgba(16, 185, 129, 0.4)";
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(team.x - 8, team.y - 8, 16, 16);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = "#fff";
  ctx.font = "8px Outfit";
  ctx.fillText("TEAM", team.x, team.y - 12);

  // Wifi comms indicator on team icon
  if (DisasterSceneState.commsStatus === "DOWN") {
    ctx.fillStyle = "var(--red)";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText("⚡", team.x, team.y + 4);
  } else {
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText("📶", team.x, team.y + 3);
  }

  // Draw mesh relay signal links
  const uav1 = DisasterSceneState.uavs["UAV-1"];
  const uav2 = DisasterSceneState.uavs["UAV-2"];

  if (DisasterSceneState.meshRelayDeployed) {
    // Draw relay coverage circle (UAV-1 Wifi bubble)
    ctx.strokeStyle = "rgba(0, 242, 254, 0.15)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(uav1.x, uav1.y, 160, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw active signal link lines
    ctx.strokeStyle = "rgba(0, 242, 254, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    // HQ to UAV-1 Link
    ctx.moveTo(50, 50);
    ctx.lineTo(uav1.x, uav1.y);
    // UAV-1 to Ground Team Link
    ctx.moveTo(uav1.x, uav1.y);
    ctx.lineTo(team.x, team.y);
    // UAV-1 to UAV-2 (if searcher is working)
    if (uav2.status === "RELAYING" || uav2.x > 50) {
      ctx.lineTo(uav2.x, uav2.y);
    }
    ctx.stroke();

    // Signal data packets moving animation
    const offset = (Date.now() / 150) % 20;
    ctx.strokeStyle = "var(--cyan)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 16]);
    ctx.lineDashOffset = -offset;
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(uav1.x, uav1.y);
    ctx.lineTo(team.x, team.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Draw ATAK Safe Routing Path
  if (team.route && (team.status === "RESCUING" || team.status === "SUCCESS")) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "var(--cyan)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(team.route[0].x, team.route[0].y);
    for (let i = 1; i < team.route.length; i++) {
      ctx.lineTo(team.route[i].x, team.route[i].y);
    }
    ctx.stroke();
    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw routing arrows along path
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    for (let i = 0; i < team.route.length - 1; i++) {
      const p1 = team.route[i];
      const p2 = team.route[i+1];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      drawArrowhead(ctx, mx, my, angle + Math.PI/2, "#fff");
    }
  }

  // Draw Survivors (Victims)
  DisasterSceneState.victims.forEach(v => {
    // Show only if comms is restored & search scanner has sweeped
    // That means we are past Step 2
    if (orchestrator.currentStep >= 2 || (orchestrator.isrunning && orchestrator.currentStep === 0 && v.status === "FOUND")) {
      const pTime = Date.now() * 0.005;
      const pulseSize = 6 + Math.sin(pTime) * 3;
      
      ctx.fillStyle = "rgba(251, 191, 36, 0.3)";
      ctx.beginPath();
      ctx.arc(v.x, v.y, pulseSize + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "var(--yellow)";
      ctx.beginPath();
      ctx.arc(v.x, v.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "8px Outfit";
      ctx.textAlign = "left";
      ctx.fillText(`${v.id}: ${v.temp}°C`, v.x + 8, v.y + 3);
    }
  });

  // Draw Drones (UAV-1 and UAV-2)
  drawDrone(ctx, uav1.x, uav1.y, "var(--cyan)", uav1.id, uav1.status);
  drawDrone(ctx, uav2.x, uav2.y, "var(--purple)", uav2.id, uav2.status);

  // Re-draw map on next frame to animate pulses
  if (!orchestrator.isrunning) {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(drawMap);
  }
}

// Helper to draw quadcopter shape
function drawDrone(ctx, x, y, color, label, status) {
  ctx.save();
  ctx.translate(x, y);

  // Rotation animation
  const rotation = (Date.now() / 200) % (Math.PI * 2);

  // Drone core body
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, -12); ctx.lineTo(12, 12);
  ctx.moveTo(-12, 12); ctx.lineTo(12, -12);
  ctx.stroke();

  // Rotors
  ctx.fillStyle = "#64748b";
  const rotorDraw = (rx, ry) => {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  rotorDraw(-12, -12);
  rotorDraw(12, -12);
  rotorDraw(-12, 12);
  rotorDraw(12, 12);

  // Label text
  ctx.fillStyle = "#fff";
  ctx.font = "bold 8px JetBrains Mono";
  ctx.textAlign = "center";
  ctx.fillText(label, 0, -16);

  ctx.restore();
}

// Helper to draw direction arrowheads
function drawArrowhead(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(-4, 4);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
