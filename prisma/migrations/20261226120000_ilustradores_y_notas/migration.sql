-- Ilustradores y notas. Solo crea tablas nuevas: no toca las existentes.

-- CreateTable
CREATE TABLE "Ilustrador" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombreNormalizado" TEXT NOT NULL,
    "imagenUrl" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "linkInstagram" TEXT,
    "linkSitioWeb" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ilustrador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Nota" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "autor" TEXT,
    "texto" TEXT,
    "paginasUrls" TEXT[],
    "ilustradorId" TEXT,
    "bandaId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Nota_pkey" PRIMARY KEY ("id"),
    -- Agregado a mano: nunca de un ilustrador y de una banda a la vez.
    -- Sin dueño sí puede quedar, si se borra el ilustrador o la banda.
    CONSTRAINT "Nota_un_solo_duenio" CHECK (num_nonnulls("ilustradorId", "bandaId") <= 1)
);

-- CreateIndex
CREATE UNIQUE INDEX "Ilustrador_nombreNormalizado_key" ON "Ilustrador"("nombreNormalizado");

-- CreateIndex
CREATE INDEX "Nota_ilustradorId_fecha_idx" ON "Nota"("ilustradorId", "fecha");

-- CreateIndex
CREATE INDEX "Nota_bandaId_fecha_idx" ON "Nota"("bandaId", "fecha");

-- AddForeignKey
ALTER TABLE "Nota" ADD CONSTRAINT "Nota_ilustradorId_fkey" FOREIGN KEY ("ilustradorId") REFERENCES "Ilustrador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nota" ADD CONSTRAINT "Nota_bandaId_fkey" FOREIGN KEY ("bandaId") REFERENCES "Banda"("id") ON DELETE SET NULL ON UPDATE CASCADE;
