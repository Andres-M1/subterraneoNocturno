-- CreateTable
CREATE TABLE "IntentoLogin" (
    "ip" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "venceEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IntentoLogin_pkey" PRIMARY KEY ("ip")
);
