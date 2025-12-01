/**
 * AgentRegistry ABI
 * Core identity layer for AI agents on Avalanche
 */

export const AgentRegistryABI = [
  // View functions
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
    name: 'totalAgents',
    inputs: [],
    outputs: [{ type: 'uint256' }],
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
    name: 'VERSION',
    inputs: [],
    outputs: [{ type: 'string' }],
    stateMutability: 'view'
  },
  // Write functions
  {
    type: 'function',
    name: 'register',
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'category', type: 'string' },
      { name: 'endpoint', type: 'string' },
      { name: 'price', type: 'uint256' }
    ],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'stake',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'unstake',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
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
      { name: 'metadataURI', type: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // Events
  {
    type: 'event',
    name: 'AgentRegistered',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'name', type: 'string', indexed: false },
      { name: 'category', type: 'string', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AgentStaked',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'totalStake', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AgentUnstaked',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'remaining', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'ReputationUpdated',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'newScore', type: 'uint256', indexed: false }
    ]
  }
] as const
