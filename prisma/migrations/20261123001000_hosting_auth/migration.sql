-- CreateTable
CREATE TABLE "hosting_auth_user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hosting_auth_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hosting_auth_session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "hosting_auth_session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hosting_auth_account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hosting_auth_account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hosting_auth_verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hosting_auth_verification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hosting_auth_user_email_key" ON "hosting_auth_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "hosting_auth_session_token_key" ON "hosting_auth_session"("token");

-- CreateIndex
CREATE INDEX "hosting_auth_session_userId_idx" ON "hosting_auth_session"("userId");

-- CreateIndex
CREATE INDEX "hosting_auth_account_userId_idx" ON "hosting_auth_account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "hosting_auth_account_providerId_accountId_key" ON "hosting_auth_account"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "hosting_auth_verification_identifier_idx" ON "hosting_auth_verification"("identifier");

-- AddForeignKey
ALTER TABLE "hosting_auth_session" ADD CONSTRAINT "hosting_auth_session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "hosting_auth_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hosting_auth_account" ADD CONSTRAINT "hosting_auth_account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "hosting_auth_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

