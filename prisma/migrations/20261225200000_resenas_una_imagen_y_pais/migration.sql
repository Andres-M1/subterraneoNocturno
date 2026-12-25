-- Reseñas: una sola imagen y país. Solo toca la tabla Resena (nueva, sin publicar y vacía).

-- AlterTable
ALTER TABLE "Resena" DROP COLUMN "imagenesUrls",
ADD COLUMN     "imagenUrl" TEXT NOT NULL,
ADD COLUMN     "pais" TEXT NOT NULL;
