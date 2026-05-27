/**
 * Core tools implementation for the Disaster Relief & Search-and-Rescue Orchestrator simulation.
 * These functions simulate tool calls triggered by the LLM system controller.
 */

// Simulated database/state for the disaster scene
const DisasterSceneState = {
  activeIncident: false,
  meshRelayDeployed: false,
  commsStatus: "DOWN", // "DOWN", "DEGRADED", "RESTORED"
  uavs: {
    "UAV-1": { id: "UAV-1", role: "Mesh Relay", x: 50, y: 50, alt: 0, status: "IDLE" },
    "UAV-2": { id: "UAV-2", role: "Thermal Searcher", x: 50, y: 50, alt: 0, status: "IDLE" }
  },
  victims: [
    { id: "VIC-01", x: 180, y: 220, temp: 36.8, confidence: 0.94, status: "FOUND", description: "Heat signature matching human profile, trapped under light masonry. Shallow respiration detected." },
    { id: "VIC-02", x: 230, y: 190, temp: 35.9, confidence: 0.88, status: "FOUND", description: "Faint heat source beneath concrete slab. Micro-movement detected." }
  ],
  fireFronts: [
    { x: 100, y: 350, size: 60 },
    { x: 120, y: 320, size: 40 }
  ],
  wind: { speed: 8.5, direction: 45 }, // speed in m/s, direction in degrees (45 = NE)
  groundTeam: { x: 50, y: 150, status: "ISOLATED" } // Ground team starts isolated (no comms)
};

/**
 * Tool 1: Scan area using thermal imaging to detect human heat signatures.
 * @param {string} area_quadrant - The quadrant to scan (e.g. "A", "B", "C", "D")
 */
function scan_thermal_human_signature(area_quadrant) {
  console.log(`[TOOL CALL] scan_thermal_human_signature(area_quadrant: "${area_quadrant}")`);
  
  if (DisasterSceneState.commsStatus === "DOWN" && area_quadrant === "A") {
    return {
      success: false,
      error: "LINK_FAILURE",
      message: "Cannot transmit thermal sensor data from Quadrant A. Telemetry link is offline due to ground-to-air communications blackout."
    };
  }

  // Define coordinate boundaries for quadrants
  // Map dimensions are assumed to be 400x400
  // Quadrant A: Top-Right (200-400, 0-200) - where the incident is concentrated
  // Quadrant B: Top-Left (0-200, 0-200)
  // Quadrant C: Bottom-Left (0-200, 200-400)
  // Quadrant D: Bottom-Right (200-400, 200-400)
  let xMin, xMax, yMin, yMax;
  if (area_quadrant === "A") {
    xMin = 150; xMax = 350; yMin = 150; yMax = 350;
  } else if (area_quadrant === "B") {
    xMin = 0; xMax = 150; yMin = 0; yMax = 150;
  } else if (area_quadrant === "C") {
    xMin = 0; xMax = 150; yMin = 150; yMax = 350;
  } else {
    xMin = 150; xMax = 350; yMin = 0; yMax = 150;
  }

  // Filter victims located within the quadrant boundaries
  const detected = DisasterSceneState.victims.filter(v => 
    v.x >= xMin && v.x <= xMax && v.y >= yMin && v.y <= yMax
  );

  return {
    success: true,
    timestamp: new Date().toISOString(),
    scan_area: area_quadrant,
    bounding_box: { xMin, xMax, yMin, yMax },
    detections_found: detected.length,
    signatures: detected.map(v => ({
      id: v.id,
      coordinate: { x: v.x, y: v.y },
      thermal_profile: {
        core_temperature_celsius: v.temp,
        confidence_interval: v.confidence,
        thermal_anomaly_type: "Human Body Signature"
      },
      environment_notes: v.description
    }))
  };
}

/**
 * Tool 2: Deploy communication relay drone to specific coordinates to establish mesh.
 * @param {string} uav_id - ID of the UAV to deploy (e.g. "UAV-1")
 * @param {object} optimal_geo - Target coordinates {x, y, alt}
 */
function deploy_mesh_relay(uav_id, optimal_geo) {
  console.log(`[TOOL CALL] deploy_mesh_relay(uav_id: "${uav_id}", optimal_geo: ${JSON.stringify(optimal_geo)})`);
  
  if (!DisasterSceneState.uavs[uav_id]) {
    return {
      success: false,
      error: "INVALID_UAV_ID",
      message: `UAV with ID "${uav_id}" does not exist in command registry.`
    };
  }

  // Move UAV
  DisasterSceneState.uavs[uav_id].x = optimal_geo.x;
  DisasterSceneState.uavs[uav_id].y = optimal_geo.y;
  DisasterSceneState.uavs[uav_id].alt = optimal_geo.alt || 120;
  DisasterSceneState.uavs[uav_id].status = "RELAYING";

  // Re-establish communication
  DisasterSceneState.meshRelayDeployed = true;
  DisasterSceneState.commsStatus = "RESTORED";

  return {
    success: true,
    uav_id: uav_id,
    deployment_coordinates: optimal_geo,
    mesh_network_metrics: {
      status: "OPERATIONAL",
      uplink_bandwidth_mbps: 184.5,
      downlink_bandwidth_mbps: 162.2,
      latency_ms: 14.2,
      jitter_ms: 2.1,
      packet_loss_percent: 0.04
    },
    coverage_envelope: {
      radius_meters: 650,
      center_geo: { x: optimal_geo.x, y: optimal_geo.y },
      connected_nodes: ["Ground_HQ_Base", "Rescue_Team_Alpha", "UAV-2_Sensor_Node"]
    }
  };
}

/**
 * Tool 3: Predict fire propagation direction and speed.
 * @param {array} historical_images - Array of simulated image IDs/timestamps
 * @param {object} wind_data - Current wind parameters { speed: m/s, direction: degrees }
 */
function calculate_fire_vector(historical_images, wind_data) {
  console.log(`[TOOL CALL] calculate_fire_vector(...)`);
  
  const windDirRad = (wind_data.direction * Math.PI) / 180;
  
  // Calculate propagation speed based on wind speed.
  // Base speed: 0.5 m/s. Wind speed multiplier: 0.2 per m/s of wind.
  const baseSpreadRate = 0.5;
  const windFactor = wind_data.speed * 0.22;
  const spreadRateMps = baseSpreadRate + windFactor;

  // Vector calculation (X points East, Y points South on canvas, but let's map direction:
  // 0 = North (dy = -1), 90 = East (dx = 1), 180 = South (dy = 1), 270 = West (dx = -1)
  const dx = Math.sin(windDirRad);
  const dy = -Math.cos(windDirRad);

  const fireVectors = DisasterSceneState.fireFronts.map((front, index) => {
    // Fire vectors are computed from historical hotspots
    return {
      front_id: `FIRE-FRONT-0${index + 1}`,
      centroid: { x: front.x, y: front.y },
      velocity_vector_mps: {
        x: Number((dx * spreadRateMps).toFixed(2)),
        y: Number((dy * spreadRateMps).toFixed(2))
      },
      absolute_velocity_mps: Number(spreadRateMps.toFixed(2)),
      estimated_heading_degrees: wind_data.direction,
      combustion_intensity_index: 8.5,
      impact_zones: [
        { quadrant: "A", time_to_impact_minutes: 0 },
        { quadrant: "D", time_to_impact_minutes: 18.5 }
      ]
    };
  });

  return {
    success: true,
    propagation_model: "FARSITE-Sim-Lightweight",
    wind_conditions: wind_data,
    fire_fronts: fireVectors,
    prediction_validity_seconds: 900
  };
}

/**
 * Supplemental Tool: Push mission parameters, victims coordinates, and safe paths to ATAK.
 * @param {object} target_device - E.g. "Rescue_Team_Alpha"
 * @param {object} destination_coords - Trapped victims' coordinate
 * @param {array} safe_route_points - Calculated path coordinates
 */
function push_to_atak(target_device, destination_coords, safe_route_points) {
  console.log(`[TOOL CALL] push_to_atak(target_device: "${target_device}", destination: ${JSON.stringify(destination_coords)})`);

  return {
    success: true,
    timestamp: new Date().toISOString(),
    delivery_status: "SUCCESS",
    target_device: target_device,
    payload_type: "CoT_Event", // Cursor-on-Target XML representation
    cot_details: {
      uid: "Rescue_Route_Alpha_01",
      type: "u-r-g-r", // Rescue route type
      callsign: "RESCUE_ROUTE_ALPHA",
      victim_marker: {
        uid: "Thermal_Anomaly_VIC_01",
        coords: destination_coords,
        label: "VICTIM_LOCATED"
      },
      route_points_count: safe_route_points.length,
      route: safe_route_points
    }
  };
}

// Export functions to global scope for browser simulation use
if (typeof window !== 'undefined') {
  window.DisasterSceneState = DisasterSceneState;
  window.scan_thermal_human_signature = scan_thermal_human_signature;
  window.deploy_mesh_relay = deploy_mesh_relay;
  window.calculate_fire_vector = calculate_fire_vector;
  window.push_to_atak = push_to_atak;
}
