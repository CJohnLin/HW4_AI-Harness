/**
 * Interactive Infographic renderer for the Disaster Relief & Search-and-Rescue Orchestrator.
 * It builds clean, high-fidelity SVGs with CSS glows and hover states.
 */

class InteractiveInfographic {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render(tab) {
    if (!this.container) return;
    this.container.innerHTML = "";

    if (tab === "architecture") {
      this.renderArchitecture();
    } else if (tab === "sequence") {
      this.renderSequence();
    } else if (tab === "toolchain") {
      this.renderToolChain();
    }
  }

  renderArchitecture() {
    this.container.innerHTML = `
      <div class="infographic-layout">
        <div class="diagram-canvas">
          <svg viewBox="0 0 800 500" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="blueGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.8"/>
                <stop offset="100%" stop-color="#4facfe" stop-opacity="0.8"/>
              </linearGradient>
              <linearGradient id="purpleGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f355da" stop-opacity="0.8"/>
                <stop offset="100%" stop-color="#7000ff" stop-opacity="0.8"/>
              </linearGradient>
              <linearGradient id="orangeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ff0844" stop-opacity="0.8"/>
                <stop offset="100%" stop-color="#ffb199" stop-opacity="0.8"/>
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <!-- Background connections -->
            <path d="M 400,250 L 150,120" stroke="#4facfe" stroke-width="2" stroke-dasharray="5,5" />
            <path d="M 400,250 L 150,380" stroke="#4facfe" stroke-width="2" stroke-dasharray="5,5" />
            <path d="M 400,250 L 650,100" stroke="#7000ff" stroke-width="2" />
            <path d="M 400,250 L 650,200" stroke="#7000ff" stroke-width="2" />
            <path d="M 400,250 L 650,300" stroke="#7000ff" stroke-width="2" />
            <path d="M 400,250 L 650,400" stroke="#ff0844" stroke-width="2" stroke-dasharray="3,3" />

            <!-- Core LLM Node -->
            <g class="node interactive-node" data-info="llm-controller" transform="translate(400, 250)">
              <circle r="60" fill="url(#blueGlow)" filter="url(#glow)" />
              <text text-anchor="middle" y="-5" fill="#fff" font-weight="bold" font-size="14">LLM Agent</text>
              <text text-anchor="middle" y="15" fill="#fff" font-size="12">Controller</text>
            </g>

            <!-- Memory Node -->
            <g class="node interactive-node" data-info="memory-store" transform="translate(150, 120)">
              <rect x="-80" y="-30" width="160" height="60" rx="10" fill="#1b2838" stroke="#00f2fe" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#00f2fe" font-weight="bold" font-size="12">System State / Memory</text>
              <text text-anchor="middle" y="20" fill="#8ab4f8" font-size="10">UAV status, Incident log</text>
            </g>

            <!-- Prompt & Settings Node -->
            <g class="node interactive-node" data-info="system-prompt" transform="translate(150, 380)">
              <rect x="-80" y="-30" width="160" height="60" rx="10" fill="#1b2838" stroke="#00f2fe" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#00f2fe" font-weight="bold" font-size="12">System Instructions</text>
              <text text-anchor="middle" y="20" fill="#8ab4f8" font-size="10">Orchestration Prompts</text>
            </g>

            <!-- Tool 1: Scan Thermal -->
            <g class="node interactive-node" data-info="tool-thermal" transform="translate(650, 100)">
              <rect x="-100" y="-25" width="200" height="50" rx="6" fill="#1b2838" stroke="#7000ff" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#fff" font-size="11">scan_thermal_human_signature</text>
              <text text-anchor="middle" y="18" fill="#a78bfa" font-size="9">Tool 1: Thermal scanner</text>
            </g>

            <!-- Tool 2: Deploy Relay -->
            <g class="node interactive-node" data-info="tool-relay" transform="translate(650, 200)">
              <rect x="-100" y="-25" width="200" height="50" rx="6" fill="#1b2838" stroke="#7000ff" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#fff" font-size="11">deploy_mesh_relay</text>
              <text text-anchor="middle" y="18" fill="#a78bfa" font-size="9">Tool 2: Comms mesh deploy</text>
            </g>

            <!-- Tool 3: Fire Vector -->
            <g class="node interactive-node" data-info="tool-fire" transform="translate(650, 300)">
              <rect x="-100" y="-25" width="200" height="50" rx="6" fill="#1b2838" stroke="#7000ff" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#fff" font-size="11">calculate_fire_vector</text>
              <text text-anchor="middle" y="18" fill="#a78bfa" font-size="9">Tool 3: Fire propagation vector</text>
            </g>

            <!-- Tool 4: ATAK Push -->
            <g class="node interactive-node" data-info="tool-atak" transform="translate(650, 400)">
              <rect x="-100" y="-25" width="200" height="50" rx="6" fill="#1b2838" stroke="#ff0844" stroke-width="2" />
              <text text-anchor="middle" y="5" fill="#fff" font-size="11">push_to_atak</text>
              <text text-anchor="middle" y="18" fill="#fda085" font-size="9">ATAK Route Publisher</text>
            </g>
          </svg>
        </div>
        <div class="diagram-info-panel" id="arch-details-panel">
          <div class="info-placeholder">
            <span class="pulse-icon">ℹ️</span>
            <h4>Interactive Architecture Diagram</h4>
            <p>Hover over or click any node to explore the parameters, schemas, and structural definitions of the AI Harness system components.</p>
          </div>
        </div>
      </div>
    `;

    this.bindHoverEvents();
  }

  renderSequence() {
    this.container.innerHTML = `
      <div class="infographic-layout">
        <div class="diagram-canvas scrollable-canvas">
          <svg viewBox="0 0 800 600" width="100%" height="600" xmlns="http://www.w3.org/2000/svg">
            <!-- Timelines -->
            <line x1="120" y1="50" x2="120" y2="550" stroke="#4a5568" stroke-width="2" stroke-dasharray="4,4" />
            <line x1="280" y1="50" x2="280" y2="550" stroke="#4a5568" stroke-width="2" stroke-dasharray="4,4" />
            <line x1="440" y1="50" x2="440" y2="550" stroke="#4a5568" stroke-width="2" stroke-dasharray="4,4" />
            <line x1="600" y1="50" x2="600" y2="550" stroke="#4a5568" stroke-width="2" stroke-dasharray="4,4" />
            <line x1="720" y1="50" x2="720" y2="550" stroke="#4a5568" stroke-width="2" stroke-dasharray="4,4" />

            <!-- Timeline Labels -->
            <rect x="70" y="20" width="100" height="30" rx="5" fill="#1b2838" stroke="#4facfe" stroke-width="1.5" />
            <text text-anchor="middle" x="120" y="40" fill="#fff" font-size="11" font-weight="bold">Ground HQ</text>

            <rect x="230" y="20" width="100" height="30" rx="5" fill="#1b2838" stroke="#a78bfa" stroke-width="1.5" />
            <text text-anchor="middle" x="280" y="40" fill="#fff" font-size="11" font-weight="bold">LLM Harness</text>

            <rect x="390" y="20" width="100" height="30" rx="5" fill="#1b2838" stroke="#34d399" stroke-width="1.5" />
            <text text-anchor="middle" x="440" y="40" fill="#fff" font-size="11" font-weight="bold">UAV-1 Relay</text>

            <rect x="550" y="20" width="100" height="30" rx="5" fill="#1b2838" stroke="#fbbf24" stroke-width="1.5" />
            <text text-anchor="middle" x="600" y="40" fill="#fff" font-size="11" font-weight="bold">UAV-2 Scanner</text>

            <rect x="680" y="20" width="80" height="30" rx="5" fill="#1b2838" stroke="#ef4444" stroke-width="1.5" />
            <text text-anchor="middle" x="720" y="40" fill="#fff" font-size="11" font-weight="bold">ATAK / Team</text>

            <!-- Event 1: Comms breakdown -->
            <g class="interactive-node" data-info="seq-event-1" transform="translate(0, 80)">
              <line x1="120" y1="0" x2="280" y2="0" stroke="#f43f5e" stroke-width="2" marker-end="url(#arrow)" />
              <text x="135" y="-6" fill="#f43f5e" font-size="9">1. Comms Down / Lost Squad Alert</text>
              <circle cx="120" cy="0" r="4" fill="#f43f5e" />
            </g>

            <!-- Event 2: LLM Decides to Deploy Relay -->
            <g class="interactive-node" data-info="seq-event-2" transform="translate(0, 140)">
              <line x1="280" y1="0" x2="440" y2="0" stroke="#34d399" stroke-width="2" />
              <text x="290" y="-6" fill="#34d399" font-size="9">2. deploy_mesh_relay(UAV-1, coordinates)</text>
              <line x1="440" y1="0" x2="280" y2="40" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3,3" />
              <text x="290" y="34" fill="#a7f3d0" font-size="8">3. Response: Network online (184 Mbps)</text>
            </g>

            <!-- Event 3: LLM Sweeps Quadrant A -->
            <g class="interactive-node" data-info="seq-event-3" transform="translate(0, 240)">
              <line x1="280" y1="0" x2="600" y2="0" stroke="#fbbf24" stroke-width="2" />
              <text x="295" y="-6" fill="#fbbf24" font-size="9">4. scan_thermal_human_signature("A")</text>
              <line x1="600" y1="0" x2="280" y2="40" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3,3" />
              <text x="295" y="34" fill="#fde68a" font-size="8">5. Response: 2 heat anomalies detected</text>
            </g>

            <!-- Event 4: Calculate Fire Vector -->
            <g class="interactive-node" data-info="seq-event-4" transform="translate(0, 340)">
              <line x1="280" y1="0" x2="280" y2="30" stroke="#ef4444" stroke-width="2" />
              <text x="290" y="15" fill="#f87171" font-size="9">6. Local Thought: Threat assessment</text>
              
              <path d="M 280,30 L 120,40" stroke="#ef4444" stroke-width="1.5" />
              <text x="135" y="28" fill="#f87171" font-size="8">7. Get wind / historical images</text>
              
              <line x1="280" y1="60" x2="280" y2="90" stroke="#ef4444" stroke-width="1.5" />
              <text x="290" y="80" fill="#f87171" font-size="9">8. calculate_fire_vector(wind, images)</text>
            </g>

            <!-- Event 5: Route decision and ATAK Push -->
            <g class="interactive-node" data-info="seq-event-5" transform="translate(0, 480)">
              <line x1="280" y1="0" x2="720" y2="0" stroke="#60a5fa" stroke-width="2" />
              <text x="300" y="-6" fill="#60a5fa" font-size="9">9. push_to_atak(Team_Alpha, path_points)</text>
              
              <line x1="720" y1="0" x2="120" y2="40" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3,3" />
              <text x="350" y="34" fill="#93c5fd" font-size="9">10. Rescue team coordinates synced & safe path highlighted</text>
            </g>
          </svg>
        </div>
        <div class="diagram-info-panel" id="seq-details-panel">
          <div class="info-placeholder">
            <span class="pulse-icon">⚡</span>
            <h4>Sequence Workflow Flow</h4>
            <p>Hover over or click any event step inside the sequence timeline to inspect the internal logic, state transition, and tool schemas executed at that node.</p>
          </div>
        </div>
      </div>
    `;

    this.bindHoverEvents();
  }

  renderToolChain() {
    this.container.innerHTML = `
      <div class="infographic-layout">
        <div class="diagram-canvas">
          <svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <!-- Data Flow Pipeline -->
            
            <!-- Tool 1 box -->
            <g class="interactive-node" data-info="tc-t1" transform="translate(80, 80)">
              <rect width="180" height="70" rx="8" fill="#1e1e2f" stroke="#a78bfa" stroke-width="2" />
              <text x="90" y="30" text-anchor="middle" fill="#fff" font-weight="bold" font-size="11">Tool 1: Thermal scan</text>
              <text x="90" y="50" text-anchor="middle" fill="#9065f5" font-size="9">returns survivor {x, y}</text>
            </g>

            <!-- Tool 3 box -->
            <g class="interactive-node" data-info="tc-t3" transform="translate(80, 270)">
              <rect width="180" height="70" rx="8" fill="#1e1e2f" stroke="#f472b6" stroke-width="2" />
              <text x="90" y="30" text-anchor="middle" fill="#fff" font-weight="bold" font-size="11">Tool 3: Fire Vector</text>
              <text x="90" y="50" text-anchor="middle" fill="#f43f5e" font-size="9">returns fire speed & heading</text>
            </g>

            <!-- Arrows to controller logic -->
            <path d="M 260,115 L 350,180" stroke="#a78bfa" stroke-width="2" fill="none" marker-end="url(#arrow)" />
            <path d="M 260,305 L 350,240" stroke="#f472b6" stroke-width="2" fill="none" marker-end="url(#arrow)" />

            <!-- Brain Core -->
            <g class="interactive-node" data-info="tc-brain" transform="translate(360, 160)">
              <rect width="180" height="100" rx="10" fill="#132438" stroke="#38bdf8" stroke-width="2" />
              <text x="90" y="30" text-anchor="middle" fill="#38bdf8" font-weight="bold" font-size="12">LLM Orchestration</text>
              <text x="90" y="50" text-anchor="middle" fill="#fff" font-size="10">Decision Engine &</text>
              <text x="90" y="68" text-anchor="middle" fill="#fff" font-size="10">Routing Algorithm (A*)</text>
              <text x="90" y="85" text-anchor="middle" fill="#60a5fa" font-size="9">Combines locations & obstacles</text>
            </g>

            <!-- Arrow to final action -->
            <path d="M 540,210 L 610,210" stroke="#38bdf8" stroke-width="2" fill="none" marker-end="url(#arrow)" />

            <!-- Tool 4 box -->
            <g class="interactive-node" data-info="tc-t4" transform="translate(620, 175)">
              <rect width="150" height="70" rx="8" fill="#1e1e2f" stroke="#34d399" stroke-width="2" />
              <text x="75" y="30" text-anchor="middle" fill="#fff" font-weight="bold" font-size="11">Tool 4: push_to_atak</text>
              <text x="75" y="50" text-anchor="middle" fill="#34d399" font-size="9">outputs tactical route</text>
            </g>
          </svg>
        </div>
        <div class="diagram-info-panel" id="tc-details-panel">
          <div class="info-placeholder">
            <span class="pulse-icon">🔗</span>
            <h4>Function Chain & Data Pipeline</h4>
            <p>Hover over or click any step to see how data flows from the output of one sensor tool into the next decision-making node and final action deployment.</p>
          </div>
        </div>
      </div>
    `;

    this.bindHoverEvents();
  }

  bindHoverEvents() {
    const nodes = this.container.querySelectorAll(".interactive-node");
    nodes.forEach(node => {
      node.addEventListener("mouseenter", (e) => {
        const infoKey = node.getAttribute("data-info");
        this.updateDetailsPanel(infoKey);
      });
      node.addEventListener("click", (e) => {
        const infoKey = node.getAttribute("data-info");
        this.updateDetailsPanel(infoKey);
      });
    });
  }

  updateDetailsPanel(key) {
    const panel = this.container.querySelector(".diagram-info-panel");
    if (!panel) return;

    let content = "";

    const details = {
      // Architecture
      "llm-controller": `
        <h4 style="color:#00f2fe">🤖 LLM System Controller</h4>
        <p>The central decision unit of the AI Harness. Reads the incident status, references instructions, and generates structured function calls to control the UAV fleet.</p>
        <span class="badge">Model: Gemini 3.5 Flash</span>
        <div class="json-schema">
          <strong>Key Responsibilities:</strong>
          <ul>
            <li>Analyze telemetry failures</li>
            <li>Determine coordinate math</li>
            <li>Re-route teams on active fire threat</li>
          </ul>
        </div>
      `,
      "memory-store": `
        <h4 style="color:#00f2fe">💾 Short-Term Memory & State</h4>
        <p>Tracks current drone positions, status (relay/scanning/idle), active fire front locations, and network signal parameters.</p>
        <div class="json-schema">
          <strong>State variables tracked:</strong>
          <pre style="font-size:9px; color:#8ab4f8; overflow:auto;">
DisasterSceneState = {
  commsStatus: "DOWN" | "RESTORED",
  victims: Array&lt;Victim&gt;,
  fireFronts: Array&lt;Fire&gt;,
  wind: { speed, direction }
}</pre>
        </div>
      `,
      "system-prompt": `
        <h4 style="color:#00f2fe">📜 System Instructions</h4>
        <p>Contains system prompt definitions, tool descriptions (schema parameters), and safety constraints (e.g. Ground Team must not approach closer than 100m to fire centroids).</p>
        <span class="badge">Constraint Level: Critical</span>
      `,
      "tool-thermal": `
        <h4 style="color:#7000ff">🛠️ scan_thermal_human_signature</h4>
        <p>Scans a selected spatial quadrant and checks for thermographic heat signatures conforming to human profiles.</p>
        <div class="json-schema">
          <strong>Schema Interface:</strong>
          <pre style="font-size:9px; color:#a78bfa; overflow:auto;">
Parameters: {
  area_quadrant: "A" | "B" | "C" | "D"
}
Returns: {
  success: boolean,
  signatures: Array&lt;{
    id: string,
    coordinate: {x, y},
    thermal_profile: {
      core_temperature_celsius: number,
      confidence_interval: number
    }
  }&gt;
}</pre>
        </div>
      `,
      "tool-relay": `
        <h4 style="color:#7000ff">🛠️ deploy_mesh_relay</h4>
        <p>Positions a communication relay drone at a high-altitude geometric point to establish line-of-sight signal mesh link between team and HQ.</p>
        <div class="json-schema">
          <strong>Schema Interface:</strong>
          <pre style="font-size:9px; color:#a78bfa; overflow:auto;">
Parameters: {
  uav_id: string,
  optimal_geo: { x, y, alt }
}
Returns: {
  success: boolean,
  mesh_network_metrics: {
    status: string,
    uplink_bandwidth_mbps: number,
    latency_ms: number
  }
}</pre>
        </div>
      `,
      "tool-fire": `
        <h4 style="color:#7000ff">🛠️ calculate_fire_vector</h4>
        <p>Calculates the rate of fire propagation and vectors by analyzing historical frames relative to real-time wind speed & directions.</p>
        <div class="json-schema">
          <strong>Schema Interface:</strong>
          <pre style="font-size:9px; color:#a78bfa; overflow:auto;">
Parameters: {
  historical_images: Array&lt;string&gt;,
  wind_data: { speed, direction }
}
Returns: {
  fire_fronts: Array&lt;{
    front_id: string,
    velocity_vector_mps: {x, y},
    absolute_velocity_mps: number
  }&gt;
}</pre>
        </div>
      `,
      "tool-atak": `
        <h4 style="color:#ff0844">🛠️ push_to_atak</h4>
        <p>Syncs calculated search and rescue path structures to Ground Team field terminals using Cursor-on-Target (CoT) protocols over the drone mesh network.</p>
        <div class="json-schema">
          <strong>Schema Interface:</strong>
          <pre style="font-size:9px; color:#fda085; overflow:auto;">
Parameters: {
  target_device: string,
  destination_coords: {x, y},
  safe_route_points: Array&lt;{x, y}&gt;
}</pre>
        </div>
      `,

      // Sequence
      "seq-event-1": `
        <h4 style="color:#ef4444">1. Ground Team Comms Failure</h4>
        <p>HQ loses heartbeat packets and location signals from Rescue Team Alpha in Quadrant A. An incident file is initialized and sent to the LLM orchestrator.</p>
      `,
      "seq-event-2": `
        <h4 style="color:#34d399">2. UAV-1 Mesh Deployment</h4>
        <p>Orchestrator detects network failure and invokes <code>deploy_mesh_relay</code>. UAV-1 flies to altitude coordinates above Area A. Mesh link goes online.</p>
      `,
      "seq-event-3": `
        <h4 style="color:#fbbf24">3. UAV-2 Thermal Scan</h4>
        <p>With data links restored, LLM orchestrator commands UAV-2 to sweep Quadrant A. Scanner returns two distinct heat signatures with coordinates.</p>
      `,
      "seq-event-4": `
        <h4 style="color:#f87171">4. Fire Vector Prediction</h4>
        <p>To plan a safe approach, the LLM analyzes environmental hazards by calling <code>calculate_fire_vector</code> with active wind sensor inputs.</p>
      `,
      "seq-event-5": `
        <h4 style="color:#60a5fa">5. ATAK Route Sync</h4>
        <p>The orchestrator runs path planning to bypass the fire corridor, generates a CoT package, and pushes it directly to the team's tablet screens.</p>
      `,

      // Tool Chain
      "tc-t1": `
        <h4 style="color:#a78bfa">Thermal Scan Output</h4>
        <p>Generates target coordinates: <code>{ x: 180, y: 220 }</code>.</p>
      `,
      "tc-t3": `
        <h4 style="color:#f472b6">Fire Propagation Output</h4>
        <p>Generates fire front position <code>{ x: 120, y: 320 }</code> and propagation velocity vector <code>{ x: 1.6, y: -1.6 }</code>.</p>
      `,
      "tc-brain": `
        <h4 style="color:#38bdf8">LLM Orchestration Layer</h4>
        <p>Fuses target coordinates and fire obstacles, calculates a safe vector route, and formats parameters for the ATAK deployment tool.</p>
      `,
      "tc-t4": `
        <h4 style="color:#34d399">ATAK Publishing Action</h4>
        <p>Pushes the coordinates and safe trajectory points to the team, resulting in safe physical rescue recovery.</p>
      `
    };

    if (details[key]) {
      panel.innerHTML = details[key];
    }
  }
}

if (typeof window !== 'undefined') {
  window.InteractiveInfographic = InteractiveInfographic;
}
