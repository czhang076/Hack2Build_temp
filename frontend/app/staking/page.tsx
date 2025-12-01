'use client'

import { useEffect, useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { 
  AgentRegistryABI, 
  CONTRACT_ADDRESSES, 
  isContractDeployed 
} from '../../lib/contracts'

// Agent profile type from contract
type AgentProfile = {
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

export default function StakingPage() {
  const { address, isConnected } = useAccount()
  const { writeContract, data: txHash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash })

  const hasRegistry = isContractDeployed(CONTRACT_ADDRESSES.agentRegistry)

  // Check if user has an agent - using hasAgent function first
  const { data: hasAgentData, isLoading: isLoadingHasAgent } = useReadContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AgentRegistryABI,
    functionName: 'hasAgent',
    args: [address ?? '0x0000000000000000000000000000000000000000'],
    query: { enabled: hasRegistry && !!address }
  })

  const hasAgent = hasAgentData as boolean | undefined

  // Get user's token ID - query when hasAgent is true
  const { data: userTokenId, refetch: refetchTokenId, isLoading: isLoadingTokenId } = useReadContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AgentRegistryABI,
    functionName: 'ownerToId',
    args: [address ?? '0x0000000000000000000000000000000000000000'],
    query: { enabled: hasRegistry && !!address && hasAgent === true }
  })

  const tokenId = userTokenId as bigint | undefined
  const hasValidTokenId = tokenId !== undefined && tokenId >= 0n

  // Get agent details - use tokenId + 1 if tokenId is 0 (first agent has ID 1)
  // Actually, ownerToId returns the actual tokenId, so we should use it directly
  const { data: agentData, refetch: refetchAgent, isLoading: isLoadingAgent } = useReadContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AgentRegistryABI,
    functionName: 'getAgent',
    args: [tokenId ?? 0n],
    query: { enabled: hasRegistry && hasAgent === true && hasValidTokenId }
  })

  const agent = agentData as AgentProfile | undefined

  const handleStake = (amount: string) => {
    if (tokenId === undefined) return
    const value = parseEther(amount)
    writeContract({
      address: CONTRACT_ADDRESSES.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'stake',
      args: [],
      value
    })
  }

  const handleUnstake = (amount: string) => {
    if (tokenId === undefined) return
    const value = parseEther(amount)
    writeContract({
      address: CONTRACT_ADDRESSES.agentRegistry,
      abi: AgentRegistryABI,
      functionName: 'unstake',
      args: [value]
    })
  }

  // Refetch agent data after successful transaction
  useEffect(() => {
    if (isSuccess) {
      // Wait for blockchain to update, then refetch
      const timer = setTimeout(() => refetchAgent(), 1000)
      return () => clearTimeout(timer)
    }
  }, [isSuccess, refetchAgent])

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navigation Bar */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-cyan-400">AgentSeek</span>
            <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-300">TrustGate</span>
          </a>
          <div className="flex items-center gap-1">
            <a href="/" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
              Explorer
            </a>
            <a href="/staking" className="rounded-lg px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
              Staking
            </a>
            <a href="/payments" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
              Payments
            </a>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold">Staking Management</h1>
          <p className="mt-2 text-slate-400">
            Stake AVAX to boost your agent&apos;s reputation and signal commitment to quality service.
          </p>
        </header>

        {!isConnected ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
            <p className="text-slate-400">Connect your wallet to manage staking</p>
            <div className="mt-4">
              <appkit-button data-variant="primary" />
            </div>
          </div>
        ) : !hasRegistry ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
            <p className="text-amber-200">Registry contract not deployed. Set NEXT_PUBLIC_AGENT_REGISTRY.</p>
          </div>
        ) : hasAgent === false ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
            <p className="text-slate-400">You don&apos;t have a registered agent yet.</p>
            <a 
              href="/" 
              className="mt-4 inline-block rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black hover:bg-cyan-400"
            >
              Register an Agent
            </a>
          </div>
        ) : (isLoadingHasAgent || isLoadingTokenId || isLoadingAgent) ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
            <p className="text-slate-400">Loading your agent...</p>
          </div>
        ) : !hasValidTokenId || !agent ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
            <p className="text-slate-400">Unable to load agent data. TokenId: {tokenId?.toString() ?? 'undefined'}</p>
            <button 
              onClick={() => { refetchTokenId(); refetchAgent(); }}
              className="mt-4 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black hover:bg-cyan-400"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Agent Overview Card */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-xl font-semibold">Your Agent</h2>
              {agent && (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Name</p>
                    <p className="text-lg font-medium">{agent.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Category</p>
                    <p className="text-lg font-medium">{agent.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Token ID</p>
                    <p className="text-lg font-medium">#{tokenId.toString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Verified</p>
                    <p className="text-lg font-medium">
                      {agent.isVerified ? (
                        <span className="text-emerald-400">✓ Yes</span>
                      ) : (
                        <span className="text-slate-400">Not yet</span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Staking Stats */}
            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <p className="text-sm text-slate-500">Current Stake</p>
                <p className="mt-2 text-3xl font-bold text-cyan-400">
                  {agent ? formatEther(agent.stakedAmount) : '0'} AVAX
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <p className="text-sm text-slate-500">Reputation Score</p>
                <p className="mt-2 text-3xl font-bold text-emerald-400">
                  {agent ? agent.reputation.toString() : '0'}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <p className="text-sm text-slate-500">Total Transactions</p>
                <p className="mt-2 text-3xl font-bold text-indigo-400">
                  {agent ? agent.totalTx.toString() : '0'}
                </p>
              </div>
            </section>

            {/* Stake/Unstake Actions */}
            <section className="grid gap-6 md:grid-cols-2">
              {/* Stake Card */}
              <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-900/20 to-slate-950/80 p-6">
                <h3 className="text-xl font-semibold text-emerald-400">Stake AVAX</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Increase your stake to boost reputation. Higher stake = higher trust signal.
                </p>
                <StakeForm 
                  onSubmit={handleStake} 
                  isPending={isPending || isConfirming}
                  buttonText="Stake"
                  buttonColor="emerald"
                />
              </div>

              {/* Unstake Card */}
              <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-900/20 to-slate-950/80 p-6">
                <h3 className="text-xl font-semibold text-rose-400">Unstake AVAX</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Withdraw staked AVAX. This will reduce your reputation score.
                </p>
                <StakeForm 
                  onSubmit={handleUnstake} 
                  isPending={isPending || isConfirming}
                  buttonText="Unstake"
                  buttonColor="rose"
                  maxAmount={agent ? formatEther(agent.stakedAmount) : '0'}
                />
              </div>
            </section>

            {/* Transaction Status */}
            {(isPending || isConfirming || isSuccess || writeError) && (
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <h3 className="text-lg font-semibold">Transaction Status</h3>
                <div className="mt-4">
                  {isPending && (
                    <p className="text-amber-400">⏳ Waiting for wallet confirmation...</p>
                  )}
                  {isConfirming && (
                    <p className="text-cyan-400">⏳ Transaction confirming...</p>
                  )}
                  {isSuccess && (
                    <p className="text-emerald-400">✓ Transaction successful!</p>
                  )}
                  {writeError && (
                    <div className="space-y-2">
                      <p className="text-amber-400">
                        ⚠️ Transaction may have succeeded. Please check{' '}
                        <a 
                          href="https://testnet.snowscan.xyz/address/0x753d8d0c5970c9b0a5e7b4a4010a79be7d7ab78f" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="underline text-cyan-400 hover:text-cyan-300"
                        >
                          Snowscan
                        </a>
                        {' '}to verify.
                      </p>
                      <p className="text-xs text-slate-500">
                        (WalletConnect SSL issue - refresh page to see updated data)
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Reputation Info */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-lg font-semibold">How Staking Affects Reputation</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-400">
                <li>• Base reputation: 10 points</li>
                <li>• Each 0.1 AVAX staked: +1 reputation point</li>
                <li>• Each successful transaction: +2 reputation points</li>
                <li>• Unstaking: reputation remains (no penalty in v1)</li>
                <li>• Higher reputation = higher search ranking</li>
              </ul>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

function StakeForm({ 
  onSubmit, 
  isPending, 
  buttonText,
  buttonColor,
  maxAmount
}: { 
  onSubmit: (amount: string) => void
  isPending: boolean
  buttonText: string
  buttonColor: 'emerald' | 'rose'
  maxAmount?: string
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const amount = formData.get('amount') as string
    if (amount && parseFloat(amount) > 0) {
      onSubmit(amount)
    }
  }

  const colorClasses = buttonColor === 'emerald' 
    ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
    : 'bg-rose-500 hover:bg-rose-400 text-white'

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <div>
        <label className="text-xs uppercase tracking-wide text-slate-500">Amount (AVAX)</label>
        <input
          type="number"
          name="amount"
          min="0"
          step="0.01"
          placeholder="0.00"
          className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
          required
        />
        {maxAmount && (
          <p className="mt-1 text-xs text-slate-500">Max: {maxAmount} AVAX</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className={`w-full rounded-xl px-6 py-3 font-semibold transition disabled:opacity-50 ${colorClasses}`}
      >
        {isPending ? 'Processing...' : buttonText}
      </button>
    </form>
  )
}
