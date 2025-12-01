// Auto-generated ABI for AgentSeek contracts
// Generated from Solidity contracts at contracts/src/

export const AgentRegistryABI = [
  // --- View Functions ---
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
        type: 'tuple[]'
      },
      { type: 'uint256[]' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgentsByCategory',
    inputs: [
      { name: 'category', type: 'string' },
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
        type: 'tuple[]'
      },
      { type: 'uint256[]' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'ownerToId',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'hasAgent',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ type: 'bool' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'minStakeAmount',
    inputs: [],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'ownerOf',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ type: 'address' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'balanceOf',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view'
  },
  // --- Write Functions ---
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
    name: 'stake',
    inputs: [],
    outputs: [],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'unstake',
    inputs: [
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'updateMetadataURI',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'newMetadataURI', type: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // --- Events ---
  {
    type: 'event',
    name: 'AgentRegistered',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'name', type: 'string', indexed: false },
      { name: 'category', type: 'string', indexed: true },
      { name: 'endpoint', type: 'string', indexed: false },
      { name: 'price', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AgentStaked',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AgentUnstaked',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'ReputationUpdated',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'newReputation', type: 'uint256', indexed: false },
      { name: 'reason', type: 'string', indexed: false }
    ]
  }
] as const

export const PaymentEscrowABI = [
  // --- View Functions ---
  {
    type: 'function',
    name: 'getPayment',
    inputs: [{ name: 'paymentId', type: 'bytes32' }],
    outputs: [
      {
        components: [
          { name: 'consumer', type: 'address' },
          { name: 'agent', type: 'address' },
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint96' },
          { name: 'createdAt', type: 'uint32' },
          { name: 'expiresAt', type: 'uint32' },
          { name: 'completedAt', type: 'uint32' },
          { name: 'status', type: 'uint8' },
          { name: 'serviceRef', type: 'string' },
          { name: 'disputeReason', type: 'string' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getConsumerPayments',
    inputs: [{ name: 'consumer', type: 'address' }],
    outputs: [{ type: 'bytes32[]' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgentPayments',
    inputs: [{ name: 'agent', type: 'address' }],
    outputs: [{ type: 'bytes32[]' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'calculateFee',
    inputs: [{ name: 'amount', type: 'uint256' }],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'protocolFeeBps',
    inputs: [],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'allowedTokens',
    inputs: [{ name: 'token', type: 'address' }],
    outputs: [{ type: 'bool' }],
    stateMutability: 'view'
  },
  // --- Write Functions ---
  {
    type: 'function',
    name: 'createPayment',
    inputs: [
      { name: 'agent', type: 'address' },
      { name: 'token', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'duration', type: 'uint256' },
      { name: 'serviceRef', type: 'string' }
    ],
    outputs: [{ type: 'bytes32' }],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'confirmCompletion',
    inputs: [{ name: 'paymentId', type: 'bytes32' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'raiseDispute',
    inputs: [
      { name: 'paymentId', type: 'bytes32' },
      { name: 'reason', type: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'cancelPayment',
    inputs: [{ name: 'paymentId', type: 'bytes32' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'claimExpired',
    inputs: [{ name: 'paymentId', type: 'bytes32' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // --- Events ---
  {
    type: 'event',
    name: 'PaymentCreated',
    inputs: [
      { name: 'paymentId', type: 'bytes32', indexed: true },
      { name: 'consumer', type: 'address', indexed: true },
      { name: 'agent', type: 'address', indexed: true },
      { name: 'token', type: 'address', indexed: false },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'expiresAt', type: 'uint256', indexed: false },
      { name: 'serviceRef', type: 'string', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'PaymentCompleted',
    inputs: [
      { name: 'paymentId', type: 'bytes32', indexed: true },
      { name: 'agent', type: 'address', indexed: true },
      { name: 'amountAfterFee', type: 'uint256', indexed: false },
      { name: 'fee', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'PaymentDisputed',
    inputs: [
      { name: 'paymentId', type: 'bytes32', indexed: true },
      { name: 'consumer', type: 'address', indexed: true },
      { name: 'reason', type: 'string', indexed: false }
    ]
  }
] as const

export const ServiceAgreementABI = [
  // --- View Functions ---
  {
    type: 'function',
    name: 'getTemplate',
    inputs: [{ name: 'templateId', type: 'bytes32' }],
    outputs: [
      {
        components: [
          { name: 'agent', type: 'address' },
          { name: 'name', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'category', type: 'uint8' },
          { name: 'basePrice', type: 'uint256' },
          { name: 'maxResponseTime', type: 'uint32' },
          { name: 'minUptime', type: 'uint32' },
          { name: 'maxErrorRate', type: 'uint32' },
          { name: 'validityPeriod', type: 'uint32' },
          { name: 'isActive', type: 'bool' },
          { name: 'metadataURI', type: 'string' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgreement',
    inputs: [{ name: 'agreementId', type: 'bytes32' }],
    outputs: [
      {
        components: [
          { name: 'templateId', type: 'bytes32' },
          { name: 'consumer', type: 'address' },
          { name: 'agent', type: 'address' },
          { name: 'paymentId', type: 'bytes32' },
          { name: 'agreedPrice', type: 'uint96' },
          { name: 'startTime', type: 'uint32' },
          { name: 'endTime', type: 'uint32' },
          { name: 'status', type: 'uint8' },
          { name: 'requestDetails', type: 'string' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getMetrics',
    inputs: [{ name: 'agreementId', type: 'bytes32' }],
    outputs: [
      {
        components: [
          { name: 'responseTime', type: 'uint32' },
          { name: 'uptime', type: 'uint32' },
          { name: 'errorRate', type: 'uint32' },
          { name: 'reportedAt', type: 'uint32' },
          { name: 'isCompliant', type: 'bool' },
          { name: 'proofURI', type: 'string' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgentTemplates',
    inputs: [{ name: 'agent', type: 'address' }],
    outputs: [{ type: 'bytes32[]' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getConsumerAgreements',
    inputs: [{ name: 'consumer', type: 'address' }],
    outputs: [{ type: 'bytes32[]' }],
    stateMutability: 'view'
  },
  // --- Write Functions ---
  {
    type: 'function',
    name: 'createTemplate',
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'category', type: 'uint8' },
      { name: 'basePrice', type: 'uint256' },
      { name: 'maxResponseTime', type: 'uint32' },
      { name: 'minUptime', type: 'uint32' },
      { name: 'maxErrorRate', type: 'uint32' },
      { name: 'validityPeriod', type: 'uint32' },
      { name: 'metadataURI', type: 'string' }
    ],
    outputs: [{ type: 'bytes32' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'acceptTemplate',
    inputs: [
      { name: 'templateId', type: 'bytes32' },
      { name: 'agreedPrice', type: 'uint256' },
      { name: 'paymentId', type: 'bytes32' },
      { name: 'requestDetails', type: 'string' }
    ],
    outputs: [{ type: 'bytes32' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'completeAgreement',
    inputs: [{ name: 'agreementId', type: 'bytes32' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'raiseDispute',
    inputs: [{ name: 'agreementId', type: 'bytes32' }],
    outputs: [],
    stateMutability: 'nonpayable'
  }
] as const

export const ReputationOracleABI = [
  // --- View Functions ---
  {
    type: 'function',
    name: 'getProfile',
    inputs: [{ name: 'agentTokenId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'agentTokenId', type: 'uint256' },
          { name: 'agentOwner', type: 'address' },
          {
            name: 'dimensions',
            type: 'tuple[4]',
            components: [
              { name: 'score', type: 'uint16' },
              { name: 'updatedAt', type: 'uint32' },
              { name: 'sampleCount', type: 'uint32' }
            ]
          },
          { name: 'aggregateScore', type: 'uint16' },
          { name: 'lastUpdated', type: 'uint32' },
          { name: 'totalReports', type: 'uint32' },
          { name: 'isActive', type: 'bool' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAggregateScore',
    inputs: [{ name: 'agentTokenId', type: 'uint256' }],
    outputs: [{ type: 'uint16' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getDimensionScores',
    inputs: [{ name: 'agentTokenId', type: 'uint256' }],
    outputs: [
      { name: 'quality', type: 'uint16' },
      { name: 'reliability', type: 'uint16' },
      { name: 'speed', type: 'uint16' },
      { name: 'value', type: 'uint16' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'calculateAggregate',
    inputs: [
      { name: 'quality', type: 'uint16' },
      { name: 'reliability', type: 'uint16' },
      { name: 'speed', type: 'uint16' },
      { name: 'value', type: 'uint16' }
    ],
    outputs: [{ type: 'uint16' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getTrackedAgents',
    inputs: [],
    outputs: [{ type: 'uint256[]' }],
    stateMutability: 'view'
  },
  // --- Events ---
  {
    type: 'event',
    name: 'ScoreReported',
    inputs: [
      { name: 'agentTokenId', type: 'uint256', indexed: true },
      { name: 'reporter', type: 'address', indexed: true },
      { name: 'quality', type: 'uint16', indexed: false },
      { name: 'reliability', type: 'uint16', indexed: false },
      { name: 'speed', type: 'uint16', indexed: false },
      { name: 'value', type: 'uint16', indexed: false },
      { name: 'proofURI', type: 'string', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AggregateScoreUpdated',
    inputs: [
      { name: 'agentTokenId', type: 'uint256', indexed: true },
      { name: 'oldScore', type: 'uint16', indexed: false },
      { name: 'newScore', type: 'uint16', indexed: false },
      { name: 'totalReports', type: 'uint32', indexed: false }
    ]
  }
] as const

// Contract addresses (set via environment variables)
export const CONTRACT_ADDRESSES = {
  agentRegistry: (process.env.NEXT_PUBLIC_AGENT_REGISTRY ?? '0x0000000000000000000000000000000000000000') as `0x${string}`,
  paymentEscrow: (process.env.NEXT_PUBLIC_PAYMENT_ESCROW ?? '0x0000000000000000000000000000000000000000') as `0x${string}`,
  serviceAgreement: (process.env.NEXT_PUBLIC_SERVICE_AGREEMENT ?? '0x0000000000000000000000000000000000000000') as `0x${string}`,
  reputationOracle: (process.env.NEXT_PUBLIC_REPUTATION_ORACLE ?? '0x0000000000000000000000000000000000000000') as `0x${string}`,
} as const

export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const

export const isContractDeployed = (address: `0x${string}`) => address !== ZERO_ADDRESS

// Payment status enum mapping
export const PaymentStatus = {
  Pending: 0,
  Completed: 1,
  Disputed: 2,
  Refunded: 3,
  Cancelled: 4,
  Expired: 5
} as const

export const PaymentStatusLabels: Record<number, string> = {
  0: 'Pending',
  1: 'Completed',
  2: 'Disputed',
  3: 'Refunded',
  4: 'Cancelled',
  5: 'Expired'
}

// Agreement status enum mapping
export const AgreementStatus = {
  Draft: 0,
  Active: 1,
  Completed: 2,
  Violated: 3,
  Disputed: 4,
  Cancelled: 5,
  Expired: 6
} as const

export const AgreementStatusLabels: Record<number, string> = {
  0: 'Draft',
  1: 'Active',
  2: 'Completed',
  3: 'Violated',
  4: 'Disputed',
  5: 'Cancelled',
  6: 'Expired'
}

// Service category enum mapping
export const ServiceCategory = {
  Inference: 0,
  DataAnalysis: 1,
  Automation: 2,
  Trading: 3,
  Content: 4,
  Custom: 5
} as const

export const ServiceCategoryLabels: Record<number, string> = {
  0: 'Inference',
  1: 'Data Analysis',
  2: 'Automation',
  3: 'Trading',
  4: 'Content',
  5: 'Custom'
}
