-- A quién mandar el comprobante de la transferencia. Solo agrega una columna
-- opcional: no toca los recitales ya cargados.

-- AlterTable
ALTER TABLE "Recital" ADD COLUMN     "contactoComprobante" TEXT;
