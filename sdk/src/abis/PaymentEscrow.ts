/**
 * PaymentEscrow ABI
 * x402-style escrow payments for AI agent services
 */

export const PaymentEscrowABI = [
  // View functions
  {
    type: 'function',
    name: 'getPayment',
    inputs: [{ name: 'paymentId', type: 'uint256' }],
    outputs: [
      {
        components: [
          { name: 'consumer', type: 'address' },
          { name: 'agent', type: 'address' },
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'fee', type: 'uint256' },
          { name: 'createdAt', type: 'uint64' },
          { name: 'expiresAt', type: 'uint64' },
          { name: 'status', type: 'uint8' },
          { name: 'serviceRef', type: 'string' }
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
    outputs: [{ type: 'uint256[]' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getAgentPayments',
    inputs: [{ name: 'agent', type: 'address' }],
    outputs: [{ type: 'uint256[]' }],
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
    name: 'calculateFee',
    inputs: [{ name: 'amount', type: 'uint256' }],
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
  // Write functions
  {
    type: 'function',
    name: 'createPayment',
    inputs: [
      { name: 'agent', type: 'address' },
      { name: 'token', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'durationSeconds', type: 'uint256' },
      { name: 'serviceRef', type: 'string' }
    ],
    outputs: [{ type: 'uint256' }],
    stateMutability: 'payable'
  },
  {
    type: 'function',
    name: 'confirmCompletion',
    inputs: [{ name: 'paymentId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'raiseDispute',
    inputs: [
      { name: 'paymentId', type: 'uint256' },
      { name: 'reason', type: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'cancelPayment',
    inputs: [{ name: 'paymentId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'claimExpired',
    inputs: [{ name: 'paymentId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  // Events
  {
    type: 'event',
    name: 'PaymentCreated',
    inputs: [
      { name: 'paymentId', type: 'uint256', indexed: true },
      { name: 'consumer', type: 'address', indexed: true },
      { name: 'agent', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'PaymentCompleted',
    inputs: [
      { name: 'paymentId', type: 'uint256', indexed: true },
      { name: 'agent', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'PaymentDisputed',
    inputs: [
      { name: 'paymentId', type: 'uint256', indexed: true },
      { name: 'disputedBy', type: 'address', indexed: true },
      { name: 'reason', type: 'string', indexed: false }
    ]
  },
  {
    type: 'event',
    name: 'PaymentCancelled',
    inputs: [
      { name: 'paymentId', type: 'uint256', indexed: true },
      { name: 'consumer', type: 'address', indexed: true }
    ]
  }
] as const
