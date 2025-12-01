/**
 * x402 Relayer - Cloudflare Worker
 * 
 * HTTP 402 Payment Gateway for AgentSeek
 * 
 * Flow:
 * 1. Consumer requests agent endpoint via relayer
 * 2. Relayer forwards request to agent
 * 3. Agent returns 402 Payment Required with pricing
 * 4. Consumer sends payment proof (tx hash)
 * 5. Relayer verifies payment on-chain
 * 6. Relayer retries request with X-Payment-Proof header
 * 7. Agent validates and returns response
 */

import { createPublicClient, http, parseAbi, type Hash } from 'viem'
import { avalancheFuji, avalanche } from 'viem/chains'

// Environment bindings
interface Env {
  CHAIN: string
  AGENT_REGISTRY: string
  PAYMENT_ESCROW: string
  PRIVATE_KEY?: string
}

// x402 Payment Header format
interface X402PaymentHeader {
  paymentId: string
  txHash: string
  consumer: string
  amount: string
  token: string
}

// Agent pricing info from 402 response
interface AgentPricing {
  price: string
  token: string
  recipient: string
  network: string
  escrowAddress: string
}

// Minimal ABI for payment verification
const PaymentEscrowABI = parseAbi([
  'function getPayment(uint256 paymentId) view returns ((address consumer, address agent, address token, uint256 amount, uint256 fee, uint64 createdAt, uint64 expiresAt, uint8 status, string serviceRef))',
])

const CHAINS = {
  fuji: avalancheFuji,
  mainnet: avalanche,
}

const RPC_URLS = {
  fuji: 'https://api.avax-test.network/ext/bc/C/rpc',
  mainnet: 'https://api.avax.network/ext/bc/C/rpc',
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    
    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'ok', 
        chain: env.CHAIN,
        escrow: env.PAYMENT_ESCROW 
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // x402 protocol info
    if (url.pathname === '/x402') {
      return new Response(JSON.stringify({
        protocol: 'x402',
        version: '1.0',
        description: 'AgentSeek x402 Payment Relayer',
        supportedNetworks: ['avalanche-fuji', 'avalanche-mainnet'],
        escrowContract: env.PAYMENT_ESCROW,
        documentation: 'https://github.com/czhang076/Hack2Build_temp',
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Proxy endpoint: /proxy?target=<agent-url>
    if (url.pathname === '/proxy') {
      return handleProxy(request, env)
    }
    
    // Verify payment endpoint
    if (url.pathname === '/verify' && request.method === 'POST') {
      return handleVerifyPayment(request, env)
    }
    
    // Quote endpoint: get payment requirements
    if (url.pathname === '/quote') {
      return handleQuote(request, env)
    }
    
    return new Response(JSON.stringify({
      error: 'Not Found',
      endpoints: [
        'GET /health - Health check',
        'GET /x402 - Protocol info',
        'GET /proxy?target=<url> - Proxy with x402 payment',
        'POST /verify - Verify payment on-chain',
        'GET /quote?agent=<address> - Get payment quote',
      ]
    }), { 
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    })
  },
}

/**
 * Handle proxy request to agent endpoint
 */
async function handleProxy(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const targetUrl = url.searchParams.get('target')
  
  if (!targetUrl) {
    return jsonError('Missing target parameter', 400)
  }
  
  // Check for payment proof header
  const paymentHeader = request.headers.get('X-Payment-Proof')
  
  // Forward request to agent
  const proxyHeaders = new Headers(request.headers)
  proxyHeaders.delete('host')
  
  if (paymentHeader) {
    // Verify payment before forwarding
    const verification = await verifyPaymentOnChain(paymentHeader, env)
    if (!verification.valid) {
      return jsonError(`Payment verification failed: ${verification.reason}`, 402)
    }
    proxyHeaders.set('X-Payment-Verified', 'true')
    proxyHeaders.set('X-Payment-Id', verification.paymentId || '')
  }
  
  try {
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: proxyHeaders,
      body: request.method !== 'GET' ? await request.text() : undefined,
    })
    
    // If 402, enhance with x402 protocol info
    if (response.status === 402) {
      const body = await response.json() as AgentPricing
      return new Response(JSON.stringify({
        ...body,
        x402: {
          protocol: 'x402',
          relayer: url.origin,
          escrowContract: env.PAYMENT_ESCROW,
          network: env.CHAIN,
          instructions: [
            '1. Create payment escrow via POST /verify',
            '2. Include X-Payment-Proof header with paymentId',
            '3. Retry original request',
          ]
        }
      }), {
        status: 402,
        headers: {
          'Content-Type': 'application/json',
          'X-Payment-Required': 'true',
          'X-Payment-Network': env.CHAIN,
          'X-Payment-Escrow': env.PAYMENT_ESCROW,
        }
      })
    }
    
    return response
  } catch (error) {
    return jsonError(`Failed to reach agent: ${error}`, 502)
  }
}

/**
 * Verify payment on-chain
 */
async function handleVerifyPayment(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as { paymentId: string }
    const { paymentId } = body
    
    if (!paymentId) {
      return jsonError('Missing paymentId', 400)
    }
    
    const chain = env.CHAIN as keyof typeof CHAINS
    const client = createPublicClient({
      chain: CHAINS[chain],
      transport: http(RPC_URLS[chain]),
    })
    
    const payment = await client.readContract({
      address: env.PAYMENT_ESCROW as `0x${string}`,
      abi: PaymentEscrowABI,
      functionName: 'getPayment',
      args: [BigInt(paymentId)],
    })
    
    // Status: 0=Pending, 1=Completed, 2=Disputed, etc.
    const status = payment.status
    const statusLabels = ['Pending', 'Completed', 'Disputed', 'Refunded', 'Cancelled', 'Expired']
    
    return new Response(JSON.stringify({
      valid: status === 0 || status === 1, // Pending or Completed
      paymentId,
      consumer: payment.consumer,
      agent: payment.agent,
      amount: payment.amount.toString(),
      token: payment.token,
      status: statusLabels[status] || 'Unknown',
      expiresAt: new Date(Number(payment.expiresAt) * 1000).toISOString(),
      serviceRef: payment.serviceRef,
    }), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return jsonError(`Verification failed: ${error}`, 500)
  }
}

/**
 * Get payment quote for an agent
 */
async function handleQuote(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const agentAddress = url.searchParams.get('agent')
  
  if (!agentAddress) {
    return jsonError('Missing agent parameter', 400)
  }
  
  // In a full implementation, this would query the agent's registered price
  // For now, return the escrow contract info
  return new Response(JSON.stringify({
    agent: agentAddress,
    network: env.CHAIN,
    escrowContract: env.PAYMENT_ESCROW,
    supportedTokens: [
      { symbol: 'AVAX', address: '0x0000000000000000000000000000000000000000' },
    ],
    instructions: {
      createPayment: {
        contract: env.PAYMENT_ESCROW,
        method: 'createPayment(address,address,uint256,uint256,string)',
        params: [
          'agent - Agent wallet address',
          'token - Token address (0x0 for AVAX)',
          'amount - Payment amount in wei',
          'durationSeconds - Escrow duration',
          'serviceRef - Your reference ID',
        ]
      }
    }
  }), {
    headers: { 'Content-Type': 'application/json' }
  })
}

/**
 * Verify payment proof from header
 */
async function verifyPaymentOnChain(
  paymentHeader: string,
  env: Env
): Promise<{ valid: boolean; reason?: string; paymentId?: string }> {
  try {
    const proof = JSON.parse(paymentHeader) as X402PaymentHeader
    
    if (!proof.paymentId) {
      return { valid: false, reason: 'Missing paymentId in proof' }
    }
    
    const chain = env.CHAIN as keyof typeof CHAINS
    const client = createPublicClient({
      chain: CHAINS[chain],
      transport: http(RPC_URLS[chain]),
    })
    
    const payment = await client.readContract({
      address: env.PAYMENT_ESCROW as `0x${string}`,
      abi: PaymentEscrowABI,
      functionName: 'getPayment',
      args: [BigInt(proof.paymentId)],
    })
    
    // Check status (0=Pending is valid for use)
    if (payment.status !== 0) {
      return { valid: false, reason: `Payment status is ${payment.status}, expected Pending(0)` }
    }
    
    // Check not expired
    const now = Math.floor(Date.now() / 1000)
    if (Number(payment.expiresAt) < now) {
      return { valid: false, reason: 'Payment has expired' }
    }
    
    return { valid: true, paymentId: proof.paymentId }
  } catch (error) {
    return { valid: false, reason: `Parse error: ${error}` }
  }
}

/**
 * Helper to return JSON error
 */
function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}
