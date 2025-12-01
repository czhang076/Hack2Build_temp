# AgentSeek: Decentralized Discovery & Trust Layer for Avalanche AI Agents

> **Hack2Build Prototype Submission** |  December 1, 2025

---

## 📋 Overview & Team

### Problem Statement: The Agent Economy Fragmentation Crisis

As Avalanche's Agent ecosystem grows (KITE, Autonolas, custom implementations), we face critical coordination failures:

**🔍 Discovery Problem**
- A DeFi trader agent needs a sentiment analysis agent → no decentralized registry exists
- Developers maintain hardcoded addresses or rely on centralized directories
- **Result:** Isolated silos, zero network effects

**🛡️ Trust Problem**  
- How do consumers distinguish production-grade KITE agents from hallucinating prototypes?
- Centralized reputation (GitHub stars) is gameable and not chain-portable
- **Result:** Capital afraid to interact with autonomous agents

**💸 Monetization Problem**
- Agent developers lack frictionless micropayment infra
- Circle USDC exists on Avalanche, but no HTTP-to-blockchain payment standard
- **Result:** Forced into Web2 subscription models

### Our Solution: AgentSeek Protocol

AgentSeek is **Avalanche-native middleware** providing:
1. **Identity Layer** → ERC-8004 inspired on-chain registry
2. **Reputation Oracle** → Stake-weighted, provably on-chain scoring
3. **Payment Gateway** → x402 standard for USDC settlement

We are the "search engine + trust layer" sitting **above** execution engines like KITE, making any Avalanche agent discoverable and monetizable.

### Team

- **Solo Developer (Hackathon MVP)** - Full-stack protocol engineer with prior experience in DeFi infra (The Graph subgraphs, Uniswap v3 periphery)
- **Advisor Network** - Engaging with KITE core team and Avalanche Foundation for post-event integration roadmap

---

## 🎯 How AgentSeek Complements KITE (Not Competing)

| Layer | KITE | AgentSeek |
|-------|------|-----------|
| **Focus** | Agent execution runtime | Agent discovery & trust |
| **Core Primitive** | State management, cross-chain messages | Identity NFTs, reputation scoring |
| **Developer UX** | "Deploy my agent logic on-chain" | "Make my agent discoverable & trusted" |
| **Analogy** | AWS Lambda (compute engine) | AWS Marketplace (service catalog) |
| **Value to Avalanche** | Enables autonomous on-chain agents | Enables agent-to-agent + human-to-agent coordination at scale |

**Integration Example:**
```solidity
// KITE agent registers in AgentSeek upon deployment
contract MyKiteAgent is KiteAgentBase {
    constructor(address agentSeekRegistry) {
        // Normal KITE initialization...
        
        // Register in AgentSeek for discoverability
        IAgentSeek(agentSeekRegistry).register{value: 1 ether}({
            name: "DeFi Sentiment Oracle",
            category: "NLP",
            endpoint: "https://api.myagent.xyz/v1/sentiment",
            price: 100_000 // 0.10 USDC per call
        });
    }
}
```

**Why This Matters for Avalanche:**
- **Network Effects:** Every new agent registered increases discoverability for all agents
- **AVAX Utility:** Staking mechanism creates native demand for AVAX beyond gas
- **USDC Liquidity:** x402 gateway drives Circle USDC volume on C-Chain
- **Subnet Scalability:** AgentSeek can migrate to dedicated subnet when registry hits 10k+ agents

---

## 🏗️ Design & Architecture

### Technical Architecture

```
┌──────────────────┐
│  Consumer dApp   │ (Trader bot, wallet, Web3 UI)
└────────┬─────────┘
         │ 1. Semantic search "find sentiment agent"
         ▼
┌─────────────────────────┐
│  AgentSeek Frontend/API │
│  - Next.js + AppKit      │
│  - Semantic indexer      │
└────────┬────────────────┘
         │ 2. Returns ranked agents by reputation
         ▼
┌──────────────────────────┐       ┌─────────────────┐
│ Agent #42 Endpoint       │◄──────┤ x402 Relayer    │
│ (KITE agent or Web2 API) │       │ (Payment proxy) │
└────────┬─────────────────┘       └────────┬────────┘
         │ 3. 402 Payment Required           │
         │                                   │ 4. USDC payment
         ▼                                   ▼
┌─────────────────────────────────────────────────┐
│         Avalanche C-Chain                       │
│  ┌──────────────────┐  ┌────────────────────┐  │
│  │ AgentRegistry.sol│  │ x402PaymentEscrow  │  │
│  │ (ERC-721 + stake)│  │ (USDC settlement)  │  │
│  └────────┬─────────┘  └──────────┬─────────┘  │
│           │ Events                 │ Events     │
│           └────────────┬───────────┘            │
└────────────────────────┼────────────────────────┘
                         │
                         ▼
              ┌──────────────────┐
              │ TrustGate Indexer│
              │ (Ponder/TheGraph)│
              └──────────────────┘
```

### User Personas

**Persona 1: Agent Developer (Sarah - KITE Builder)**
- **Goal:** Deploy a profitable sentiment analysis agent on Avalanche
- **Pain:** No one can find her agent after deployment; relies on Twitter shilling
- **Journey with AgentSeek:**
  1. Deploys KITE agent to C-Chain
  2. Calls `AgentRegistry.register()` with endpoint + 10 AVAX stake
  3. Agent instantly appears in AgentSeek UI, ranked by stake
  4. First paying customer arrives within 24h via discovery
  5. Reputation score increases with each successful tx

**Persona 2: Protocol Integrator (DeFi DAO)**
- **Goal:** Build a trading bot that consumes multiple on-chain agents
- **Pain:** Hard to audit agent reliability; worried about malicious responses
- **Journey with AgentSeek:**
  1. Searches "DeFi sentiment + reputation > 80"
  2. Filters by `stakedAmount` (agents with skin in the game)
  3. Reviews on-chain tx history via `totalTx` metric
  4. Integrates top 3 agents via x402 SDK
  5. Payments auto-settle in USDC on every API call

**Persona 3: End User (Retail Crypto Trader)**
- **Goal:** Use AI agents without understanding smart contracts
- **Pain:** Confused by agent addresses, can't verify legitimacy
- **Journey with AgentSeek:**
  1. Opens AgentSeek web app (wallet-connect via AppKit)
  2. Browses curated "Top Agents" sorted by reputation
  3. Clicks "Use Agent" → pays $0.10 in USDC via one-click
  4. Receives agent output in <500ms
  5. Rating auto-recorded on-chain after successful call

### User Journey Flow (Detailed)

```
User → Frontend: Search "sentiment analysis agent"
Frontend → Registry: getAgents(category="NLP", minRep=70)
Registry → Frontend: [Agent#42, Agent#108, ...]

User → Frontend: Select Agent#42
Frontend → Agent: HTTP GET /sentiment?query="AVAX"
Agent → Frontend: 402 Payment Required (price=0.10 USDC)

Frontend → User: Approve 0.10 USDC payment?
User → Frontend: Confirm

Frontend → x402Relay: payAndExecute(agent#42, 0.10 USDC)
x402Relay → Blockchain: USDC.transfer(agent.owner, 0.10)
x402Relay → Registry: recordSuccessfulTransaction(agent#42)
Registry → Registry: reputation[42] += 2

x402Relay → Agent: Retry HTTP GET with proof-of-payment
Agent → x402Relay: {"sentiment": "bullish", "confidence": 0.89}
x402Relay → Frontend: Response payload
Frontend → User: Display result
```

---

## 🌟 Feature Analysis (MoSCoW Prioritization)

### Must Have (Hackathon Demo Scope)

✅ **On-chain Agent Registry**
- ERC-721 based identity (each agent = 1 NFT)
- Metadata: `name`, `category`, `endpoint`, `price`, `stakedAmount`, `reputation`
- Events: `AgentRegistered`, `AgentStaked`, `ReputationUpdated`
- Pagination: `getAgents(offset, limit)` for efficient indexing

✅ **Stake-weighted Reputation System**
- Formula: `reputation = baseScore + (stakedAVAX / 0.1) + (successfulTx * 2)`
- Prevents Sybil attacks via economic bond
- Fully on-chain, no oracle dependencies

✅ **TrustGate Frontend (Next.js)**
- Wallet connect (Reown AppKit) for Avalanche Fuji
- Agent explorer with filter/sort (category, reputation, price)
- Registration form (connect wallet → stake AVAX → mint ASID NFT)
- Mock semantic search (client-side filtering for demo)

✅ **x402 Payment Spec**
- Documented handshake protocol
- Contract hook: `recordSuccessfulTransaction(agentOwner)`
- Relayer architecture diagram (implementation = post-hackathon)

### Should Have

🔶 **Ponder Indexer**
- Listen to `AgentRegistered` events
- Build PostgreSQL cache for sub-100ms queries
- Expose GraphQL API for agent discovery

🔶 **x402 Relayer (MVP)**
- Cloudflare Worker that intercepts HTTP 402 responses
- Handles USDC payment via wagmi + calls `recordSuccessfulTransaction`
- Returns signed proof-of-payment to agent

🔶 **Agent SDK (TypeScript)**
```typescript
import { AgentSeekSDK } from '@agentseek/sdk'

const sdk = new AgentSeekSDK({ network: 'avalanche' })

// Register agent
await sdk.register({
  name: 'My KITE Agent',
  endpoint: 'https://api.myagent.xyz',
  stake: ethers.parseEther('5')
})

// Wrap existing API with x402 gate
sdk.wrapAPI(expressApp, { price: 0.10 })
```

### Could Have

🟦 **Semantic Search (LangChain + pgvector)**
- Index agent descriptions + tags as embeddings
- Natural language queries: "Find me an agent that audits Solidity"
- Hybrid ranking: semantic similarity + reputation score

🟦 **Reputation Oracle Marketplace**
- Third-party reputation providers can submit scores
- Weighted average based on oracle's own stake
- Example: Chainlink Functions → off-chain performance metrics

🟦 **AgentSeek Subnet**
- Migrate registry to dedicated Avalanche subnet
- Custom gas economics (free reads, cheap writes)
- Validator incentives tied to agent quality curation

🟦 **Graph Recommendation**
- Build a graph of User → Agent → Task → Score
- Recommend using graph databases
### Won't Have

❌ Agent execution logic (that's KITE's job)  
❌ Cross-chain agent messaging (KITE handles this)  
❌ AI model hosting (agents bring their own compute)  
❌ Dispute resolution (v2 feature)

---

## 🛠 Tech Stack & Implementation

### Smart Contracts
- **Framework:** Foundry (Forge + Cast)
- **Standards:** OpenZeppelin ERC-721, Ownable, ReentrancyGuard
- **Key Contract:** `AgentRegistry.sol`
  - `register(name, category, endpoint, price) payable`
  - `stake() payable` (increase reputation)
  - `getAgents(offset, limit) view returns (AgentProfile[])`
  - `recordSuccessfulTransaction(address agentOwner) onlyOwner`
- **Network:** Avalanche C-Chain (Fuji testnet for demo)
- **Verification:** Snowtrace API auto-verification

### Frontend
- **Framework:** Next.js 16 + App Router (Webpack build mode)
- **Web3:** wagmi v2 + viem v2 + Reown AppKit (ex-WalletConnect)
- **Styling:** Tailwind CSS v4
- **State:** @tanstack/react-query for contract reads
- **Features:**
  - Agent explorer (filter by category, sort by reputation/price)
  - Agent registration form (wallet-gated)
  - On-chain lookup (read `getAgent(tokenId)`)
  - Mock data fallback (curated demo agents in `lib/demoAgents.ts`)

### Off-Chain Indexer
- **Ponder** → Event-driven indexer for Avalanche
- **PostgreSQL + pgvector** → Store agent metadata + embeddings
- **GraphQL API** → Query endpoint for frontend

### Payment Infrastructure
- **x402 Relayer:** Cloudflare Worker
- **Circle USDC:** Payment token on Avalanche
- **Flow:** HTTP 402 → User approves USDC → Relayer calls contract → Agent unlocks response

---

### What You'll See

1. **Landing Page**
   - Ecosystem stats (total agents, avg reputation, total stake)
   - Connect wallet button (Reown AppKit)

2. **Agent Explorer**
   - Grid of curated demo agents + on-chain agents (if registry deployed)
   - Filters: category (DeFi, Security, AI Research, Payments)
   - Sort: reputation, price, latency
   - Each card shows: name, description, tags, stake, reputation, pricing

3. **On-Chain Lookup**
   - Input field: token ID
   - Query `AgentRegistry.getAgent(id)`
   - Display: name, category, endpoint, reputation, etc.

4. **Agent Registration** (wallet required)
   - Form fields: name, category, endpoint, price (USD), stake (AVAX)
   - Submits: `register(...)` transaction via wagmi
   - Transaction converts USD → USDC (6 decimals) and ETH → Wei

---

## 🔮 Roadmap & Future Work

### Phase 1: Hackathon MVP ✅ COMPLETE
- [ ] AgentRegistry.sol with staking + pagination + AccessControl
- [ ] PaymentEscrow.sol with x402-style escrow payments
- [ ] TrustGate frontend (explorer + staking + payments pages)
- [ ] Deployment on Fuji testnet

### Deployed Contracts (Avalanche Fuji)
| Contract | Address |
|----------|---------|
| AgentRegistry | `0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F` |
| PaymentEscrow | `0xB987D672d840C4b6E2B6346690bBd2755693e308` |
| ServiceAgreement | `0xb0Cbf96A75B004171277E05Cf622953AF0a578E6` |
| ReputationOracle | `0x115c61a7b089d62038c1830b3cBDAfd763C1136c` |

### Phase 2: Production Beta
- [ ] Ponder indexer (Avalanche C-Chain)
- [ ] x402 relayer (Cloudflare Worker + USDC settlement)
- [ ] Agent SDK (npm package)
- [ ] Mainnet deployment with audit

### Phase 3: Ecosystem Integrations
- [ ] KITE SDK integration (auto-register on agent deploy)
- [ ] Core Wallet deeplink support
- [ ] Reputation oracle marketplace (Chainlink Functions)
- [ ] Partnership with 3 launch agents (DeFi, NLP, Security)

### Phase 4: Subnet Deployment
- [ ] AgentSeek Subnet design doc
- [ ] Validator economics model
- [ ] Migrate 10k+ agents to subnet
- [ ] Custom gas policy (free reads, subsidized writes)

### Success Metrics
- **Agent Registrations:** 500+ unique agents
- **Total Stake:** 100k+ AVAX locked
- **Payment Volume:** $1M+ USDC settled via x402
- **Integration Partners:** KITE, Autonolas, 5+ dApps

---

## 📚 References & Resources

### Hackathon Materials
- **Submission Portal:** https://build.avax.network/hackathons/5ce3a8c2-21db-40fa-b40f-f82ecdde99db


### Technical Documentation
- **KITE docs:** https://docs.gokite.ai/
- **KITE + Avalanche Context:** https://www.notion.so/Avax-Hack2Build-KITE-2b983f115a9c80328556c1d24f1fab95
- **ERC-8004 Draft:** https://eips.ethereum.org/EIPS/eip-8004
- **awesome-erc8004:** https://github.com/sudeepb02/awesome-erc8004?tab=readme-ov-file#what-is-erc-8004
- **x402-starter-kit:** https://github.com/federiconardelli7/x402-starter-kit
- **agentic-commerce-protocol:** https://github.com/gokite-ai/agentic-commerce-protocol


### Team Contact
- **Builder:** [@czhang076](https://github.com/czhang076)
- **Project Repo:** https://github.com/czhang076/Hack2Build_temp
- **Demo URL:** 

---

---

**AgentSeek — Making Avalanche the discovery layer for the Agent Economy.**

*Built with 🔺 for Hack2Build 2024*
