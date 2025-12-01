/**
 * KITE Integration Helper
 * Provides utilities for KITE agents to integrate with AgentSeek
 */

import type { Hash } from 'viem'
import { AgentSeekClient, type AgentSeekConfig } from './client'
import type { AgentRegistrationParams, AgentProfile } from './types'
import { parseUSDC, parseAVAX } from './utils'

export interface KiteAgentConfig {
  /** Agent display name */
  name: string
  /** Agent category */
  category: 'DeFi' | 'NLP' | 'Security' | 'Oracle' | 'Automation' | 'Research' | string
  /** API endpoint URL */
  endpoint: string
  /** Price per call in USD (e.g., "0.10" for 10 cents) */
  priceUsd: string
  /** Initial stake in AVAX (e.g., "1.0") */
  stakeAvax?: string
  /** Optional metadata URI */
  metadataUri?: string
}

/**
 * KITE Agent Registration Helper
 * 
 * Simplifies the process of registering a KITE agent in AgentSeek
 * 
 * @example
 * ```typescript
 * import { KiteAgentHelper } from '@agentseek/sdk'
 * 
 * const helper = new KiteAgentHelper({
 *   chain: 'fuji',
 *   privateKey: process.env.PRIVATE_KEY as `0x${string}`
 * })
 * 
 * // Register your KITE agent
 * const tokenId = await helper.register({
 *   name: 'My DeFi Sentiment Agent',
 *   category: 'NLP',
 *   endpoint: 'https://api.myagent.xyz/v1/sentiment',
 *   priceUsd: '0.10',
 *   stakeAvax: '5.0'
 * })
 * 
 * console.log(`Agent registered with token ID: ${tokenId}`)
 * ```
 */
export class KiteAgentHelper {
  private client: AgentSeekClient

  constructor(config: AgentSeekConfig) {
    this.client = new AgentSeekClient(config)
  }

  /**
   * Register a KITE agent in AgentSeek
   * @returns Token ID of the registered agent
   */
  async register(config: KiteAgentConfig): Promise<bigint> {
    // Check if already registered
    const address = this.client.getAddress()
    if (!address) {
      throw new Error('No wallet connected')
    }

    const alreadyRegistered = await this.client.hasAgent(address)
    if (alreadyRegistered) {
      const existingId = await this.client.getTokenIdByOwner(address)
      console.log(`Agent already registered with token ID: ${existingId}`)
      return existingId
    }

    // Parse amounts
    const priceUsdc = parseUSDC(config.priceUsd)
    const stakeAmount = config.stakeAvax ? parseAVAX(config.stakeAvax) : 0n

    // Register
    const hash = await this.client.registerAgent({
      name: config.name,
      category: config.category,
      endpoint: config.endpoint,
      priceUsdc,
      stakeAmount,
      metadataURI: config.metadataUri,
    })

    console.log(`Registration tx: ${hash}`)

    // Wait for confirmation
    await this.client.waitForTransaction(hash)

    // Get token ID
    const tokenId = await this.client.getTokenIdByOwner(address)
    console.log(`Agent registered! Token ID: ${tokenId}`)

    return tokenId
  }

  /**
   * Increase stake on your agent
   */
  async addStake(avaxAmount: string): Promise<Hash> {
    const address = this.client.getAddress()
    if (!address) throw new Error('No wallet connected')

    const tokenId = await this.client.getTokenIdByOwner(address)
    if (tokenId === 0n) throw new Error('No agent registered')

    const amount = parseAVAX(avaxAmount)
    return await this.client.stake(tokenId, amount)
  }

  /**
   * Withdraw stake from your agent
   */
  async removeStake(avaxAmount: string): Promise<Hash> {
    const address = this.client.getAddress()
    if (!address) throw new Error('No wallet connected')

    const tokenId = await this.client.getTokenIdByOwner(address)
    if (tokenId === 0n) throw new Error('No agent registered')

    const amount = parseAVAX(avaxAmount)
    return await this.client.unstake(tokenId, amount)
  }

  /**
   * Get your agent's profile
   */
  async getMyAgent(): Promise<AgentProfile | null> {
    const address = this.client.getAddress()
    if (!address) return null

    const tokenId = await this.client.getTokenIdByOwner(address)
    if (tokenId === 0n) return null

    return await this.client.getAgent(tokenId)
  }

  /**
   * Get your agent's reputation scores
   */
  async getMyReputation() {
    const address = this.client.getAddress()
    if (!address) throw new Error('No wallet connected')

    const tokenId = await this.client.getTokenIdByOwner(address)
    if (tokenId === 0n) throw new Error('No agent registered')

    return await this.client.getReputation(tokenId)
  }

  /**
   * Get underlying client for advanced operations
   */
  getClient(): AgentSeekClient {
    return this.client
  }
}

/**
 * Quick registration function for KITE agents
 * 
 * @example
 * ```typescript
 * import { registerKiteAgent } from '@agentseek/sdk'
 * 
 * await registerKiteAgent({
 *   chain: 'fuji',
 *   privateKey: '0x...',
 *   agent: {
 *     name: 'My Agent',
 *     category: 'DeFi',
 *     endpoint: 'https://api.example.com',
 *     priceUsd: '0.05',
 *     stakeAvax: '2.0'
 *   }
 * })
 * ```
 */
export async function registerKiteAgent(options: {
  chain: 'fuji' | 'mainnet'
  privateKey: `0x${string}`
  agent: KiteAgentConfig
}): Promise<bigint> {
  const helper = new KiteAgentHelper({
    chain: options.chain,
    privateKey: options.privateKey,
  })
  return await helper.register(options.agent)
}
