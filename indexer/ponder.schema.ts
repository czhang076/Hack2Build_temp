import { onchainTable } from "ponder";

// Agent table - stores registered AI agents
export const agent = onchainTable("agent", (t) => ({
  id: t.text().primaryKey(), // tokenId as string
  tokenId: t.bigint().notNull(),
  owner: t.hex().notNull(),
  name: t.text().notNull(),
  category: t.text().notNull(),
  endpoint: t.text().notNull(),
  metadataURI: t.text().notNull(),
  price: t.bigint().notNull(),
  stakedAmount: t.bigint().notNull(),
  reputation: t.bigint().notNull(),
  totalTx: t.integer().notNull(),
  registeredAt: t.integer().notNull(),
  isVerified: t.boolean().notNull(),
  updatedAt: t.integer().notNull(),
}));

// Stake history table
export const stakeEvent = onchainTable("stake_event", (t) => ({
  id: t.text().primaryKey(), // txHash-logIndex
  tokenId: t.bigint().notNull(),
  eventType: t.text().notNull(), // "stake" or "unstake"
  amount: t.bigint().notNull(),
  totalStake: t.bigint().notNull(),
  timestamp: t.integer().notNull(),
  txHash: t.hex().notNull(),
}));

// Payment table
export const payment = onchainTable("payment", (t) => ({
  id: t.text().primaryKey(), // paymentId as hex string
  consumer: t.hex().notNull(),
  agentAddress: t.hex().notNull(),
  token: t.hex().notNull(),
  amount: t.bigint().notNull(),
  fee: t.bigint().notNull(),
  status: t.text().notNull(), // Pending, Completed, Disputed, etc.
  serviceRef: t.text().notNull(),
  createdAt: t.integer().notNull(),
  expiresAt: t.integer().notNull(),
  completedAt: t.integer(),
  updatedAt: t.integer().notNull(),
}));

// Reputation score table
export const reputationScore = onchainTable("reputation_score", (t) => ({
  id: t.text().primaryKey(), // tokenId as string
  tokenId: t.bigint().notNull(),
  quality: t.integer().notNull(),
  reliability: t.integer().notNull(),
  speed: t.integer().notNull(),
  value: t.integer().notNull(),
  aggregateScore: t.integer().notNull(),
  reportCount: t.integer().notNull(),
  lastUpdated: t.integer().notNull(),
  isActive: t.boolean().notNull(),
}));

// Score report history
export const scoreReport = onchainTable("score_report", (t) => ({
  id: t.text().primaryKey(), // txHash-logIndex
  tokenId: t.bigint().notNull(),
  reporter: t.hex().notNull(),
  aggregateScore: t.integer().notNull(),
  timestamp: t.integer().notNull(),
  txHash: t.hex().notNull(),
}));

// Statistics table (singleton)
export const stats = onchainTable("stats", (t) => ({
  id: t.text().primaryKey(), // "global"
  totalAgents: t.integer().notNull(),
  totalStaked: t.bigint().notNull(),
  totalPayments: t.integer().notNull(),
  totalPaymentVolume: t.bigint().notNull(),
  avgReputation: t.integer().notNull(),
  updatedAt: t.integer().notNull(),
}));
