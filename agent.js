/**
 * Simulated LLM Agent controller for the Disaster Relief & Search-and-Rescue Orchestrator.
 * It simulates an LLM Harness executing standard agent loops (Thought, Call Tool, Observe).
 */

class AgentOrchestrator {
  constructor(updateCallback) {
    this.currentStep = 0;
    this.logs = [];
    this.isrunning = false;
    this.updateCallback = updateCallback; // UI update callback
    this.history = [];
  }

  reset() {
    this.currentStep = 0;
    this.logs = [];
    this.isrunning = false;
    this.history = [];
    DisasterSceneState.commsStatus = "DOWN";
    DisasterSceneState.meshRelayDeployed = false;
    DisasterSceneState.uavs["UAV-1"].x = 50;
    DisasterSceneState.uavs["UAV-1"].y = 50;
    DisasterSceneState.uavs["UAV-1"].status = "IDLE";
    DisasterSceneState.uavs["UAV-2"].x = 50;
    DisasterSceneState.uavs["UAV-2"].y = 50;
    DisasterSceneState.uavs["UAV-2"].status = "IDLE";
    DisasterSceneState.groundTeam.status = "ISOLATED";
    if (this.updateCallback) this.updateCallback();
  }

  logStep(stepNum, type, title, detail, code) {
    const entry = {
      stepNum,
      type, // 'thought', 'tool_call', 'tool_response', 'system_event', 'decision'
      title,
      detail,
      code: code ? JSON.stringify(code, null, 2) : null,
      timestamp: new Date().toLocaleTimeString()
    };
    this.logs.push(entry);
    this.history.push(entry);
    if (this.updateCallback) this.updateCallback(entry);
  }

  async runWorkflow() {
    if (this.isrunning) return;
    this.isrunning = true;
    this.reset();

    // System starts with alert
    this.logStep(
      0, 
      "system_event", 
      "🚨 INCOMING INCIDENT ALERT", 
      "Source: Ground HQ Command\nMessage: 'Rescue Team Alpha reports: Area A communications are completely down. Visual smoke detected. Two team members failed to report back at checkpoint Alpha-2. Requesting immediate drone-mesh setup and thermographic search.'",
      { area: "Quadrant A", status: "COMMS_DOWN", lost_members: 2 }
    );

    await this.delay(2000);

    // ==========================================
    // STEP 1: RESTORE COMMUNICATIONS
    // ==========================================
    this.logStep(
      1,
      "thought",
      "LLM Controller Reasoning - Step 1: Establish Communications",
      "The primary constraint is that communication is down in Quadrant A. If I send UAV-2 to search Quadrant A immediately, any scanned thermal signatures cannot be transmitted back to HQ because the ground-to-air link is offline.\n\n" +
      "Therefore, I must first establish a localized network mesh. I will command UAV-1 (which carries the mesh module) to deploy at a geometry optimal for connecting Ground HQ Base with Rescue Team Alpha's location. The optimal geometric center between HQ and the target search quadrant is computed to be at coordinate (200, 200) at an altitude of 150m for obstacle clearance."
    );

    await this.delay(3000);

    const uav1_target_geo = { x: 200, y: 200, alt: 150 };
    this.logStep(
      1,
      "tool_call",
      "Calling tool: deploy_mesh_relay",
      "Sending UAV-1 to high-altitude coordinates to establish communication links.",
      { uav_id: "UAV-1", optimal_geo: uav1_target_geo }
    );

    // Trigger visual move in simulator
    this.animateUAV("UAV-1", uav1_target_geo.x, uav1_target_geo.y, 2000);
    await this.delay(2200);

    const relayResult = deploy_mesh_relay("UAV-1", uav1_target_geo);
    this.logStep(
      1,
      "tool_response",
      "Tool Response: deploy_mesh_relay",
      "Mesh relay network established successfully. Bandwidth is 184.5 Mbps. Ground-to-air link is now online.",
      relayResult
    );

    // UI State Update
    DisasterSceneState.commsStatus = "RESTORED";
    DisasterSceneState.groundTeam.status = "CONNECTED";
    if (this.updateCallback) this.updateCallback();

    await this.delay(3000);

    // ==========================================
    // STEP 2: THERMAL GRID SEARCH
    // ==========================================
    this.logStep(
      2,
      "thought",
      "LLM Controller Reasoning - Step 2: Thermal Search for Victims",
      "Communications are now online. Ground HQ can now receive real-time streams from sensors. " +
      "I will now orchestrate UAV-2 (thermal scanner) to conduct a raster grid sweep across Quadrant A (where the survivors were last reported lost) to find their infrared body signatures."
    );

    await this.delay(3000);

    this.logStep(
      2,
      "tool_call",
      "Calling tool: scan_thermal_human_signature",
      "Commanding UAV-2 sensor drone to sweep Quadrant A coordinates.",
      { area_quadrant: "A" }
    );

    // Trigger visual move for UAV-2 searching Quadrant A
    this.animateUAV("UAV-2", 200, 200, 1500);
    await this.delay(1600);
    this.animateUAV("UAV-2", 300, 200, 1000);
    await this.delay(1100);
    this.animateUAV("UAV-2", 200, 300, 1000);
    await this.delay(1100);

    const searchResult = scan_thermal_human_signature("A");
    this.logStep(
      2,
      "tool_response",
      "Tool Response: scan_thermal_human_signature",
      `Thermal scanner successfully localized ${searchResult.detections_found} survivors in Quadrant A. Coordinates and body heat anomalies confirmed.`,
      searchResult
    );

    // Mark victims as visually detected in simulation
    if (this.updateCallback) this.updateCallback();
    await this.delay(3000);

    // ==========================================
    // STEP 3: FIRE VECTOR CALCULATION
    // ==========================================
    this.logStep(
      3,
      "thought",
      "LLM Controller Reasoning - Step 3: Assess Environmental Threats",
      "We have localized the survivors at coordinates (180, 220) and (230, 190). However, there is an active forest/structure fire nearby. " +
      "Before dispatching Ground Rescue Team Alpha to retrieve them, I must evaluate the fire propagation vector to ensure the rescue route does not intersect the fire front.\n\n" +
      "I will query historical thermographic imaging comparisons and cross-reference them with current wind sensor data (Speed: 8.5m/s, Heading: 45° Northeast) to predict the fire's speed and heading."
    );

    await this.delay(3500);

    const windData = { speed: 8.5, direction: 45 };
    this.logStep(
      3,
      "tool_call",
      "Calling tool: calculate_fire_vector",
      "Calculating fire spread direction and rates using satellite imagery diffs and anemometer telemetry.",
      { historical_images: ["ir_t_minus_10.png", "ir_t_minus_00.png"], wind_data: windData }
    );

    await this.delay(2000);

    const fireResult = calculate_fire_vector(["ir_t_minus_10.png", "ir_t_minus_00.png"], windData);
    this.logStep(
      3,
      "tool_response",
      "Tool Response: calculate_fire_vector",
      "Fire propagation vector model generated. Fire is spreading Northeast (heading 45 degrees) at 2.37 m/s. High danger zone identified south of the victim coordinates.",
      fireResult
    );

    if (this.updateCallback) this.updateCallback();
    await this.delay(3000);

    // ==========================================
    // STEP 4: ROUTE DECISION & ATAK PUSH
    // ==========================================
    this.logStep(
      4,
      "thought",
      "LLM Controller Reasoning - Step 4: Route Decision & ATAK Dispatch",
      "Based on the tool outputs:\n" +
      "1. Victims are at (180, 220) [VIC-01] and (230, 190) [VIC-02].\n" +
      "2. Fire fronts are centered at (100, 350) and (120, 320), moving Northeast (direction of victims).\n" +
      "3. Current Ground Team Alpha position is (50, 150).\n\n" +
      "If the Ground Team takes a direct straight-line path from (50, 150) to (180, 220), they will pass dangerously close to the advancing fire front. " +
      "I will compute an optimized path that circles north of the fire front (via coordinate points: 50,150 -> 100,100 -> 180,130 -> 180,220). This route keeps a safe margin of > 150m from the fire vector prediction.\n\n" +
      "I will now push this rescue corridor and coordinate telemetry to the Ground Team's ATAK terminal via the active UAV-1 WiFi Mesh."
    );

    await this.delay(4000);

    const safeRoute = [
      { x: 50, y: 150 },
      { x: 100, y: 100 },
      { x: 180, y: 130 },
      { x: 180, y: 220 }
    ];

    this.logStep(
      4,
      "tool_call",
      "Calling tool: push_to_atak",
      "Pushing Cursor-on-Target (CoT) tactical package containing rescue pathway and victim coordinates.",
      { target_device: "Rescue_Team_Alpha", destination_coords: { x: 180, y: 220 }, safe_route_points: safeRoute }
    );

    await this.delay(1500);

    const pushResult = push_to_atak("Rescue_Team_Alpha", { x: 180, y: 220 }, safeRoute);
    this.logStep(
      4,
      "tool_response",
      "Tool Response: push_to_atak",
      "ATAK sync successful. Data package loaded on Ground Team Alpha tablets. Team has commenced search route.",
      pushResult
    );

    // Mark simulation status as "RESCUING"
    DisasterSceneState.groundTeam.status = "RESCUING";
    DisasterSceneState.groundTeam.route = safeRoute;
    if (this.updateCallback) this.updateCallback();

    // Animate Ground Team traversing the path
    for (let pt of safeRoute) {
      await this.animateGroundTeam(pt.x, pt.y, 800);
    }

    DisasterSceneState.groundTeam.status = "SUCCESS";
    this.logStep(
      4,
      "system_event",
      "✅ MISSION ACCOMPLISHED",
      "Ground Team Alpha has reached the victim location using the designated fire-evading corridor. Both survivors recovered. Drone fleet returning to base.",
      { survivors_rescued: 2, mission_duration_seconds: 480 }
    );

    this.isrunning = false;
    if (this.updateCallback) this.updateCallback();
  }

  // Helpers for simulated delays and animations
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  animateUAV(uavId, targetX, targetY, duration) {
    const uav = DisasterSceneState.uavs[uavId];
    const startX = uav.x;
    const startY = uav.y;
    const startTime = performance.now();

    const animate = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const t = progress * (2 - progress);

      uav.x = Math.round(startX + (targetX - startX) * t);
      uav.y = Math.round(startY + (targetY - startY) * t);

      if (this.updateCallback) this.updateCallback();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }

  animateGroundTeam(targetX, targetY, duration) {
    return new Promise(resolve => {
      const team = DisasterSceneState.groundTeam;
      const startX = team.x;
      const startY = team.y;
      const startTime = performance.now();

      const animate = (time) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        team.x = Math.round(startX + (targetX - startX) * progress);
        team.y = Math.round(startY + (targetY - startY) * progress);

        if (this.updateCallback) this.updateCallback();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(animate);
    });
  }
}

if (typeof window !== 'undefined') {
  window.AgentOrchestrator = AgentOrchestrator;
}
