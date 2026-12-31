-- Datos para pagar la entrada por transferencia. Solo agrega dos columnas
-- opcionales: no toca los recitales ya cargados.

-- AlterTable
ALTER TABLE "Recital" ADD COLUMN     "aliasTransferencia" TEXT,
ADD COLUMN     "titularTransferencia" TEXT;
