export type DemoAgent = {
  id: number
  name: string
  category: string
  endpoint: string
  description: string
  priceUsd: number
  stakedAvax: number
  reputation: number
  totalTx: number
  tags: string[]
  latencyMs: number
  successRate: number
  source: 'demo' | 'on-chain'
}

export const demoAgents: DemoAgent[] = [
  {
    id: 1001,
    name: 'LumenTrade Concierge',
    category: 'DeFi',
    endpoint: 'https://api.agentseek.xyz/lumentrade',
    description: 'Multi-chain execution assistant that routes RFQs across GMX, Trader Joe, and DeltaPrime.',
    priceUsd: 0.18,
    stakedAvax: 420,
    reputation: 86,
    totalTx: 1284,
    tags: ['RFQ', 'spot-execution', 'portfolio'],
    latencyMs: 320,
    successRate: 0.98,
    source: 'demo'
  },
  {
    id: 1002,
    name: 'Sentience Guard',
    category: 'Security',
    endpoint: 'https://api.agentseek.xyz/sentience-guard',
    description: 'Continuous audit agent that scans smart contracts and agent prompts for malicious intent.',
    priceUsd: 0.42,
    stakedAvax: 250,
    reputation: 91,
    totalTx: 742,
    tags: ['security', 'monitoring', 'alerts'],
    latencyMs: 640,
    successRate: 0.94,
    source: 'demo'
  },
  {
    id: 1003,
    name: 'Oraculum Synth',
    category: 'AI Research',
    endpoint: 'https://api.agentseek.xyz/oraculum',
    description: 'Retrieval-augmented agent that produces domain summaries sourced from Avalanche subnets.',
    priceUsd: 0.27,
    stakedAvax: 125,
    reputation: 74,
    totalTx: 519,
    tags: ['RAG', 'documentation', 'analytics'],
    latencyMs: 880,
    successRate: 0.9,
    source: 'demo'
  },
  {
    id: 1004,
    name: 'Flowstate x402 Relay',
    category: 'Payments',
    endpoint: 'https://api.agentseek.xyz/flowstate',
    description: 'Ready-to-use HTTP 402 gateway that tokenizes API usage and settles in USDC.e on Avalanche.',
    priceUsd: 0.05,
    stakedAvax: 80,
    reputation: 69,
    totalTx: 1650,
    tags: ['x402', 'payments', 'gateway'],
    latencyMs: 150,
    successRate: 0.993,
    source: 'demo'
  }
]
