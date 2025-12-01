/**
 * AgentSeek Client
 * Main SDK client for interacting with AgentSeek protocol
 */

import {
  createPublicClient,
  createWalletClient,
  http,
  type PublicClient,
  type WalletClient,
  type Account,
  type Chain,
  type Transport,
  type Hash,
  getContract,
} from 'viem'
import { privateKeyToAccount } from 'viem/accounts'

import { AgentRegistryABI } from './abis/AgentRegistry'
import { PaymentEscrowABI } from './abis/PaymentEscrow'
import { ServiceAgreementABI } from './abis/ServiceAgreement'
import { ReputationOracleABI } from './abis/ReputationOracle'
import {
  FUJI_ADDRESSES,
  MAINNET_ADDRESSES,
  CHAINS,
  RPC_URLS,
  ZERO_ADDRESS,
  type SupportedChain,
} from './constants'
import type {
  AgentProfile,
  AgentRegistrationParams,
  PaymentParams,
  PaymentInfo,
  PaginatedAgents,
  ReputationScore,
} from './types'
import { parseUSDC, parseAVAX } from './utils'

/** Configuration options for AgentSeekClient */
export interface AgentSeekConfig {
  /** Chain to connect to ('fuji' or 'mainnet') */
  chain: SupportedChain
  /** Optional custom RPC URL */
  rpcUrl?: string
  /** Private key for write operations (optional) */
  privateKey?: `0x${string}`
}

/** Additional client options */
export interface ClientOptions {
  /** Custom contract addresses (overrides defaults) */
  addresses?: {
    agentRegistry?: `0x${string}`
    paymentEscrow?: `0x${string}`
    serviceAgreement?: `0x${string}`
    reputationOracle?: `0x${string}`
  }
}

/**
 * Main AgentSeek SDK Client
 * 
 * @example
 * ```typescript
 * import { AgentSeekClient } from '@agentseek/sdk'
 * 
 * // Read-only client
 * const client = new AgentSeekClient({ chain: 'fuji' })
 * const agents = await client.getAgents(0, 10)
 * 
 * // With write capabilities
 * const client = new AgentSeekClient({
 *   chain: 'fuji',
 *   privateKey: '0x...'
 * })
 * await client.registerAgent({
 *   name: 'My KITE Agent',
 *   category: 'DeFi',
 *   endpoint: 'https://api.myagent.xyz',
 *   priceUsdc: parseUSDC('0.10')
 * })
 * ```
 */
export class AgentSeekClient {
  readonly chain: Chain
  readonly chainName: SupportedChain
  readonly publicClient: PublicClient
  readonly walletClient: WalletClient | null
  readonly account: Account | null
  readonly addresses: {
    agentRegistry: `0x${string}`
    paymentEscrow: `0x${string}`
    serviceAgreement: `0x${string}`
    reputationOracle: `0x${string}`
  }

  constructor(config: AgentSeekConfig, options: ClientOptions = {}) {
    this.chainName = config.chain
    this.chain = CHAINS[config.chain]
    
    const rpcUrl = config.rpcUrl ?? RPC_URLS[config.chain]
    
    // Initialize public client (read-only)
    this.publicClient = createPublicClient({
      chain: this.chain,
      transport: http(rpcUrl),
    })
    
    // Initialize wallet client if private key provided
    if (config.privateKey) {
      this.account = privateKeyToAccount(config.privateKey)
      this.walletClient = createWalletClient({
        account: this.account,
        chain: this.chain,
        transport: http(rpcUrl),
      })
    } else {
      this.account = null
      this.walletClient = null
    }
    
    // Set addresses
    const defaultAddresses = config.chain === 'fuji' ? FUJI_ADDRESSES : MAINNET_ADDRESSES
    this.addresses = {
      agentRegistry: options.addresses?.agentRegistry ?? defaultAddresses.agentRegistry,
      paymentEscrow: options.addresses?.paymentEscrow ?? defaultAddresses.paymentEscrow,
      serviceAgreement: options.addresses?.serviceAgreement ?? defaultAddresses.serviceAgreement,
      reputationOracle: options.addresses?.reputationOracle ?? defaultAddresses.reputationOracle,
    }
  }

  // ============================================
  // Agent Registry Methods
  // ============================================

  /**
   * Get agent profile by token ID
   */
  async getAgent(tokenId: bigint): Promise<AgentProfile> {
    const result = await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'getAgent',
      args: [tokenId],
    })
    return result as AgentProfile
  }

  /**
   * Get paginated list of agents
   */
  async getAgents(offset: number, limit: number): Promise<PaginatedAgents> {
    const [agents, tokenIds] = await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'getAgents',
      args: [BigInt(offset), BigInt(limit)],
    }) as [AgentProfile[], bigint[]]
    
    return {
      agents,
      tokenIds,
      total: agents.length,
    }
  }

  /**
   * Get agents by category
   */
  async getAgentsByCategory(
    category: string,
    offset: number,
    limit: number
  ): Promise<PaginatedAgents> {
    const [agents, tokenIds] = await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'getAgentsByCategory',
      args: [category, BigInt(offset), BigInt(limit)],
    }) as [AgentProfile[], bigint[]]
    
    return {
      agents,
      tokenIds,
      total: agents.length,
    }
  }

  /**
   * Check if address has a registered agent
   */
  async hasAgent(address: `0x${string}`): Promise<boolean> {
    return await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'hasAgent',
      args: [address],
    }) as boolean
  }

  /**
   * Get token ID for an owner address
   */
  async getTokenIdByOwner(owner: `0x${string}`): Promise<bigint> {
    return await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'ownerToId',
      args: [owner],
    }) as bigint
  }

  /**
   * Get total number of registered agents
   */
  async getTotalAgents(): Promise<bigint> {
    return await this.publicClient.readContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'totalAgents',
    }) as bigint
  }

  /**
   * Register a new agent (requires wallet)
   */
  async registerAgent(params: AgentRegistrationParams): Promise<Hash> {
    this.requireWallet()
    
    const hash = await this.walletClient!.writeContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'register',
      args: [
        params.name,
        params.category,
        params.endpoint,
        params.priceUsdc,
      ],
      value: params.stakeAmount ?? 0n,
      account: this.account!,
      chain: this.chain,
    })
    
    return hash
  }

  /**
   * Stake AVAX on an agent (requires wallet)
   */
  async stake(tokenId: bigint, amount: bigint): Promise<Hash> {
    this.requireWallet()
    
    return await this.walletClient!.writeContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'stake',
      args: [tokenId],
      value: amount,
      account: this.account!,
      chain: this.chain,
    })
  }

  /**
   * Unstake AVAX from an agent (requires wallet)
   */
  async unstake(tokenId: bigint, amount: bigint): Promise<Hash> {
    this.requireWallet()
    
    return await this.walletClient!.writeContract({
      address: this.addresses.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'unstake',
      args: [tokenId, amount],
      account: this.account!,
      chain: this.chain,
    })
  }

  // ============================================
  // Payment Escrow Methods
  // ============================================

  /**
   * Get payment info by ID
   */
  async getPayment(paymentId: bigint): Promise<PaymentInfo> {
    const result = await this.publicClient.readContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'getPayment',
      args: [paymentId],
    })
    return result as PaymentInfo
  }

  /**
   * Get all payment IDs for a consumer
   */
  async getConsumerPayments(consumer: `0x${string}`): Promise<bigint[]> {
    return await this.publicClient.readContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'getConsumerPayments',
      args: [consumer],
    }) as bigint[]
  }

  /**
   * Get all payment IDs for an agent
   */
  async getAgentPayments(agent: `0x${string}`): Promise<bigint[]> {
    return await this.publicClient.readContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'getAgentPayments',
      args: [agent],
    }) as bigint[]
  }

  /**
   * Create a payment escrow (requires wallet)
   */
  async createPayment(params: PaymentParams): Promise<Hash> {
    this.requireWallet()
    
    const tokenAddress = params.tokenAddress ?? ZERO_ADDRESS
    const isNative = tokenAddress === ZERO_ADDRESS
    
    return await this.walletClient!.writeContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'createPayment',
      args: [
        params.agentAddress,
        tokenAddress,
        params.amount,
        BigInt(params.durationSeconds),
        params.serviceRef,
      ],
      value: isNative ? params.amount : 0n,
      account: this.account!,
      chain: this.chain,
    })
  }

  /**
   * Confirm payment completion (requires wallet - consumer only)
   */
  async confirmPayment(paymentId: bigint): Promise<Hash> {
    this.requireWallet()
    
    return await this.walletClient!.writeContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'confirmCompletion',
      args: [paymentId],
      account: this.account!,
      chain: this.chain,
    })
  }

  /**
   * Raise a dispute on a payment (requires wallet)
   */
  async raiseDispute(paymentId: bigint, reason: string): Promise<Hash> {
    this.requireWallet()
    
    return await this.walletClient!.writeContract({
      address: this.addresses.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'raiseDispute',
      args: [paymentId, reason],
      account: this.account!,
      chain: this.chain,
    })
  }

  // ============================================
  // Reputation Oracle Methods
  // ============================================

  /**
   * Get reputation profile for an agent
   */
  async getReputation(tokenId: bigint): Promise<ReputationScore> {
    const result = await this.publicClient.readContract({
      address: this.addresses.reputationOracle,
      abi: ReputationOracleABI,
      functionName: 'getReputationProfile',
      args: [tokenId],
    })
    return result as ReputationScore
  }

  /**
   * Get dimension scores for an agent
   */
  async getDimensionScores(tokenId: bigint): Promise<{
    quality: number
    reliability: number
    speed: number
    value: number
  }> {
    const [quality, reliability, speed, value] = await this.publicClient.readContract({
      address: this.addresses.reputationOracle,
      abi: ReputationOracleABI,
      functionName: 'getDimensionScores',
      args: [tokenId],
    }) as [number, number, number, number]
    
    return { quality, reliability, speed, value }
  }

  // ============================================
  // Utility Methods
  // ============================================

  /**
   * Wait for a transaction to be confirmed
   */
  async waitForTransaction(hash: Hash) {
    return await this.publicClient.waitForTransactionReceipt({ hash })
  }

  /**
   * Get the connected account address
   */
  getAddress(): `0x${string}` | null {
    return this.account?.address ?? null
  }

  /**
   * Check if client has write capabilities
   */
  canWrite(): boolean {
    return this.walletClient !== null
  }

  private requireWallet(): void {
    if (!this.walletClient || !this.account) {
      throw new Error(
        'Wallet not connected. Provide a privateKey in config for write operations.'
      )
    }
  }
}

/**
 * Create an AgentSeek client (factory function)
 */
export function createAgentSeekClient(
  config: AgentSeekConfig,
  options?: ClientOptions
): AgentSeekClient {
  return new AgentSeekClient(config, options)
}
