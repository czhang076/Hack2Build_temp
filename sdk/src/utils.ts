/**
 * AgentSeek Utility Functions
 */

import { USDC_DECIMALS, AVAX_DECIMALS } from './constants'

/**
 * Parse USD amount to USDC (6 decimals)
 * @param usd - Amount in USD (e.g., "0.10" for 10 cents)
 * @returns Amount in USDC smallest unit
 */
export function parseUSDC(usd: string | number): bigint {
  const amount = typeof usd === 'string' ? parseFloat(usd) : usd
  return BigInt(Math.round(amount * 10 ** USDC_DECIMALS))
}

/**
 * Format USDC amount to USD string
 * @param usdc - Amount in USDC smallest unit
 * @returns Formatted USD string
 */
export function formatUSDC(usdc: bigint): string {
  const amount = Number(usdc) / 10 ** USDC_DECIMALS
  return amount.toFixed(2)
}

/**
 * Parse AVAX amount to wei (18 decimals)
 * @param avax - Amount in AVAX (e.g., "1.5")
 * @returns Amount in wei
 */
export function parseAVAX(avax: string | number): bigint {
  const amount = typeof avax === 'string' ? parseFloat(avax) : avax
  // Use string manipulation to avoid floating point issues
  const [whole, decimal = ''] = amount.toString().split('.')
  const paddedDecimal = decimal.padEnd(AVAX_DECIMALS, '0').slice(0, AVAX_DECIMALS)
  return BigInt(whole + paddedDecimal)
}

/**
 * Format wei to AVAX string
 * @param wei - Amount in wei
 * @returns Formatted AVAX string
 */
export function formatAVAX(wei: bigint): string {
  const divisor = 10n ** BigInt(AVAX_DECIMALS)
  const whole = wei / divisor
  const remainder = wei % divisor
  const decimal = remainder.toString().padStart(AVAX_DECIMALS, '0').slice(0, 4)
  return `${whole}.${decimal}`
}

/**
 * Calculate aggregate reputation score from multi-dimensional scores
 * Uses weighted average matching the contract's logic
 */
export function calculateReputationScore(scores: {
  quality: number
  reliability: number
  speed: number
  value: number
  weights?: {
    quality: number
    reliability: number
    speed: number
    value: number
  }
}): number {
  const defaultWeights = {
    quality: 30,
    reliability: 30,
    speed: 20,
    value: 20,
  }
  
  const weights = scores.weights ?? defaultWeights
  const totalWeight = weights.quality + weights.reliability + weights.speed + weights.value
  
  const weighted =
    scores.quality * weights.quality +
    scores.reliability * weights.reliability +
    scores.speed * weights.speed +
    scores.value * weights.value
  
  return Math.round(weighted / totalWeight)
}

/**
 * Validate Ethereum address format
 */
export function isValidAddress(address: string): address is `0x${string}` {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

/**
 * Shorten address for display
 */
export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Retry utility for unreliable operations
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; delay?: number } = {}
): Promise<T> {
  const { retries = 3, delay = 1000 } = options
  let lastError: Error | undefined
  
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      if (i < retries - 1) {
        await sleep(delay * (i + 1))
      }
    }
  }
  
  throw lastError
}
