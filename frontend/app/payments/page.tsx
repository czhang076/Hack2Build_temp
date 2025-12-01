'use client'

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { useState } from 'react'
import { 
  PaymentEscrowABI, 
  AgentRegistryABI,
  CONTRACT_ADDRESSES, 
  isContractDeployed,
  PaymentStatusLabels,
  ZERO_ADDRESS
} from '../../lib/contracts'

type Payment = {
  consumer: `0x${string}`
  agent: `0x${string}`
  token: `0x${string}`
  amount: bigint
  createdAt: number
  expiresAt: number
  completedAt: number
  status: number
  serviceRef: string
  disputeReason: string
}

export default function PaymentsPage() {
  const { address, isConnected } = useAccount()
  const { writeContract, data: txHash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash })

  const [selectedAgent, setSelectedAgent] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [serviceRef, setServiceRef] = useState('')
  const [duration, setDuration] = useState('24') // hours

  const hasEscrow = isContractDeployed(CONTRACT_ADDRESSES.paymentEscrow)
  const hasRegistry = isContractDeployed(CONTRACT_ADDRESSES.agentRegistry)

  // Get user's payments as consumer
  const { data: consumerPaymentIds } = useReadContract({
    address: CONTRACT_ADDRESSES.paymentEscrow,
    abi: PaymentEscrowABI,
    functionName: 'getConsumerPayments',
    args: [address ?? ZERO_ADDRESS],
    query: { enabled: hasEscrow && !!address }
  })

  // Get user's payments as agent
  const { data: agentPaymentIds } = useReadContract({
    address: CONTRACT_ADDRESSES.paymentEscrow,
    abi: PaymentEscrowABI,
    functionName: 'getAgentPayments',
    args: [address ?? ZERO_ADDRESS],
    query: { enabled: hasEscrow && !!address }
  })

  // Get protocol fee
  const { data: protocolFee } = useReadContract({
    address: CONTRACT_ADDRESSES.paymentEscrow,
    abi: PaymentEscrowABI,
    functionName: 'protocolFeeBps',
    query: { enabled: hasEscrow }
  })

  const handleCreatePayment = () => {
    if (!selectedAgent || !paymentAmount) return
    
    const amount = parseEther(paymentAmount)
    const durationSeconds = BigInt(parseInt(duration) * 3600) // hours to seconds

    writeContract({
      address: CONTRACT_ADDRESSES.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'createPayment',
      args: [
        selectedAgent as `0x${string}`,
        ZERO_ADDRESS, // Native AVAX
        amount,
        durationSeconds,
        serviceRef
      ],
      value: amount
    })
  }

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
            <a href="/staking" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
              Staking
            </a>
            <a href="/payments" className="rounded-lg px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
              Payments
            </a>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold">Payment Escrow</h1>
          <p className="mt-2 text-slate-400">
            Create secure escrow payments for AI agent services. Funds are held until service completion.
          </p>
        </header>

        {!isConnected ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
            <p className="text-slate-400">Connect your wallet to manage payments</p>
            <div className="mt-4">
              <appkit-button data-variant="primary" />
            </div>
          </div>
        ) : !hasEscrow ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
            <p className="text-amber-200">Payment Escrow contract not deployed. Set NEXT_PUBLIC_PAYMENT_ESCROW.</p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Create Payment Card */}
            <section className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-900/20 to-slate-950/80 p-6">
              <h2 className="text-xl font-semibold text-cyan-400">Create Payment</h2>
              <p className="mt-2 text-sm text-slate-400">
                Escrow AVAX for an agent service. Release when satisfied.
              </p>
              
              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500">Agent Address</label>
                  <input
                    type="text"
                    placeholder="0x..."
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    value={selectedAgent}
                    onChange={(e) => setSelectedAgent(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500">Amount (AVAX)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                  />
                  {protocolFee && (
                    <p className="mt-1 text-xs text-slate-500">
                      Protocol fee: {Number(protocolFee) / 100}%
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500">Escrow Duration (hours)</label>
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  >
                    <option value="1">1 hour</option>
                    <option value="6">6 hours</option>
                    <option value="24">24 hours</option>
                    <option value="72">3 days</option>
                    <option value="168">7 days</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500">Service Reference</label>
                  <input
                    type="text"
                    placeholder="request-id or description"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    value={serviceRef}
                    onChange={(e) => setServiceRef(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleCreatePayment}
                  disabled={isPending || isConfirming || !selectedAgent || !paymentAmount}
                  className="w-full rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-50"
                >
                  {isPending || isConfirming ? 'Processing...' : 'Create Escrow Payment'}
                </button>
              </div>
            </section>

            {/* Payment Info */}
            <section className="space-y-6">
              {/* How it works */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <h3 className="text-lg font-semibold">How Escrow Works</h3>
                <ol className="mt-4 space-y-3 text-sm text-slate-400">
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs text-cyan-400">1</span>
                    <span>Create payment - funds locked in escrow contract</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs text-cyan-400">2</span>
                    <span>Agent provides the requested service</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs text-cyan-400">3</span>
                    <span>Confirm completion OR raise dispute</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs text-cyan-400">4</span>
                    <span>Funds released to agent (minus protocol fee)</span>
                  </li>
                </ol>
              </div>

              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Your Payments (Consumer)</p>
                  <p className="mt-2 text-2xl font-bold text-cyan-400">
                    {(consumerPaymentIds as `0x${string}`[] | undefined)?.length ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Received Payments (Agent)</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    {(agentPaymentIds as `0x${string}`[] | undefined)?.length ?? 0}
                  </p>
                </div>
              </div>
            </section>

            {/* Transaction Status */}
            {(isPending || isConfirming || isSuccess || writeError) && (
              <section className="col-span-full rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <h3 className="text-lg font-semibold">Transaction Status</h3>
                <div className="mt-4">
                  {isPending && (
                    <p className="text-amber-400">⏳ Waiting for wallet confirmation...</p>
                  )}
                  {isConfirming && (
                    <p className="text-cyan-400">⏳ Transaction confirming...</p>
                  )}
                  {isSuccess && (
                    <p className="text-emerald-400">✓ Payment created successfully!</p>
                  )}
                  {writeError && (
                    <p className="text-rose-400">✗ Error: {writeError.message}</p>
                  )}
                </div>
              </section>
            )}

            {/* Payment List - As Consumer */}
            <section className="col-span-full rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="text-lg font-semibold">Your Payments (As Consumer)</h3>
              <p className="mt-2 text-sm text-slate-400">
                Payments you&apos;ve sent to agents
              </p>
              
              {(consumerPaymentIds as `0x${string}`[] | undefined)?.length ? (
                <div className="mt-4 space-y-3">
                  {(consumerPaymentIds as `0x${string}`[]).slice(0, 5).map((paymentId) => (
                    <PaymentCard key={paymentId} paymentId={paymentId} isConsumer={true} />
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">No payments sent yet</p>
              )}
            </section>

            {/* Payment List - As Agent */}
            <section className="col-span-full rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-900/20 to-slate-950/80 p-6">
              <h3 className="text-lg font-semibold text-emerald-400">Received Payments (As Agent)</h3>
              <p className="mt-2 text-sm text-slate-400">
                Payments you&apos;ve received for your services
              </p>
              
              {(agentPaymentIds as `0x${string}`[] | undefined)?.length ? (
                <div className="mt-4 space-y-3">
                  {(agentPaymentIds as `0x${string}`[]).slice(0, 5).map((paymentId) => (
                    <PaymentCard key={paymentId} paymentId={paymentId} isConsumer={false} />
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">No payments received yet</p>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

function PaymentCard({ paymentId, isConsumer = true }: { paymentId: `0x${string}`, isConsumer?: boolean }) {
  const { writeContract, isPending } = useWriteContract()

  const { data: payment } = useReadContract({
    address: CONTRACT_ADDRESSES.paymentEscrow,
    abi: PaymentEscrowABI,
    functionName: 'getPayment',
    args: [paymentId]
  })

  const paymentData = payment as Payment | undefined

  const handleConfirm = () => {
    writeContract({
      address: CONTRACT_ADDRESSES.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'confirmCompletion',
      args: [paymentId]
    })
  }

  const handleDispute = () => {
    writeContract({
      address: CONTRACT_ADDRESSES.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'raiseDispute',
      args: [paymentId, 'Service not delivered as expected']
    })
  }

  const handleClaimExpired = () => {
    writeContract({
      address: CONTRACT_ADDRESSES.paymentEscrow,
      abi: PaymentEscrowABI,
      functionName: 'claimExpired',
      args: [paymentId]
    })
  }

  if (!paymentData) return null

  const statusColor = {
    0: 'text-amber-400 bg-amber-500/10',
    1: 'text-emerald-400 bg-emerald-500/10',
    2: 'text-rose-400 bg-rose-500/10',
    3: 'text-indigo-400 bg-indigo-500/10',
    4: 'text-slate-400 bg-slate-500/10',
    5: 'text-orange-400 bg-orange-500/10'
  }[paymentData.status] ?? 'text-slate-400 bg-slate-500/10'

  const isExpired = paymentData.expiresAt < Math.floor(Date.now() / 1000)

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 font-mono">
            {paymentId.slice(0, 10)}...{paymentId.slice(-8)}
          </p>
          <p className="mt-1 text-lg font-semibold">
            {formatEther(paymentData.amount)} AVAX
          </p>
          <p className="text-xs text-slate-400">
            {isConsumer ? 'To' : 'From'}: {isConsumer ? paymentData.agent.slice(0, 6) : paymentData.consumer.slice(0, 6)}...{isConsumer ? paymentData.agent.slice(-4) : paymentData.consumer.slice(-4)}
          </p>
        </div>
        <div className="text-right">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusColor}`}>
            {PaymentStatusLabels[paymentData.status]}
          </span>
          {paymentData.serviceRef && (
            <p className="mt-2 text-xs text-slate-500">{paymentData.serviceRef}</p>
          )}
        </div>
      </div>
      
      {/* Consumer actions */}
      {isConsumer && paymentData.status === 0 && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleConfirm}
            disabled={isPending}
            className="flex-1 rounded-lg bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-400 hover:bg-emerald-500/30 disabled:opacity-50"
          >
            ✓ Confirm
          </button>
          <button
            onClick={handleDispute}
            disabled={isPending}
            className="flex-1 rounded-lg bg-rose-500/20 px-4 py-2 text-sm font-semibold text-rose-400 hover:bg-rose-500/30 disabled:opacity-50"
          >
            ✗ Dispute
          </button>
        </div>
      )}

      {/* Agent actions - claim expired payments */}
      {!isConsumer && paymentData.status === 0 && isExpired && (
        <div className="mt-4">
          <button
            onClick={handleClaimExpired}
            disabled={isPending}
            className="w-full rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
          >
            💰 Claim Payment (Expired)
          </button>
        </div>
      )}

      {/* Status message for agent */}
      {!isConsumer && paymentData.status === 0 && !isExpired && (
        <div className="mt-4 text-sm text-slate-400">
          ⏳ Waiting for consumer to confirm...
        </div>
      )}

      {paymentData.status === 1 && (
        <div className="mt-4 text-sm text-emerald-400">
          ✓ Payment completed
        </div>
      )}
    </div>
  )
}
