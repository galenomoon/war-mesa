-- CreateTable
CREATE TABLE "Room" (
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Room_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "RoomPlayer" (
    "id" TEXT NOT NULL,
    "roomCode" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "objectiveId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoomPlayer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomEvent" (
    "sequence" SERIAL NOT NULL,
    "id" TEXT NOT NULL,
    "roomCode" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoomEvent_pkey" PRIMARY KEY ("sequence")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoomPlayer_tokenHash_key" ON "RoomPlayer"("tokenHash");

-- CreateIndex
CREATE INDEX "RoomPlayer_roomCode_idx" ON "RoomPlayer"("roomCode");

-- CreateIndex
CREATE UNIQUE INDEX "RoomEvent_id_key" ON "RoomEvent"("id");

-- CreateIndex
CREATE INDEX "RoomEvent_roomCode_sequence_idx" ON "RoomEvent"("roomCode", "sequence");

-- AddForeignKey
ALTER TABLE "RoomPlayer" ADD CONSTRAINT "RoomPlayer_roomCode_fkey" FOREIGN KEY ("roomCode") REFERENCES "Room"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomEvent" ADD CONSTRAINT "RoomEvent_roomCode_fkey" FOREIGN KEY ("roomCode") REFERENCES "Room"("code") ON DELETE CASCADE ON UPDATE CASCADE;
