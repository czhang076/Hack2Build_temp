/**
 * ServiceAgreement ABI
 * SLA templates and compliance tracking
 */

export const ServiceAgreementABI = [
  // View functions
  {
    type: 'function',
    name: 'getTemplate',
    inputs: [{ name: 'templateId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'agent', type: 'address' },
          { name: 'category', type: 'uint8' },
          { name: 'name', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'minPrice', type: 'uint256' },
          { name: 'maxLatencyMs', type: 'uint32' },
          { name: 'minUptime', type: 'uint16' },
          { name: 'minSuccessRate', type: 'uint16' },
          { name: 'createdAt', type: 'uint64' },
          { name: 'isActive', type: 'bool' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgreement',
    inputs: [{ name: 'agreementId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'templateId', type: 'uint256' },
          { name: 'consumer', type: 'address' },
          { name: 'paymentId', type: 'uint256' },
          { name: 'agreedPrice', type: 'uint256' },
          { name: 'startedAt', type: 'uint64' },
          { name: 'status', type: 'uint8' }
        ],
        type: 'tuple'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getTemplatesByCategory',
    inputs: [
      { name: 'category', type: 'uint8' },
      { name: 'offset', type: 'uint256' },
      { name: 'limit', type: 'uint256' }
    ],
    outputs: [
      {
        components: [
          { name: 'agent', type: 'address' },
          { name: 'category', type: 'uint8' },
          { name: 'name', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'minPrice', type: 'uint256' },
          { name: 'maxLatencyMs', type: 'uint32' },
          { name: 'minUptime', type: 'uint16' },
          { name: 'minSuccessRate', type: 'uint16' },
          { name: 'createdAt', type: 'uint64' },
          { name: 'isActive', type: 'bool' }
        ],
        type: 'tuple[]'
      },
      { type: 'uint256[]' }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'isAgreementCompliant',
    inputs: [{ name: 'agreementId', type: 'uint256' }],
    outputs: [{ type: 'bool' }],
    stateMutability: 'view'
  },
  // Write functions
  {
    type: 'function',
    name: 'createTemplate',
    inputs: [
      { name: 'category', type: 'uint8' },
      { name: 'name', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'minPrice', type: 'uint256' },
      { name: 'maxLatencyMs', type: 'uint32' },
      { name: 'minUptime', type: 'uint16' },
      { name: 'minSuccessRate', type: 'uint16' }
    ],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'acceptTemplate',
    inputs: [
      { name: 'templateId', type: 'uint256' },
      { name: 'paymentId', type: 'uint256' },
      { name: 'agreedPrice', type: 'uint256' }
    ],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'reportMetrics',
    inputs: [
      { name: 'agreementId', type: 'uint256' },
      { name: 'latencyMs', type: 'uint32' },
      { name: 'uptime', type: 'uint16' },
      { name: 'successRate', type: 'uint16' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // Events
  {
    type: 'event',
    name: 'TemplateCreated',
    inputs: [
      { name: 'templateId', type: 'uint256', indexed: true },
      { name: 'agent', type: 'address', indexed: true },
      { name: 'category', type: 'uint8', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'AgreementCreated',
    inputs: [
      { name: 'agreementId', type: 'uint256', indexed: true },
      { name: 'templateId', type: 'uint256', indexed: true },
      { name: 'consumer', type: 'address', indexed: true }
    ]
  },
  {
    type: 'event',
    name: 'MetricsReported',
    inputs: [
      { name: 'agreementId', type: 'uint256', indexed: true },
      { name: 'latencyMs', type: 'uint32', indexed: false },
      { name: 'uptime', type: 'uint16', indexed: false },
      { name: 'successRate', type: 'uint16', indexed: false }
    ]
  }
] as const
