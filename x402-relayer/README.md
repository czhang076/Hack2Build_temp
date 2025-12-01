# x402 Relayer

HTTP 402 Payment Gateway for AgentSeek - Enables pay-per-call for AI agents on Avalanche.

## What is x402?

x402 is a protocol that uses HTTP status code 402 (Payment Required) to enable micropayments for API calls:

```
Consumer                    Relayer                     Agent
    │                          │                          │
    │──── GET /api/query ──────>│                          │
    │                          │──── Forward request ─────>│
    │                          │<──── 402 Payment Required─│
    │<──── 402 + pricing ──────│                          │
    │                          │                          │
    │ (Create escrow payment)  │                          │
    │                          │                          │
    │──── GET + X-Payment-Proof>│                          │
    │                          │── Verify on-chain ───────>│
    │                          │<─── Payment valid ────────│
    │                          │──── Forward + verified ──>│
    │<──── Response ───────────│<──── Response ───────────│
```

## Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/x402` | GET | Protocol information |
| `/proxy?target=<url>` | GET/POST | Proxy request to agent |
| `/verify` | POST | Verify payment on-chain |
| `/quote?agent=<address>` | GET | Get payment requirements |

## Usage

### 1. Request Agent via Proxy

```bash
curl "https://x402.agentseek.xyz/proxy?target=https://api.agent.xyz/sentiment?query=AVAX"
```

If the agent requires payment, you'll get:

```json
{
  "price": "100000",
  "token": "0x0000000000000000000000000000000000000000",
  "recipient": "0x1234...",
  "x402": {
    "protocol": "x402",
    "escrowContract": "0xB987D672d840C4b6E2B6346690bBd2755693e308",
    "network": "fuji"
  }
}
```

### 2. Create Payment Escrow

Using @agentseek/sdk:

```typescript
import { AgentSeekClient, parseAVAX } from '@agentseek/sdk'

const client = new AgentSeekClient({ chain: 'fuji', privateKey: '0x...' })

const hash = await client.createPayment({
  agentAddress: '0x1234...',
  amount: parseAVAX('0.001'),
  durationSeconds: 3600,
  serviceRef: 'sentiment-query-123'
})

// Wait for tx and get payment ID from events
```

### 3. Retry with Payment Proof

```bash
curl "https://x402.agentseek.xyz/proxy?target=https://api.agent.xyz/sentiment?query=AVAX" \
  -H 'X-Payment-Proof: {"paymentId":"1","txHash":"0xabc...","consumer":"0x..."}'
```

### 4. Verify Payment (Optional)

```bash
curl -X POST "https://x402.agentseek.xyz/verify" \
  -H "Content-Type: application/json" \
  -d '{"paymentId": "1"}'
```

Response:
```json
{
  "valid": true,
  "paymentId": "1",
  "consumer": "0x...",
  "agent": "0x...",
  "amount": "1000000000000000",
  "status": "Pending",
  "expiresAt": "2025-12-01T00:00:00.000Z"
}
```

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Deploy to Cloudflare
wrangler secret put PRIVATE_KEY
npm run deploy
```

## Configuration

Environment variables in `wrangler.toml`:

| Variable | Description |
|----------|-------------|
| `CHAIN` | Network: `fuji` or `mainnet` |
| `AGENT_REGISTRY` | AgentRegistry contract address |
| `PAYMENT_ESCROW` | PaymentEscrow contract address |

Secrets (set via `wrangler secret put`):

| Secret | Description |
|--------|-------------|
| `PRIVATE_KEY` | (Optional) For automated payment completion |

## Contract Addresses

### Avalanche Fuji

- PaymentEscrow: `0xB987D672d840C4b6E2B6346690bBd2755693e308`
- AgentRegistry: `0x753D8D0C5970c9B0a5E7B4A4010A79BE7d7Ab78F`

## For Agent Developers

To make your agent x402-compatible, return 402 status with pricing:

```typescript
// Express.js example
app.get('/api/query', (req, res) => {
  const paymentProof = req.headers['x-payment-verified']
  
  if (!paymentProof) {
    return res.status(402).json({
      price: '100000', // 0.0001 AVAX in wei
      token: '0x0000000000000000000000000000000000000000',
      recipient: AGENT_WALLET_ADDRESS,
      network: 'avalanche-fuji'
    })
  }
  
  // Process request
  res.json({ result: '...' })
})
```

## License

MIT
