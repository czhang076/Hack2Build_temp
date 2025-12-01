/**
 * @agentseek/sdk
 * TypeScript SDK for AgentSeek - Discovery & Trust Layer for AI Agents on Avalanche
 * 
 * This SDK provides easy integration for:
 * - KITE agents to register in AgentSeek
 * - Consumers to discover and pay agents
 * - Developers to build on AgentSeek protocol
 */

// Core client
export { AgentSeekClient, createAgentSeekClient } from './client'
export type { AgentSeekConfig, ClientOptions } from './client'

// KITE integration
export { KiteAgentHelper, registerKiteAgent } from './kite'
export type { KiteAgentConfig } from './kite'

// Contract interfaces
export { AgentRegistryABI } from './abis/AgentRegistry'
export { PaymentEscrowABI } from './abis/PaymentEscrow'
export { ServiceAgreementABI } from './abis/ServiceAgreement'
export { ReputationOracleABI } from './abis/ReputationOracle'

// Types
export type {
  AgentProfile,
  AgentRegistrationParams,
  PaymentParams,
  PaymentInfo,
  PaymentStatus,
  SLATemplate,
  ServiceCategory,
  ReputationScore,
  ScoreDimension,
} from './types'

// Constants
export {
  FUJI_ADDRESSES,
  MAINNET_ADDRESSES,
  CHAINS,
  SERVICE_CATEGORIES,
  PAYMENT_STATUSES,
} from './constants'

// Utilities
export {
  parseUSDC,
  formatUSDC,
  parseAVAX,
  formatAVAX,
  calculateReputationScore,
} from './utils'
