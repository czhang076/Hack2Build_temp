/**
 * ReputationOracle ABI
 * Multi-dimensional reputation scoring system
 */

export const ReputationOracleABI = [
  // View functions
  {
    type: 'function',
    name: 'getReputationProfile',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'quality', type: 'uint16' },
          { name: 'reliability', type: 'uint16' },
          { name: 'speed', type: 'uint16' },
          { name: 'value', type: 'uint16' },
          { name: 'aggregateScore', type: 'uint16' },
          { name: 'reportCount', type: 'uint32' },
          { name: 'lastUpdated', type: 'uint64' },
          { name: 'isActive', type: 'bool' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getDimensionScores',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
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
    name: 'getWeights',
    inputs: [],
    outputs: [
      { name: 'quality', type: 'uint8' },
      { name: 'reliability', type: 'uint8' },
      { name: 'speed', type: 'uint8' },
      { name: 'value', type: 'uint8' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getTrackedAgents',
    inputs: [],
    outputs: [{ type: 'uint256[]' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'agentRegistry',
    inputs: [],
    outputs: [{ type: 'address' }],
    stateMutability: 'view'
  },
  // Write functions
  {
    type: 'function',
    name: 'submitScoreReport',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'quality', type: 'uint16' },
      { name: 'reliability', type: 'uint16' },
      { name: 'speed', type: 'uint16' },
      { name: 'value', type: 'uint16' },
      { name: 'proofURI', type: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'batchSubmitScores',
    inputs: [
      { name: 'tokenIds', type: 'uint256[]' },
      { name: 'qualities', type: 'uint16[]' },
      { name: 'reliabilities', type: 'uint16[]' },
      { name: 'speeds', type: 'uint16[]' },
      { name: 'values', type: 'uint16[]' },
      { name: 'proofURIs', type: 'string[]' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'syncToRegistry',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // Events
  {
    type: 'event',
    name: 'ScoreReported',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'reporter', type: 'address', indexed: true },
      { name: 'aggregateScore', type: 'uint16', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'ScoreSynced',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'score', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'WeightsUpdated',
    inputs: [
      { name: 'quality', type: 'uint8', indexed: false },
      { name: 'reliability', type: 'uint8', indexed: false },
      { name: 'speed', type: 'uint8', indexed: false },
      { name: 'value', type: 'uint8', indexed: false }
    ]
  }
] as const
