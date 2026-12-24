-- Agenda de recitales. Solo crea una tabla nueva: no toca las existentes.

-- CreateTable
CREATE TABLE "Recital" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TEXT,
    "lugar" TEXT NOT NULL,
    "ciudad" TEXT NOT NULL,
    "flyerUrl" TEXT NOT NULL,
    "linkEntradas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recital_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Recital_fecha_idx" ON "Recital"("fecha");
