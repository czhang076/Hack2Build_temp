# AgentSeek Indexer

Event indexer for AgentSeek smart contracts using [Ponder](https://ponder.sh/). Provides a GraphQL API for querying indexed blockchain data.

## Overview

The indexer listens to events from all AgentSeek contracts deployed on Avalanche Fuji testnet:

- **AgentRegistry**: Agent registrations, stakes, verification, metadata updates
- **PaymentEscrow**: Payment lifecycle (created, completed, disputed)
- **ReputationOracle**: Score reports and aggregated reputation

## Prerequisites

- Node.js >= 18
- npm or pnpm

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# The GraphQL playground will be available at:
# http://localhost:42070/graphql
```

## Configuration

### Environment Variables

Create a `.env.local` file:

```bash
# RPC URL for Avalanche Fuji (optional - defaults to public RPC)
PONDER_RPC_URL_43113=https://api.avax-test.network/ext/bc/C/rpc
```

### Contract Addresses

The indexer is configured to index the following deployed contracts on Fuji:

| Contract | Address |
|----------|---------|
| AgentRegistry | `0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F` |
| PaymentEscrow | `0xB987D672d840C4b6E2B6346690bBd2755693e308` |
| ServiceAgreement | `0xb0Cbf96A75B004171277E05Cf622953AF0a578E6` |
| ReputationOracle | `0x115c61a7b089d62038c1830b3cBDAfd763C1136c` |

## GraphQL API

### Example Queries

**List all agents:**
```graphql
query {
  agents(orderBy: "registeredAt", orderDirection: "desc") {
    items {
      id
      tokenId
      name
      category
      owner
      stakedAmount
      reputationScore
      isVerified
    }
  }
}
```

**Get agent by ID:**
```graphql
query {
  agent(id: "1") {
    name
    category
    owner
    stakedAmount
    reputationScore
    stakeEvents {
      items {
        type
        amount
        timestamp
      }
    }
  }
}
```

**List payments:**
```graphql
query {
  payments(where: { status: "pending" }) {
    items {
      paymentId
      consumer
      agent
      amount
      deadline
      status
    }
  }
}
```

**Get reputation scores:**
```graphql
query {
  reputationScores {
    items {
      tokenId
      quality
      reliability
      speed
      value
      lastUpdated
    }
  }
}
```

**Global statistics:**
```graphql
query {
  stats(id: "global") {
    totalAgents
    totalStaked
    totalPayments
    totalPaymentVolume
    totalDisputes
    totalReputationReports
  }
}
```

**Stake events for an agent:**
```graphql
query {
  stakeEvents(
    where: { agentId: "1" }
    orderBy: "timestamp"
    orderDirection: "desc"
  ) {
    items {
      type
      amount
      staker
      timestamp
      txHash
    }
  }
}
```

## Schema

### Tables

| Table | Description |
|-------|-------------|
| `agent` | Registered AI agents with stake and reputation |
| `stakeEvent` | History of stake/unstake events |
| `payment` | Payment escrow records |
| `reputationScore` | Aggregated reputation per dimension |
| `scoreReport` | Individual reputation reports |
| `stats` | Global aggregate statistics |

## Development

```bash
# Run in development mode with hot reload
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Type check
pnpm typecheck
```

## Deployment

### Railway / Render

1. Push to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
CMD ["pnpm", "start"]
```

### Cloudflare Workers

Ponder can be deployed to Cloudflare Workers for edge performance. See [Ponder docs](https://ponder.sh/docs/production/deploy#cloudflare-workers).

## Architecture

```
indexer/
├── abis/           # Contract ABI definitions
│   ├── AgentRegistry.ts
│   ├── PaymentEscrow.ts
│   ├── ReputationOracle.ts
│   └── ServiceAgreement.ts
├── src/
│   └── index.ts    # Event handlers
├── ponder.config.ts  # Contract configs
├── ponder.schema.ts  # Database schema
└── package.json
```

## Integration with Frontend

The frontend can query the indexer's GraphQL API instead of making direct contract calls for read operations:

```typescript
// frontend/lib/indexer.ts
const INDEXER_URL = process.env.NEXT_PUBLIC_INDEXER_URL || 'http://localhost:42070';

export async function getAgents() {
  const res = await fetch(`${INDEXER_URL}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `
        query {
          agents(orderBy: "reputationScore", orderDirection: "desc") {
            items {
              id
              tokenId
              name
              category
              stakedAmount
              reputationScore
              isVerified
            }
          }
        }
      `,
    }),
  });
  const { data } = await res.json();
  return data.agents.items;
}
```

## License

MIT
