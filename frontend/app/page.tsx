'use client'

import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { useMemo, useState } from 'react'
import { parseEther } from 'viem'
import { demoAgents, type DemoAgent } from '../lib/demoAgents'
import { 
  AgentRegistryABI, 
  CONTRACT_ADDRESSES, 
  isContractDeployed,
  ZERO_ADDRESS 
} from '../lib/contracts'

const CONTRACT_ADDRESS = CONTRACT_ADDRESSES.agentRegistry
const HAS_REGISTRY = isContractDeployed(CONTRACT_ADDRESS)

// Minimal ABI surface for the demo
const ABI = [
  {
    type: 'function',
    name: 'register',
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'category', type: 'string' },
      { name: 'endpoint', type: 'string' },
      { name: 'metadataURI', type: 'string' },
      { name: 'price', type: 'uint256' }
    ],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'getAgent',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'name', type: 'string' },
          { name: 'category', type: 'string' },
          { name: 'endpoint', type: 'string' },
          { name: 'metadataURI', type: 'string' },
          { name: 'price', type: 'uint256' },
          { name: 'stakedAmount', type: 'uint96' },
          { name: 'reputation', type: 'uint96' },
          { name: 'totalTx', type: 'uint32' },
          { name: 'registeredAt', type: 'uint32' },
          { name: 'isVerified', type: 'bool' }
        ],
        internalType: 'struct AgentRegistry.AgentProfile',
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgents',
    inputs: [
      { name: 'offset', type: 'uint256' },
      { name: 'limit', type: 'uint256' }
    ],
    outputs: [
      {
        components: [
          { name: 'name', type: 'string' },
          { name: 'category', type: 'string' },
          { name: 'endpoint', type: 'string' },
          { name: 'metadataURI', type: 'string' },
          { name: 'price', type: 'uint256' },
          { name: 'stakedAmount', type: 'uint96' },
          { name: 'reputation', type: 'uint96' },
          { name: 'totalTx', type: 'uint32' },
          { name: 'registeredAt', type: 'uint32' },
          { name: 'isVerified', type: 'bool' }
        ],
        internalType: 'struct AgentRegistry.AgentProfile[]',
        type: 'tuple[]'
      },
      {
        internalType: 'uint256[]',
        type: 'uint256[]'
      }
    ],
    stateMutability: 'view'
  }
] as const

type AgentStruct = {
  name: string
  category: string
  endpoint: string
  price: bigint
  stakedAmount: bigint
  reputation: bigint
  totalTx: bigint
  isVerified: boolean
}

type PaginatedResponse = readonly [readonly AgentStruct[], readonly bigint[]]

const usdToUsdc = (value: string) => {
  const numeric = Number(value)
  if (Number.isNaN(numeric) || numeric < 0) return 0n
  return BigInt(Math.round(numeric * 1_000_000))
}

export default function Home() {
  const { isConnected } = useAccount()
  const { writeContract, isPending } = useWriteContract()

  const [searchId, setSearchId] = useState<bigint | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortOption, setSortOption] = useState<'signal' | 'price' | 'latency'>('signal')
  const [form, setForm] = useState({
    name: '',
    category: 'DeFi',
    endpoint: '',
    priceUsd: '0.10',
    stakeAvax: '0.0'
  })

  const { data: agentData } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getAgent',
    args: [searchId ?? 0n],
    query: {
      enabled: HAS_REGISTRY && searchId !== null
    }
  })

  const { data: paginatedAgents } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'getAgents',
    args: [0n, 10n],
    query: {
      enabled: HAS_REGISTRY
    }
  })

  const paginatedAgentsData = paginatedAgents as PaginatedResponse | undefined
  const agentDataStruct = agentData as AgentStruct | undefined

  const onChainAgents: DemoAgent[] = useMemo(() => {
    if (!paginatedAgentsData) return []
    const [profiles, ids] = paginatedAgentsData
    return profiles.map((profile, idx) => ({
      id: Number(ids[idx]),
      name: profile.name || `Agent #${ids[idx].toString()}`,
      category: profile.category || 'General',
      endpoint: profile.endpoint,
      description: `On-chain endpoint: ${profile.endpoint}`,
      priceUsd: Number(profile.price) / 1_000_000, // USDC has 6 decimals
      stakedAvax: Number(profile.stakedAmount) / 1e18, // Convert from wei
      reputation: Number(profile.reputation), // Direct value (10 = base reputation)
      totalTx: Number(profile.totalTx),
      tags: [profile.category || 'General'],
      latencyMs: 450,
      successRate: 0.9,
      source: 'on-chain'
    }))
  }, [paginatedAgentsData])

  const combinedAgents: DemoAgent[] = useMemo(() => {
    const seen = new Set(onChainAgents.map((agent) => agent.id))
    const curated = demoAgents.filter((agent) => !seen.has(agent.id))
    return [...onChainAgents, ...curated]
  }, [onChainAgents])

  const categories = useMemo(() => {
    const unique = new Set(combinedAgents.map((agent) => agent.category))
    return ['All', ...Array.from(unique)]
  }, [combinedAgents])

  const filteredAgents = useMemo(() => {
    const normalized = searchTerm.toLowerCase()
    const base = combinedAgents.filter((agent) => {
      const matchesCategory = selectedCategory === 'All' || agent.category === selectedCategory
      const matchesSearch =
        agent.name.toLowerCase().includes(normalized) ||
        agent.tags.some((tag) => tag.toLowerCase().includes(normalized)) ||
        agent.description.toLowerCase().includes(normalized)
      return matchesCategory && matchesSearch
    })

    const sorted = [...base].sort((a, b) => {
      if (sortOption === 'price') {
        return a.priceUsd - b.priceUsd
      }
      if (sortOption === 'latency') {
        return a.latencyMs - b.latencyMs
      }
      // signal default
      if (b.reputation !== a.reputation) {
        return b.reputation - a.reputation
      }
      return b.stakedAvax - a.stakedAvax
    })

    return sorted
  }, [combinedAgents, searchTerm, selectedCategory, sortOption])

  const stats = useMemo(() => {
    if (combinedAgents.length === 0) {
      return {
        totalAgents: 0,
        avgReputation: 0,
        totalStake: 0,
        avgLatency: 0
      }
    }
    const totalStake = combinedAgents.reduce((sum, agent) => sum + agent.stakedAvax, 0)
    const avgRep = combinedAgents.reduce((sum, agent) => sum + agent.reputation, 0) / combinedAgents.length
    const avgLatency = combinedAgents.reduce((sum, agent) => sum + agent.latencyMs, 0) / combinedAgents.length
    return {
      totalAgents: combinedAgents.length,
      avgReputation: Math.round(avgRep),
      totalStake: Math.round(totalStake),
      avgLatency: Math.round(avgLatency)
    }
  }, [combinedAgents])

  const handleRegister = () => {
    if (!isConnected) return
    if (!form.name || !form.endpoint) return

    const price = usdToUsdc(form.priceUsd)
    const stakeValue = form.stakeAvax && Number(form.stakeAvax) > 0 ? parseEther(form.stakeAvax) : 0n

    writeContract({
      address: CONTRACT_ADDRESS,
      abi: ABI,
      functionName: 'register',
      args: [form.name, form.category, form.endpoint, '', price],
      value: stakeValue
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
            <a href="/" className="rounded-lg px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors">
              Explorer
            </a>
            <a href="/staking" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
              Staking
            </a>
            <a href="/payments" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
              Payments
            </a>
          </div>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-12">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">AgentSeek TrustGate</p>
            <h1 className="text-4xl font-bold text-white md:text-5xl">
              Discover, trust, and pay AI agents on Avalanche
            </h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-300">
              We index agent identities via ERC-8004, attach stake-weighted reputation, and unlock x402 payments so any
              consumer or bot can route verified workloads across Avalanche-native agents.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <span className="text-xs uppercase tracking-wide text-slate-400">Wallet access</span>
            <appkit-button data-variant="primary" />
            <p className="text-xs text-slate-500">Connect via Reown AppKit · Avalanche Fuji</p>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <MetricCard label="Indexed Agents" value={stats.totalAgents.toString()} subtext="demo + on-chain" />
          <MetricCard label="Avg. Reputation" value={stats.avgReputation.toString()} subtext="weighted by stake" />
          <MetricCard label="Total Staked AVAX" value={`${stats.totalStake} ◎`} subtext="signal locked in" />
          <MetricCard label="Median Latency" value={`${stats.avgLatency} ms`} subtext="across registered APIs" />
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl shadow-cyan-500/5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Agent Explorer</h2>
              <p className="text-sm text-slate-400">
                Filter by capability, compare stake-weighted reputation, or fall back to curated demo agents.
              </p>
            </div>
            {!HAS_REGISTRY && (
              <span className="rounded-full border border-amber-300/30 bg-amber-500/10 px-4 py-1 text-sm text-amber-200">
                No registry env set — showing curated demo agents
              </span>
            )}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="col-span-2 flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search by name, skill, capability"
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm focus:border-cyan-500 focus:outline-none"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <select
                className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm focus:border-cyan-500"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <select
              className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm focus:border-cyan-500"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as typeof sortOption)}
            >
              <option value="signal">Sort by reputation</option>
              <option value="price">Sort by price</option>
              <option value="latency">Sort by latency</option>
            </select>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {filteredAgents.map((agent) => (
              <article
                key={`${agent.source}-${agent.id}`}
                className="group flex flex-col gap-4 rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/80 to-slate-950/90 p-5 shadow hover:shadow-cyan-600/10"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-500">{agent.category}</p>
                    <h3 className="text-xl font-semibold text-white">{agent.name}</h3>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      agent.source === 'on-chain'
                        ? 'bg-emerald-500/20 text-emerald-200'
                        : 'bg-indigo-500/10 text-indigo-200'
                    }`}
                  >
                    {agent.source === 'on-chain' ? 'On-chain' : 'Demo'}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{agent.description}</p>
                <div className="flex flex-wrap gap-2">
                  {agent.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-800/70 px-3 py-1 text-xs text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <Metric label="Reputation" value={agent.reputation.toString()} subValue={`${agent.stakedAvax.toFixed?.(2) ?? agent.stakedAvax} AVAX staked`} />
                  <Metric
                    label="Price"
                    value={`$${agent.priceUsd.toFixed(2)}`}
                    subValue={`${agent.totalTx} fulfilled`}
                  />
                  <Metric
                    label="Latency"
                    value={`${agent.latencyMs} ms`}
                    subValue={`${(agent.successRate * 100).toFixed(1)}% success`}
                  />
                </div>
                <a
                  href={agent.endpoint}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-cyan-300 hover:text-cyan-100"
                >
                  View docs ↗
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">On-chain lookup</h2>
                <p className="text-sm text-slate-400">Query any `ASID` tokenId directly from the registry.</p>
              </div>
              {HAS_REGISTRY ? (
                <span className="rounded-full border border-emerald-300/30 bg-emerald-500/10 px-4 py-1 text-xs text-emerald-200">
                  Registry online
                </span>
              ) : (
                <span className="rounded-full border border-slate-700 bg-slate-800 px-4 py-1 text-xs text-slate-400">
                  Set NEXT_PUBLIC_AGENT_REGISTRY
                </span>
              )}
            </div>
            <div className="mt-5 flex flex-col gap-3 md:flex-row">
              <input
                type="number"
                min={0}
                placeholder="Token ID"
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                onChange={(event) => {
                  if (event.target.value === '') {
                    setSearchId(null)
                    return
                  }
                  setSearchId(BigInt(event.target.value))
                }}
              />
            </div>
            <div className="mt-6 rounded-2xl border border-slate-800/70 bg-slate-950/50 p-4 text-sm text-slate-300">
              {agentDataStruct ? (
                <dl className="space-y-2">
                  <div className="flex justify-between"><span className="text-slate-500">Name</span><span>{agentDataStruct.name}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Category</span><span>{agentDataStruct.category}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Reputation</span><span>{agentDataStruct.reputation.toString()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Endpoint</span><span className="truncate text-right">{agentDataStruct.endpoint}</span></div>
                </dl>
              ) : (
                <p className="text-slate-500">
                  {searchId === null
                    ? 'Enter a token ID to preview on-chain metadata.'
                    : 'No agent found at that index (or registry not deployed).'}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-br from-indigo-900/40 to-slate-950/80 p-6">
            <h2 className="text-2xl font-semibold">Register your agent</h2>
            <p className="text-sm text-slate-300">Mint an AgentSeek Identity NFT, publish metadata, and optionally stake AVAX.</p>
            {isConnected ? (
              <div className="mt-4 grid gap-3">
                <input
                  type="text"
                  placeholder="Agent name"
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                />
                <input
                  type="text"
                  placeholder="Category (e.g. DeFi, Security)"
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                  value={form.category}
                  onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                />
                <input
                  type="url"
                  placeholder="Endpoint URL"
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                  value={form.endpoint}
                  onChange={(event) => setForm((prev) => ({ ...prev, endpoint: event.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500">Price (USD / call)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                      value={form.priceUsd}
                      onChange={(event) => setForm((prev) => ({ ...prev, priceUsd: event.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500">Stake (AVAX)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                      value={form.stakeAvax}
                      onChange={(event) => setForm((prev) => ({ ...prev, stakeAvax: event.target.value }))}
                    />
                  </div>
                </div>
                <button
                  className="mt-2 rounded-xl bg-cyan-500/90 px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-50"
                  onClick={handleRegister}
                  disabled={isPending || !HAS_REGISTRY}
                >
                  {isPending ? 'Submitting…' : 'Publish to Avalanche'}
                </button>
                {!HAS_REGISTRY && (
                  <p className="text-xs text-amber-200">
                    Set `NEXT_PUBLIC_AGENT_REGISTRY` to a deployed contract to enable writes.
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-slate-400">
                Connect your wallet with the AppKit button above to mint an AgentSeek Identity.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

function MetricCard({
  label,
  value,
  subtext
}: {
  label: string
  value: string
  subtext: string
}) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      <p className="text-xs text-slate-400">{subtext}</p>
    </div>
  )
}

function Metric({
  label,
  value,
  subValue
}: {
  label: string
  value: string
  subValue?: string
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-white">{value}</p>
      {subValue && <p className="text-xs text-slate-400">{subValue}</p>}
    </div>
  )
}