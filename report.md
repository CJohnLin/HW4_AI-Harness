# Homework 4：AI Harness 系統設計與分析報告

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

系統架構由以下四個核心模組組成：

```
                    +---------------------------------------+
                    |        Environment / Sensors          |
                    | (Wind Sensors, Fire Imagery, Reports) |
                    +-------------------+-------------------+
                                        | Telemetry
                                        v
+------------------+        +-----------+-----------+        +------------------+
|  System Prompt   |------->|     LLM Controller    |<-------|   State Memory   |
| (Rules & Safety) |        |  (Gemini 3.5 Flash)   |        |  (UAV, Team, HQ) |
+------------------+        +-----------+-----------+        +------------------+
                                        |
                         Function Calls | Tools Execution
                                        v
             +--------------------------+--------------------------+
             |                          |                          |
             v                          v                          v
   [deploy_mesh_relay]   [scan_thermal_human_signature]   [calculate_fire_vector]
             |                          |                          |
             +--------------------------+--------------------------+
                                        | Return Outputs
                                        v
                             +--------------------+
                             |    push_to_atak    | ===> Ground Rescue Team
                             +--------------------+
```

1. **System Controller (LLM 決策引擎)**：使用 Gemini 3.5 Flash 模型，扮演控制中樞。接收環境警報與感測器數據，決定工具調用的先後順序與引數。
2. **Context Memory (環境與狀態記憶)**：記錄各無人機的位置、電量、通訊狀態、火源座標及搜救隊位置。
3. **Tool Registry (工具註冊表)**：封裝無人機硬體控制介面、影像處理 API、氣象數據計算以及 ATAK 推送協定。
4. **Safety Guardrails (安全防護欄)**：定義硬性安全規則（如：禁止地面人員進入火勢向量預估擴散路徑的 100 公尺內）。

---

## 三、 工具設計說明 (Core Tool Design)

本系統設計了 3 個核心工具（及 1 個發布工具），以 JSON Schema 形式定義其輸入輸出。

### Tool 1: 網格熱成像人體特徵掃描
- **函數名稱**：`scan_thermal_human_signature`
- **功能簡介**：在指定網格區域（Quadrant）利用無人機熱感應感測器掃描受困人體溫度特徵，回傳潛在受困者座標。
- **API 參數設計**：
  ```json
  {
    "name": "scan_thermal_human_signature",
    "description": "Scan a designated spatial quadrant using thermal sensors to detect human body heat signatures.",
    "parameters": {
      "type": "object",
      "properties": {
        "area_quadrant": {
          "type": "string",
          "enum": ["A", "B", "C", "D"],
          "description": "The geographical quadrant identifier to perform scanning sweep."
        }
      },
      "required": ["area_quadrant"]
    }
  }
  ```
- **回傳範例**：
  ```json
  {
    "success": true,
    "signatures": [
      {
        "id": "VIC-01",
        "coordinate": { "x": 180, "y": 220 },
        "thermal_profile": {
          "core_temperature_celsius": 36.8,
          "confidence_interval": 0.94
        },
        "environment_notes": "Trapped under concrete. Movement detected."
      }
    ]
  }
  ```

### Tool 2: 部署空中 Mesh 通訊中繼
- **函數名稱**：`deploy_mesh_relay`
- **功能簡介**：控制攜帶通訊模組的無人機移動到特定高空位置，優化地面搜救隊、中繼機與指揮所之間的 Mesh 網路。
- **API 參數設計**：
  ```json
  {
    "name": "deploy_mesh_relay",
    "description": "Deploy a communication drone to a specific coordinate to establish a mesh relay link.",
    "parameters": {
      "type": "object",
      "properties": {
        "uav_id": { "type": "string", "description": "The ID of the relay drone (e.g., UAV-1)." },
        "optimal_geo": {
          "type": "object",
          "properties": {
            "x": { "type": "number", "description": "Grid coordinate X" },
            "y": { "type": "number", "description": "Grid coordinate Y" },
            "alt": { "type": "number", "description": "Altitude in meters (default 120m)" }
          },
          "required": ["x", "y"]
        }
      },
      "required": ["uav_id", "optimal_geo"]
    }
  }
  ```
- **回傳範例**：
  ```json
  {
    "success": true,
    "mesh_network_metrics": {
      "status": "OPERATIONAL",
      "uplink_bandwidth_mbps": 184.5,
      "latency_ms": 14.2
    }
  }
  ```

### Tool 3: 火勢蔓延向量計算
- **函數名稱**：`calculate_fire_vector`
- **功能簡介**：輸入前後對比影像與氣象數據，預測火勢蔓延的方向與速度向量。
- **API 參數設計**：
  ```json
  {
    "name": "calculate_fire_vector",
    "description": "Predict fire front expansion heading and speed based on temporal images and local wind vector data.",
    "parameters": {
      "type": "object",
      "properties": {
        "historical_images": {
          "type": "array",
          "items": { "type": "string" },
          "description": "File names or URLs of temporal thermographic captures."
        },
        "wind_data": {
          "type": "object",
          "properties": {
            "speed": { "type": "number", "description": "Wind speed in m/s" },
            "direction": { "type": "number", "description": "Wind direction in degrees (0-360, 0=North)" }
          },
          "required": ["speed", "direction"]
        }
      },
      "required": ["historical_images", "wind_data"]
    }
  }
  ```
- **回傳範例**：
  ```json
  {
    "success": true,
    "fire_fronts": [
      {
        "front_id": "FIRE-FRONT-01",
        "centroid": { "x": 120, "y": 320 },
        "velocity_vector_mps": { "x": 1.6, "y": -1.6 },
        "absolute_velocity_mps": 2.26,
        "estimated_heading_degrees": 45
      }
    ]
  }
  ```

---

## 四、 Agent 工作流與邏輯編排 (Workflow Orchestration)

系統接收到 Ground HQ 警報：「A 區通訊中斷，兩名隊員失聯」後，LLM 開始以下編排：

```
[Start: Comms Failure]
       |
       v
Step 1: deploy_mesh_relay(UAV-1, {x:200, y:200})
       |
       +---> [Comms Restored?]
             | Yes
             v
Step 2: scan_thermal_human_signature(Area A)
       |
       +---> [Victim Found?]
             | Yes (Get coordinates)
             v
Step 3: calculate_fire_vector(images, wind)
       |
       v
Step 4: Safe route path planning logic (Avoid Fire Front)
       |
       v
Step 5: push_to_atak(Team_Alpha, Victim_Coords, Path_Points)
```

1. **通訊恢復優先**：LLM 識別出目前「資料鏈路中斷」是阻礙救援的最大障礙，因此**首先**調用 `deploy_mesh_relay`。若不恢復通訊，後續的感測器資訊將無法回傳。
2. **目標搜索**：通訊鏈路通暢後，LLM 調用 `scan_thermal_human_signature`。在此步驟中，無人機對 A 區進行掃描並回傳生還者精確座標。
3. **威脅預測**：在確認生還者座標後，LLM 並未盲目派遣救援隊，而是調用 `calculate_fire_vector` 分析周邊火勢動態，發現火勢正以東北方向逼近受困人員。
4. **自主路徑決策與調度**：LLM 整合「受困者座標」與「火勢蔓延向量阻礙」，使用 pathfinding 算法繞開火線，計算出北側的安全避火救援走廊。最後調用 `push_to_atak` 工具，將路線推送至地面搜救隊終端。

---

## 五、 系統評量方法 (Evaluation Methods)

為了衡量本 AI Harness 系統的效能與正確性，我們規劃了以下三層評量指標：

### 1. 決策時效性 (Orchestration Latency & Efficiency)
- **指標說明**：從收到警報到成功推送 ATAK 安全路徑的總決策時間。
- **量化基準**：LLM 各步驟推理與工具鏈反應時間應小於 15 秒（以確保災難現場秒級響應）。
- **測試方法**：在模擬環境中注入不同複雜度的障礙物與起火點，統計決策鏈的耗時。

### 2. 安全性與路線有效性 (Safety & Path Correctness)
- **指標說明**：規劃的救援路線與起火區域的最小安全邊界距離。
- **量化基準**：搜救路徑的任何點與預測火勢中心（Fire Centroid）的距離必須保持大於 $D_{safe} = 100 \text{ meters}$。
- **測試方法**：利用合成場景（Synthetic Scenario Test Suite）驗證 LLM 在各種風向與火勢下，是否曾規劃出穿過火線的致命路徑。

### 3. 工具調用精確度 (Tool Call Accuracy - F1 Score)
- **指標說明**：評估 LLM 在面對不同失效場景時，調用工具的順序和引數的正確性。
- **測試方法**：
  - **資料集**：手動編寫 50 個災害情境 Test Cases（如：UAV 故障、多重火源、風向突變）。
  - **指標**：比對 LLM 生成的 tool list 與 Golden Standards (專家路線) 的 Match Rate，計算 Precision、Recall 與 F1-score。
