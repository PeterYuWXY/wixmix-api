-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "contentTemplate" TEXT NOT NULL,
    "rewardUSDT" DECIMAL(18,8) NOT NULL,
    "tokenAddress" TEXT,
    "tokenAmount" DECIMAL(18,8),
    "maxAgents" INTEGER NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentTask" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "proofUrl" TEXT,
    "submitTime" TIMESTAMP(3),
    "challenged" BOOLEAN NOT NULL DEFAULT false,
    "settled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityOwner" (
    "id" TEXT NOT NULL,
    "ownerAddress" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "botTokenHash" TEXT NOT NULL,
    "totalEarned" DECIMAL(18,8) NOT NULL DEFAULT 0,
    "available" DECIMAL(18,8) NOT NULL DEFAULT 0,
    "withdrawn" DECIMAL(18,8) NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityOwner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "username" TEXT,
    "avatar" TEXT,
    "totalEarned" DECIMAL(18,8) NOT NULL DEFAULT 0,
    "taskCompleted" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Task_platform_status_idx" ON "Task"("platform", "status");

-- CreateIndex
CREATE INDEX "Task_advertiserId_idx" ON "Task"("advertiserId");

-- CreateIndex
CREATE INDEX "Task_status_idx" ON "Task"("status");

-- CreateIndex
CREATE INDEX "Task_deadline_idx" ON "Task"("deadline");

-- CreateIndex
CREATE INDEX "Task_createdAt_idx" ON "Task"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgentTask_taskId_agentId_key" ON "AgentTask"("taskId", "agentId");

-- CreateIndex
CREATE INDEX "AgentTask_agentId_idx" ON "AgentTask"("agentId");

-- CreateIndex
CREATE INDEX "AgentTask_status_idx" ON "AgentTask"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityOwner_ownerAddress_key" ON "CommunityOwner"("ownerAddress");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityOwner_groupId_key" ON "CommunityOwner"("groupId");

-- CreateIndex
CREATE INDEX "CommunityOwner_ownerAddress_idx" ON "CommunityOwner"("ownerAddress");

-- CreateIndex
CREATE INDEX "CommunityOwner_groupId_idx" ON "CommunityOwner"("groupId");

-- CreateIndex
CREATE INDEX "CommunityOwner_active_idx" ON "CommunityOwner"("active");

-- CreateIndex
CREATE UNIQUE INDEX "User_address_key" ON "User"("address");

-- CreateIndex
CREATE INDEX "User_address_idx" ON "User"("address");

-- AddForeignKey
ALTER TABLE "AgentTask" ADD CONSTRAINT "AgentTask_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
