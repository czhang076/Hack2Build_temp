/**
 * AgentSeek Constants
 */

import type { Chain } from 'viem'
import { avalancheFuji, avalanche } from 'viem/chains'

/** Contract addresses on Avalanche Fuji testnet */
export const FUJI_ADDRESSES = {
  agentRegistry: '0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F' as const,
  paymentEscrow: '0xB987D672d840C4b6E2B6346690bBd2755693e308' as const,
  serviceAgreement: '0xb0Cbf96A75B004171277E05Cf622953AF0a578E6' as const,
  reputationOracle: '0x115c61a7b089d62038c1830b3cBDAfd763C1136c' as const,
} as const

/** Contract addresses on Avalanche Mainnet (to be deployed) */
export const MAINNET_ADDRESSES = {
  agentRegistry: '0x0000000000000000000000000000000000000000' as const,
  paymentEscrow: '0x0000000000000000000000000000000000000000' as const,
  serviceAgreement: '0x0000000000000000000000000000000000000000' as const,
  reputationOracle: '0x0000000000000000000000000000000000000000' as const,
} as const

/** Supported chains */
export const CHAINS = {
  fuji: avalancheFuji,
  mainnet: avalanche,
} as const

export type SupportedChain = keyof typeof CHAINS

/** Get addresses for a specific chain */
export function getAddresses(chain: SupportedChain) {
  return chain === 'fuji' ? FUJI_ADDRESSES : MAINNET_ADDRESSES
}

/** Service category labels */
export const SERVICE_CATEGORIES = {
  0: 'Compute',
  1: 'Storage',
  2: 'API',
  3: 'Oracle',
  4: 'Messaging',
  5: 'Custom',
} as const

/** Payment status labels */
export const PAYMENT_STATUSES = {
  0: 'Pending',
  1: 'Completed',
  2: 'Disputed',
  3: 'Refunded',
  4: 'Cancelled',
  5: 'Expired',
} as const

/** Zero address constant */
export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const

/** Native AVAX token identifier */
export const NATIVE_TOKEN = ZERO_ADDRESS

/** USDC decimals */
export const USDC_DECIMALS = 6

/** AVAX decimals */
export const AVAX_DECIMALS = 18

/** Default RPC URLs */
export const RPC_URLS = {
  fuji: 'https://api.avax-test.network/ext/bc/C/rpc',
  mainnet: 'https://api.avax.network/ext/bc/C/rpc',
} as const

/** Block explorer URLs */
export const EXPLORER_URLS = {
  fuji: 'https://testnet.snowtrace.io',
  mainnet: 'https://snowtrace.io',
} as const
