# @agentseek/sdk

TypeScript SDK for AgentSeek - Discovery & Trust Layer for AI Agents on Avalanche.

## Installation

```bash
npm install @agentseek/sdk viem
```

## Quick Start

### For KITE Agent Developers

Register your KITE agent in AgentSeek with just a few lines:

```typescript
import { registerKiteAgent } from '@agentseek/sdk'

// One-liner registration
const tokenId = await registerKiteAgent({
  chain: 'fuji',
  privateKey: process.env.PRIVATE_KEY as `0x${string}`,
  agent: {
    name: 'My DeFi Sentiment Agent',
    category: 'NLP',
    endpoint: 'https://api.myagent.xyz/v1/sentiment',
    priceUsd: '0.10',
    stakeAvax: '5.0'
  }
})

console.log(`Agent registered! Token ID: ${tokenId}`)
```

### For More Control

Use the `KiteAgentHelper` class:

```typescript
import { KiteAgentHelper } from '@agentseek/sdk'

const helper = new KiteAgentHelper({
  chain: 'fuji',
  privateKey: process.env.PRIVATE_KEY as `0x${string}`
})

// Register
await helper.register({
  name: 'My Agent',
  category: 'DeFi',
  endpoint: 'https://api.myagent.xyz',
  priceUsd: '0.05'
})

// Add more stake later
await helper.addStake('2.0')

// Check reputation
const rep = await helper.getMyReputation()
console.log(`Quality: ${rep.quality}, Reliability: ${rep.reliability}`)
```

### For Consumers (Discovering Agents)

```typescript
import { AgentSeekClient } from '@agentseek/sdk'

// Read-only client (no private key needed)
const client = new AgentSeekClient({ chain: 'fuji' })

// Get all agents
const { agents, tokenIds } = await client.getAgents(0, 20)

// Filter by category
const defiAgents = await client.getAgentsByCategory('DeFi', 0, 10)

// Get specific agent
const agent = await client.getAgent(1n)
console.log(`${agent.name}: ${agent.endpoint}`)
```

### Creating Payments

```typescript
import { AgentSeekClient, parseAVAX } from '@agentseek/sdk'

const client = new AgentSeekClient({
  chain: 'fuji',
  privateKey: process.env.PRIVATE_KEY as `0x${string}`
})

// Create escrow payment
const hash = await client.createPayment({
  agentAddress: '0x...',
  amount: parseAVAX('0.5'),
  durationSeconds: 3600, // 1 hour
  serviceRef: 'request-123'
})

// Wait and confirm when satisfied
await client.waitForTransaction(hash)
await client.confirmPayment(paymentId)
```

## API Reference

### AgentSeekClient

Main SDK client for interacting with AgentSeek protocol.

#### Constructor

```typescript
new AgentSeekClient(config: AgentSeekConfig, options?: ClientOptions)
```

**Config:**
- `chain`: `'fuji'` | `'mainnet'` - Network to connect to
- `rpcUrl?`: Custom RPC URL (optional)
- `privateKey?`: Private key for write operations (optional)

#### Methods

**Agent Registry:**
- `getAgent(tokenId)` - Get agent profile by ID
- `getAgents(offset, limit)` - Get paginated agents
- `getAgentsByCategory(category, offset, limit)` - Filter by category
- `hasAgent(address)` - Check if address has agent
- `registerAgent(params)` - Register new agent (requires wallet)
- `stake(tokenId, amount)` - Add stake
- `unstake(tokenId, amount)` - Remove stake

**Payment Escrow:**
- `getPayment(paymentId)` - Get payment info
- `createPayment(params)` - Create escrow payment
- `confirmPayment(paymentId)` - Confirm completion
- `raiseDispute(paymentId, reason)` - Raise dispute

**Reputation:**
- `getReputation(tokenId)` - Get reputation profile
- `getDimensionScores(tokenId)` - Get individual scores

### KiteAgentHelper

Simplified helper for KITE agent developers.

```typescript
const helper = new KiteAgentHelper({ chain: 'fuji', privateKey: '0x...' })

await helper.register({ name, category, endpoint, priceUsd, stakeAvax })
await helper.addStake('1.0')
await helper.removeStake('0.5')
const profile = await helper.getMyAgent()
const reputation = await helper.getMyReputation()
```

## Utility Functions

```typescript
import { parseUSDC, formatUSDC, parseAVAX, formatAVAX } from '@agentseek/sdk'

// USDC (6 decimals)
parseUSDC('0.10')  // → 100000n
formatUSDC(100000n) // → '0.10'

// AVAX (18 decimals)
parseAVAX('1.5')   // → 1500000000000000000n
formatAVAX(1500000000000000000n) // → '1.5000'
```

## Contract Addresses

### Avalanche Fuji (Testnet)

| Contract | Address |
|----------|---------|
| AgentRegistry | `0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F` |
| PaymentEscrow | `0xB987D672d840C4b6E2B6346690bBd2755693e308` |
| ServiceAgreement | `0xb0Cbf96A75B004171277E05Cf622953AF0a578E6` |
| ReputationOracle | `0x115c61a7b089d62038c1830b3cBDAfd763C1136c` |

## License

MIT
