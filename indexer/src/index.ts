import { ponder } from "ponder:registry";
import { agent, stakeEvent, payment, reputationScore, scoreReport, stats } from "ponder:schema";

// ============================================================
// AgentRegistry Event Handlers
// ============================================================

ponder.on("AgentRegistry:AgentRegistered", async ({ event, context }) => {
  // Create agent record
  await context.db.insert(agent).values({
    id: event.args.tokenId.toString(),
    tokenId: event.args.tokenId,
    owner: event.args.owner,
    name: event.args.name,
    category: event.args.category,
    endpoint: event.args.endpoint,
    metadataURI: "",
    price: event.args.price,
    stakedAmount: 0n,
    reputation: 10n, // BASE_REPUTATION
    totalTx: 0,
    registeredAt: Number(event.block.timestamp),
    isVerified: false,
    updatedAt: Number(event.block.timestamp),
  });

  // Update global stats
  await context.db
    .insert(stats)
    .values({
      id: "global",
      totalAgents: 1,
      totalStaked: 0n,
      totalPayments: 0,
      totalPaymentVolume: 0n,
      avgReputation: 10,
      updatedAt: Number(event.block.timestamp),
    })
    .onConflictDoUpdate((row) => ({
      totalAgents: row.totalAgents + 1,
      updatedAt: Number(event.block.timestamp),
    }));
});

ponder.on("AgentRegistry:AgentStaked", async ({ event, context }) => {
  // Record stake event
  await context.db.insert(stakeEvent).values({
    id: `${event.transaction.hash}-${event.log.logIndex}`,
    tokenId: event.args.tokenId,
    eventType: "stake",
    amount: event.args.amount,
    totalStake: event.args.newTotal,
    timestamp: Number(event.block.timestamp),
    txHash: event.transaction.hash,
  });

  // Update agent's staked amount
  await context.db
    .update(agent, { id: event.args.tokenId.toString() })
    .set({
      stakedAmount: event.args.newTotal,
      updatedAt: Number(event.block.timestamp),
    });

  // Update global stats
  await context.db
    .insert(stats)
    .values({
      id: "global",
      totalAgents: 0,
      totalStaked: event.args.amount,
      totalPayments: 0,
      totalPaymentVolume: 0n,
      avgReputation: 0,
      updatedAt: Number(event.block.timestamp),
    })
    .onConflictDoUpdate((row) => ({
      totalStaked: row.totalStaked + event.args.amount,
      updatedAt: Number(event.block.timestamp),
    }));
});

ponder.on("AgentRegistry:AgentUnstaked", async ({ event, context }) => {
  // Record unstake event
  await context.db.insert(stakeEvent).values({
    id: `${event.transaction.hash}-${event.log.logIndex}`,
    tokenId: event.args.tokenId,
    eventType: "unstake",
    amount: event.args.amount,
    totalStake: 0n, // Will be updated by the contract
    timestamp: Number(event.block.timestamp),
    txHash: event.transaction.hash,
  });

  // Update global stats
  await context.db
    .insert(stats)
    .values({
      id: "global",
      totalAgents: 0,
      totalStaked: 0n,
      totalPayments: 0,
      totalPaymentVolume: 0n,
      avgReputation: 0,
      updatedAt: Number(event.block.timestamp),
    })
    .onConflictDoUpdate((row) => ({
      totalStaked: row.totalStaked - event.args.amount,
      updatedAt: Number(event.block.timestamp),
    }));
});

ponder.on("AgentRegistry:AgentVerified", async ({ event, context }) => {
  await context.db
    .update(agent, { id: event.args.tokenId.toString() })
    .set({
      isVerified: true,
      updatedAt: Number(event.block.timestamp),
    });
});

ponder.on("AgentRegistry:ReputationUpdated", async ({ event, context }) => {
  await context.db
    .update(agent, { id: event.args.tokenId.toString() })
    .set({
      reputation: BigInt(event.args.newScore),
      updatedAt: Number(event.block.timestamp),
    });
});

ponder.on("AgentRegistry:MetadataURIUpdated", async ({ event, context }) => {
  await context.db
    .update(agent, { id: event.args.tokenId.toString() })
    .set({
      metadataURI: event.args.newURI,
      updatedAt: Number(event.block.timestamp),
    });
});

// ============================================================
// PaymentEscrow Event Handlers
// ============================================================

ponder.on("PaymentEscrow:PaymentCreated", async ({ event, context }) => {
  await context.db.insert(payment).values({
    id: event.args.paymentId,
    consumer: event.args.consumer,
    agentAddress: event.args.agent,
    token: event.args.token,
    amount: event.args.amount,
    fee: 0n,
    status: "pending",
    serviceRef: event.args.serviceRef,
    createdAt: Number(event.block.timestamp),
    expiresAt: Number(event.args.expiresAt),
    updatedAt: Number(event.block.timestamp),
  });

  // Update global stats
  await context.db
    .insert(stats)
    .values({
      id: "global",
      totalAgents: 0,
      totalStaked: 0n,
      totalPayments: 1,
      totalPaymentVolume: event.args.amount,
      avgReputation: 0,
      updatedAt: Number(event.block.timestamp),
    })
    .onConflictDoUpdate((row) => ({
      totalPayments: row.totalPayments + 1,
      totalPaymentVolume: row.totalPaymentVolume + event.args.amount,
      updatedAt: Number(event.block.timestamp),
    }));
});

ponder.on("PaymentEscrow:PaymentCompleted", async ({ event, context }) => {
  await context.db
    .update(payment, { id: event.args.paymentId })
    .set({
      status: "completed",
      fee: event.args.fee,
      completedAt: Number(event.block.timestamp),
      updatedAt: Number(event.block.timestamp),
    });
});

ponder.on("PaymentEscrow:PaymentDisputed", async ({ event, context }) => {
  await context.db
    .update(payment, { id: event.args.paymentId })
    .set({
      status: "disputed",
      updatedAt: Number(event.block.timestamp),
    });
});

// ============================================================
// ReputationOracle Event Handlers
// ============================================================

ponder.on("ReputationOracle:ScoreReported", async ({ event, context }) => {
  // Calculate aggregate score
  const aggregate = (event.args.quality + event.args.reliability + event.args.speed + event.args.value) / 4;

  await context.db.insert(scoreReport).values({
    id: `${event.transaction.hash}-${event.log.logIndex}`,
    tokenId: event.args.agentTokenId,
    reporter: event.args.reporter,
    aggregateScore: aggregate,
    timestamp: Number(event.block.timestamp),
    txHash: event.transaction.hash,
  });
});

ponder.on("ReputationOracle:AggregateScoreUpdated", async ({ event, context }) => {
  // Update reputation score record
  await context.db
    .insert(reputationScore)
    .values({
      id: event.args.agentTokenId.toString(),
      tokenId: event.args.agentTokenId,
      quality: 0,
      reliability: 0,
      speed: 0,
      value: 0,
      aggregateScore: event.args.newScore,
      reportCount: Number(event.args.totalReports),
      lastUpdated: Number(event.block.timestamp),
      isActive: true,
    })
    .onConflictDoUpdate({
      aggregateScore: event.args.newScore,
      reportCount: Number(event.args.totalReports),
      lastUpdated: Number(event.block.timestamp),
    });

  // Update agent's reputation
  await context.db
    .update(agent, { id: event.args.agentTokenId.toString() })
    .set({
      reputation: BigInt(event.args.newScore),
      updatedAt: Number(event.block.timestamp),
    });
});
