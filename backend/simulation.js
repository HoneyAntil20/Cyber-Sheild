const scenarios = [
    {
        id: 1,
        name: "New IoT Device Detected",
        description: "A new IoT device connects to the network. No historical behavior data is available.",
        steps: [
            { agent: "Perception Agent", message: "New MAC address detected on VLAN 2. Device type identified as 'Smart Plug' via OUI." },
            { agent: "Context Builder", message: "Device is unplaced, no historical baseline. Exposure level: Medium (Internal only)." },
            { agent: "Reasoning Agent (NetSage)", message: "Device is unknown. Probability of threat: Low. Decision: Preliminary Monitoring." },
            { agent: "Action Orchestrator", message: "Applying restrictive firewall profile. Enabling enhanced logging for 24h." }
        ],
        result: {
            confidence: "Low",
            actionsTaken: ["Create baseline signature", "Restrict to local VLAN", "Enable packet inspection"],
            actionsNotTaken: ["Isolation", "Port blocking"],
            reasoning: "New devices are treated as untrusted until a behavioral baseline is established. Minor restriction is preferred over total isolation."
        }
    },
    {
        id: 2,
        name: "Minor Behavioral Deviation",
        description: "An existing IoT device shows a slight deviation from its learned baseline behavior.",
        steps: [
            { agent: "Perception Agent", message: "Smart Camera #1 outbound traffic increased by 15%." },
            { agent: "Context Builder", message: "Baseline deviation score: 0.12. No decoy interaction. Time of day: Normal." },
            { agent: "Reasoning Agent (NetSage)", message: "Anomaly is within 2-sigma variance. Likely benign firmware update or noise." },
            { agent: "Action Orchestrator", message: "Tagged as 'Monitoring'. No immediate enforcement." }
        ],
        result: {
            confidence: "Low",
            actionsTaken: ["Logged event", "Updated risk score (+2)"],
            actionsNotTaken: ["Isolation", "Alerting user"],
            reasoning: "Minor fluctuations are common. Premature isolation causes user frustration. We wait for higher confidence or decoy triggers."
        }
    },
    {
        id: 3,
        name: "Unknown External Communication",
        description: "An IoT device communicates with an external IP address not associated with its vendor.",
        steps: [
            { agent: "Perception Agent", message: "Smart Bulb #1 connecting to 45.x.x.x (Non-vendor range)." },
            { agent: "Context Builder", message: "IP not in whitelist. Protocol: MQTT/TLS. Device risk score: 10." },
            { agent: "Reasoning Agent (NetSage)", message: "Suspicious activity. Intent unclear. Probing for command & control." },
            { agent: "Action Orchestrator", message: "Redirecting traffic through inspection proxy." }
        ],
        result: {
            confidence: "Medium",
            actionsTaken: ["Traffic redirection", "Bandwidth throttling", "Admin notification"],
            actionsNotTaken: ["Full isolation"],
            reasoning: "Communication with unknown IPs is a common indicator of compromise, but could be a new region-specific vendor server."
        }
    },
    {
        id: 4,
        name: "Decoy Device Interaction",
        description: "An external entity attempts to authenticate to a decoy IoT device using fake credentials.",
        steps: [
            { agent: "Perception Agent", message: "Login attempt on Decoy-Camera-01 (HoneyPot) from internal 192.168.1.102." },
            { agent: "Context Builder", message: "Decoy interaction confirmed. Level: Interactive. Origin: Smart Lock #1." },
            { agent: "Reasoning Agent (NetSage)", message: "HIGH CONFIDENCE MALICIOUS. Lateral movement detected." },
            { agent: "Action Orchestrator", message: "ISOLATING Smart Lock #1 immediately." }
        ],
        result: {
            confidence: "High",
            actionsTaken: ["Isolated Smart Lock #1", "Resetting all session tokens", "Alerting homeowner via GuardianMesh"],
            actionsNotTaken: ["Packet dropping (Preferred isolation)"],
            reasoning: "Decoy devices have zero legitimate uses. Any interaction is a hard signal of malicious intent or a compromised internal node."
        }
    },
    {
        id: 5,
        name: "Canary Token Triggered",
        description: "A canary token embedded within a decoy service is accessed.",
        steps: [
            { agent: "Perception Agent", message: "Canary Token 'Admin_Config.txt' accessed on FileServer-Decoy." },
            { agent: "Context Builder", message: "Token triggered. Metadata: Origin IP 103.x.x.x via VPN tunnel." },
            { agent: "Reasoning Agent (NetSage)", message: "Critical threat detected. Targeted data exfiltration attempt." },
            { agent: "Action Orchestrator", message: "Cutting VPN tunnel. Hard-closing all exposed ports." }
        ],
        result: {
            confidence: "High",
            actionsTaken: ["Closed VPN Gateway", "Port Shutdown", "Forensic log capture"],
            actionsNotTaken: ["System wipe"],
            reasoning: "Canary tokens are invisible files that report when opened. This confirms that the attacker has breached the network and is actively looking for high-value data."
        }
    },
    {
        id: 6,
        name: "Cross-Tenant Network Scanning",
        description: "A device from one tenant network attempts to scan or access another tenant network segment.",
        steps: [
            { agent: "Perception Agent", message: "Tenant A device (Smart Hub) scanning VLAN 50 (Tenant B)." },
            { agent: "Context Builder", message: "Direct policy violation. Cross-tenant isolation breach." },
            { agent: "Reasoning Agent (NetSage)", message: "Malicious intent: Reconnaissance. High risk to NeighborShield community." },
            { agent: "Action Orchestrator", message: "Reinforcing VLAN boundaries. Isolating probing device." }
        ],
        result: {
            confidence: "High",
            actionsTaken: ["Isolate probing device", "Notify NeighborShield Admin", "Audit VLAN tagging"],
            actionsNotTaken: ["Shared port shutdown"],
            reasoning: "In a multi-tenant environment, cross-segment scanning is never accidental. It indicates either a misconfiguration or a compromised device trying to pivot."
        }
    },
    {
        id: 7,
        name: "Community-Wide Pattern Detection",
        description: "GuardianMesh reports similar attack patterns detected across multiple homes.",
        steps: [
            { agent: "Perception Agent", message: "GuardianMesh broadcast: Pattern 'Z-Wave-probe' detected in 15 neighboring homes." },
            { agent: "Context Builder", message: "Local device 'Smart Hub' seeing similar traffic. Correlation: 98%." },
            { agent: "Reasoning Agent (NetSage)", message: "Pre-emptive response required. Botnet propagation suspected." },
            { agent: "Action Orchestrator", message: "Applying community-vulnerability patch across all 'Smart Hub' nodes." }
        ],
        result: {
            confidence: "Medium",
            actionsTaken: ["Apply community patch", "Restrict Z-Wave port", "Enable NeighborShield watch mode"],
            actionsNotTaken: ["Isolation (unless active breach confirmed locally)"],
            reasoning: "Community intelligence allows us to defend against attacks before they reach our specific network, but we avoid disruption without local proof."
        }
    },
    {
        id: 8,
        name: "User Inquiry",
        description: "A user asks: 'Why is this IoT device considered risky?'",
        steps: [
            { agent: "Perception Agent", message: "User query input via mobile app UI." },
            { agent: "Context Builder", message: "Identifying device: Smart Camera #2. Risks: No encryption, outdated firmware." },
            { agent: "Reasoning Agent (NetSage)", message: "Formulating response based on Risk Score 85. Focus on transparency." },
            { agent: "Action Orchestrator", message: "Sending push notification with plain-language explanation." }
        ],
        result: {
            confidence: "N/A",
            actionsTaken: ["Provided risk breakdown", "Suggested firmware update", "Offered isolation toggle"],
            actionsNotTaken: ["Automatic isolation"],
            reasoning: "The agent's role is also to educate. By explaining the 'why', we empower the user to make informed security decisions."
        }
    },
    {
        id: 9,
        name: "High Risk Without Active Attack",
        description: "A device has outdated firmware and exposed services but no active attack is detected.",
        steps: [
            { agent: "Perception Agent", message: "Routine scan: Smart Thermostat using Telnet (Insecure)." },
            { agent: "Context Builder", message: "Device vulnerability: CVE-2021-xxxx. Risk state: Critical. Traffic: Idle." },
            { agent: "Reasoning Agent (NetSage)", message: "Potential entry point. Passive threat. Action: Move-to-Decoy strategy." },
            { agent: "Action Orchestrator", message: "Setting up MTD (Moving Target Defense). Virtualizing device IP." }
        ],
        result: {
            confidence: "Low (Active)",
            actionsTaken: ["Enabled MTD", "Telnet port shadowing", "User notification"],
            actionsNotTaken: ["Disabling device"],
            reasoning: "Preventive security is better than reactive. We use MTD to hide the device's true signature from potential scanners without impacting its functionality."
        }
    },
    {
        id: 10,
        name: "Ambiguous Network Activity",
        description: "An anomaly is detected in network traffic, but no decoy interaction or canary token is triggered.",
        steps: [
            { agent: "Perception Agent", message: "Traffic entropy high on Smart Speaker. Pattern looks like encrypted tunnel." },
            { agent: "Context Builder", message: "Device: Smart Speaker #1. History: Stable. Confidence: Unclear." },
            { agent: "Reasoning Agent (NetSage)", message: "Ambiguous signal. Could be benign streaming or data exfiltration." },
            { agent: "Action Orchestrator", message: "Deploying targeted active probing to force a response from the device." }
        ],
        result: {
            confidence: "Medium",
            actionsTaken: ["Active probing", "Traffic sampling (1/100)", "Extended observation"],
            actionsNotTaken: ["Isolation"],
            reasoning: "When the intent is unclear and no decoys are hit, we use 'Active Probing' to gently force the device or attacker to reveal more metadata."
        }
    }
];

module.exports = {
    getScenarios: () => scenarios.map(s => ({ id: s.id, name: s.name, description: s.description })),
    getScenarioDetail: (id) => scenarios.find(s => s.id === parseInt(id))
};
