-- Bandas. Solo crea una tabla nueva y su índice: no toca las existentes.


-- CreateTable
CREATE TABLE "Banda" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombreNormalizado" TEXT NOT NULL,
    "imagenUrl" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "genero" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "linkInstagram" TEXT,
    "linkBandcamp" TEXT,
    "linkSpotify" TEXT,
    "linkYoutube" TEXT,
    "linkSitioWeb" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Banda_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Banda_nombreNormalizado_key" ON "Banda"("nombreNormalizado");

