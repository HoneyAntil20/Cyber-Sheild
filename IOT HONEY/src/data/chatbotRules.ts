export interface SystemData {
  totalDevices: number;
  onlineDevices: number;
  threatsDetected: number;
  criticalThreats: number;
  aiStatus: string;
}

export interface ChatRule {
  keywords: string[];
  response: string | ((input: string, data?: SystemData) => string);
  category?: string;
}

export const chatbotRules: ChatRule[] = [
  {
    keywords: ['hello', 'hi', 'hey', 'greetings', 'morning', 'evening'],
    response: 'Hello! I am your V-IOT SHIELD advanced assistant. I can help you with device status, network security, and AI anomaly detection. What would you like to know?',
  },
  {
    keywords: ['how many devices', 'device count', 'total devices', 'number of devices'],
    response: (input, data) => {
      if (data) return `There are currently ${data.totalDevices} active devices connected to your network: ${data.onlineDevices} are online and operational.`;
      return 'There are currently 12 active devices connected to your network.';
    },
    category: 'devices'
  },
  {
    keywords: ['device', 'status', 'connected', 'online', 'offline', 'active'],
    response: (input, data) => {
      if (data) {
        const offline = data.totalDevices - data.onlineDevices;
        if (input.includes('offline') || input.includes('standby')) 
          return `${offline} devices are currently in standby/offline mode.`;
        return `Your device status is stable. ${data.onlineDevices} devices are online and fully operational.`;
      }
      return 'Your device status is stable. 10 devices are online and fully operational.';
    },
    category: 'devices'
  },
  {
    keywords: ['alert', 'security', 'threat', 'danger', 'warning', 'suspicious', 'attack'],
    response: (input, data) => {
      if (data) return `I've detected ${data.threatsDetected} security alerts. ${data.criticalThreats} are flagged as high severity. Please review the Alerts section.`;
      return 'I\'ve detected several minor alerts in the last 24 hours. Review the "Alerts" section for details.';
    },
    category: 'security'
  },
  {
    keywords: ['network', 'traffic', 'speed', 'bandwidth', 'load', 'performance', 'usage'],
    response: 'Current network load is at 45%. Upload speed is 250Mbps and Download is 850Mbps. Traffic is routing normally through the main gateway.',
    category: 'network'
  },
  {
    keywords: ['ai', 'detection', 'anomalies', 'intelligence', 'pattern', 'algorithm'],
    response: (input, data) => {
      if (data) return `Our AI model is running at 99.4% accuracy. Current threat level is ${data.aiStatus}. No critical anomalies in the last hour.`;
      return 'Our AI model is running at 99.4% accuracy. No critical anomalies detected.';
    },
    category: 'ai'
  },
  {
    keywords: ['who are you', 'what are you', 'your name', 'identity', 'bot'],
    response: 'I am the V-IOT SHIELD Intelligence Unit (V-IU), a rule-based AI designed to monitor, analyze, and protect your IoT ecosystem.',
  },
  {
    keywords: ['help', 'options', 'commands', 'what can you do', 'menu'],
    response: 'I can provide data on: \n1. Total device count and status\n2. Security threats and recent alerts\n3. Network performance and load\n4. AI detection accuracy\nHow can I assist?',
  },
  {
    keywords: ['thanks', 'thank you', 'ok', 'good', 'cool'],
    response: 'You\'re welcome! I\'m here to keep your network secure. Anything else?',
  }
];

export const getBotResponse = (input: string, data?: SystemData): string => {
  const lowercaseInput = input.toLowerCase().trim();
  
  if (!lowercaseInput) return "System standby. Waiting for administrator input.";

  let bestMatch: ChatRule | null = null;
  let maxHits = 0;

  for (const rule of chatbotRules) {
    if (rule.keywords.some(k => lowercaseInput === k)) {
      bestMatch = rule;
      break; 
    }

    const hits = rule.keywords.filter(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(lowercaseInput);
    }).length;

    if (hits > maxHits) {
      maxHits = hits;
      bestMatch = rule;
    }
  }

  if (bestMatch) {
    if (typeof bestMatch.response === 'function') {
      return bestMatch.response(lowercaseInput, data);
    }
    return bestMatch.response;
  }
  
  return "I'm analyzing your request... I don't have a specific protocol for that query yet. Please try rephrasing or ask about 'security status', 'active devices', or 'network load'.";
};
