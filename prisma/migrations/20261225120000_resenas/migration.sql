-- Reseñas. Solo crea una tabla nueva y su índice: no toca las existentes.

-- CreateTable
CREATE TABLE "Resena" (
    "id" TEXT NOT NULL,
    "banda" TEXT NOT NULL,
    "disco" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "imagenesUrls" TEXT[],
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resena_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resena_creadoEn_idx" ON "Resena"("creadoEn");
