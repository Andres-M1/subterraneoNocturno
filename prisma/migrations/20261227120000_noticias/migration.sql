-- Noticias. Solo crea una tabla nueva y su índice: no toca las existentes.

-- CreateTable
CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "texto" TEXT,
    "link" TEXT,
    "imagenUrl" TEXT NOT NULL,
    "destacada" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Noticia_fecha_idx" ON "Noticia"("fecha");
