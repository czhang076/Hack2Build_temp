/**
 * AgentSeek Type Definitions
 */

/** Agent profile as stored on-chain */
export interface AgentProfile {
  name: string
  category: string
  endpoint: string
  metadataURI: string
  price: bigint
  stakedAmount: bigint
  reputation: bigint
  totalTx: number
  registeredAt: number
  isVerified: boolean
}

/** Parameters for registering a new agent */
export interface AgentRegistrationParams {
  /** Display name of the agent */
  name: string
  /** Service category (e.g., "DeFi", "NLP", "Security") */
  category: string
  /** API endpoint URL */
  endpoint: string
  /** Price per call in USDC (6 decimals) */
  priceUsdc: bigint
  /** Optional initial stake in AVAX (wei) */
  stakeAmount?: bigint
  /** Optional metadata URI for ERC-8004 */
  metadataURI?: string
}

/** Parameters for creating a payment escrow */
export interface PaymentParams {
  /** Agent's wallet address */
  agentAddress: `0x${string}`
  /** Payment amount in token's smallest unit */
  amount: bigint
  /** Token address (use zero address for native AVAX) */
  tokenAddress?: `0x${string}`
  /** Escrow duration in seconds */
  durationSeconds: number
  /** Service reference (e.g., request ID) */
  serviceRef: string
}

/** Payment escrow information */
export interface PaymentInfo {
  consumer: `0x${string}`
  agent: `0x${string}`
  token: `0x${string}`
  amount: bigint
  fee: bigint
  createdAt: bigint
  expiresAt: bigint
  status: number
  serviceRef: string
}

/** Payment status enum */
export enum PaymentStatus {
  Pending = 0,
  Completed = 1,
  Disputed = 2,
  Refunded = 3,
  Cancelled = 4,
  Expired = 5,
}

/** SLA template definition */
export interface SLATemplate {
  id: bigint
  agent: `0x${string}`
  category: ServiceCategory
  name: string
  description: string
  minPrice: bigint
  maxLatencyMs: number
  minUptime: number // basis points (9500 = 95%)
  minSuccessRate: number // basis points
  isActive: boolean
}

/** Service category enum */
export enum ServiceCategory {
  Compute = 0,
  Storage = 1,
  API = 2,
  Oracle = 3,
  Messaging = 4,
  Custom = 5,
}

/** Multi-dimensional reputation score */
export interface ReputationScore {
  quality: number
  reliability: number
  speed: number
  value: number
  aggregateScore: number
  reportCount: number
  lastUpdated: bigint
  isActive: boolean
}

/** Score dimension for reputation */
export enum ScoreDimension {
  Quality = 0,
  Reliability = 1,
  Speed = 2,
  Value = 3,
}

/** Agent search filters */
export interface AgentSearchFilters {
  category?: string
  minReputation?: number
  maxPrice?: bigint
  isVerified?: boolean
  minStake?: bigint
}

/** Paginated agents response */
export interface PaginatedAgents {
  agents: AgentProfile[]
  tokenIds: bigint[]
  total: number
}
