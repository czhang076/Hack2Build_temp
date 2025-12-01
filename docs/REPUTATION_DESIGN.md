# AgentSeek Reputation System Design

## 🎯 设计目标

1. **防止 Sybil 攻击** - 不能轻易创建多个高信誉 agent
2. **防止 Stake-and-Run** - 不能刷完信誉后立即撤走资金
3. **激励长期良好行为** - 持续提供优质服务应获得奖励
4. **惩罚恶意行为** - 作恶应付出代价

---

## 📊 当前实现 (v1.0 - Hackathon MVP)

```solidity
reputation = BASE_REPUTATION (10) 
           + stake_bonus (1 per 0.1 AVAX)
           + tx_bonus (2 per successful tx)
           - unstake_penalty (1 per 0.1 AVAX withdrawn)
```

### 问题
- ❌ 没有时间锁定机制
- ❌ 没有争议/slashing 机制
- ❌ 成功交易容易自刷

---

## 🚀 推荐实现 (v2.0 - Production)

### 多维度信任分数

```
TrustScore = f(StakeWeight, HistoryWeight, TimeWeight, VerificationBonus)
```

### 1. Stake Weight (质押权重) - 40%

```solidity
// 质押必须锁定 7 天才计入信誉
// 防止快进快出套利
struct StakeInfo {
    uint96 amount;
    uint32 lockedUntil;  // 锁定到期时间
    uint32 lastStakeTime;
}

stakeWeight = (lockedStake / 0.1 ether) * STAKE_MULTIPLIER
```

### 2. History Weight (历史权重) - 35%

```solidity
// 成功率比总数更重要
struct TxHistory {
    uint32 successCount;
    uint32 failCount;
    uint32 disputeCount;
}

successRate = successCount / (successCount + failCount + disputeCount)
historyWeight = successCount * successRate * HISTORY_MULTIPLIER
```

### 3. Time Weight (时间权重) - 15%

```solidity
// 老号比新号更可信
// 每存活 30 天 +1 分
ageInDays = (block.timestamp - registeredAt) / 1 days
timeWeight = min(ageInDays / 30, MAX_TIME_BONUS)
```

### 4. Verification Bonus (验证加成) - 10%

```solidity
// 通过 KYC/审计的 agent 获得加成
verificationBonus = isVerified ? VERIFICATION_MULTIPLIER : 0
```

---

## ⚔️ Slashing 机制 (惩罚)

### 触发条件

| 违规行为 | 惩罚 |
|---------|------|
| 服务不可用 (SLA < 95%) | -10% stake |
| 返回错误数据 | -20% stake |
| 用户争议 (仲裁失败) | -30% stake |
| 恶意行为 (rug pull) | -100% stake + 永久封禁 |

### 实现

```solidity
function slash(uint256 tokenId, uint256 percentage, string reason) 
    external 
    onlyRole(ARBITRATOR_ROLE) 
{
    uint256 slashAmount = agents[tokenId].stakedAmount * percentage / 100;
    agents[tokenId].stakedAmount -= slashAmount;
    agents[tokenId].reputation = BASE_REPUTATION; // 重置信誉
    
    // 罚没的资金进入保险池，用于补偿受害用户
    insurancePool += slashAmount;
    
    emit AgentSlashed(tokenId, slashAmount, reason);
}
```

---

## 🔒 Anti-Gaming 机制

### 1. 时间锁定

```solidity
// Stake 后 7 天内不能 unstake
function stake() external payable {
    stakeInfo[tokenId].lockedUntil = block.timestamp + MIN_STAKE_LOCK_TIME;
}

function unstake(uint256 amount) external {
    require(block.timestamp >= stakeInfo[tokenId].lockedUntil, "Still locked");
}
```

### 2. 自刷检测

```solidity
// 同一钱包调用同一 agent 的交易不计入信誉
function recordSuccessfulTransaction(address caller, uint256 agentId) external {
    require(ownerOf(agentId) != caller, "Self-service not counted");
}
```

### 3. 冷却期

```solidity
// Unstake 后 24 小时内不能重新 stake (防止套利)
mapping(uint256 => uint256) public lastUnstakeTime;

function stake() external payable {
    require(
        block.timestamp >= lastUnstakeTime[tokenId] + UNSTAKE_COOLDOWN,
        "Cooldown active"
    );
}
```

---

## 📈 信誉衰减 (Decay)

长期不活跃的 agent 信誉应该逐渐降低：

```solidity
// 每 30 天没有交易，信誉 -5%
function calculateCurrentReputation(uint256 tokenId) public view returns (uint96) {
    uint256 daysSinceLastTx = (block.timestamp - lastTxTime[tokenId]) / 1 days;
    uint256 decayPeriods = daysSinceLastTx / 30;
    
    uint96 baseRep = agents[tokenId].reputation;
    for (uint i = 0; i < decayPeriods && baseRep > BASE_REPUTATION; i++) {
        baseRep = baseRep * 95 / 100; // -5%
    }
    
    return max(baseRep, BASE_REPUTATION);
}
```

---

## 🏆 与其他协议对比

| 协议 | 信誉机制 |
|------|---------|
| **Chainlink** | Stake + 历史表现 + 节点多样性 |
| **EigenLayer** | Restaking + Slashing conditions |
| **The Graph** | Stake + Query performance + Curation |
| **Livepeer** | Stake + Transcoding performance |
| **AgentSeek** | Stake + Tx history + Time + Verification |

---

## 🎮 Hackathon vs Production

### Hackathon MVP (当前)
- ✅ 基础 stake/unstake
- ✅ 简单信誉计算
- ✅ 验证标记
- ❌ 没有时间锁
- ❌ 没有 slashing

### Production Ready
- ✅ 时间锁定机制
- ✅ 多维度信誉
- ✅ Slashing 机制
- ✅ 争议仲裁
- ✅ 信誉衰减
- ✅ 保险池

---

## 📚 参考资料

1. [EigenLayer Slashing Design](https://docs.eigenlayer.xyz/)
2. [Chainlink Staking v0.2](https://blog.chain.link/chainlink-staking-v0-2/)
3. [The Graph Curator Guide](https://thegraph.com/docs/)
4. [Proof of Stake Slashing](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/)
