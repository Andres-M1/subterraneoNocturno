-- Paso 1 de 2: agrega los links nuevos sin borrar nada.
-- Los PDF ya no se suben: pdfUrl pasa a aceptar vacío.
ALTER TABLE "Numero" ALTER COLUMN "pdfUrl" DROP NOT NULL;

-- Carpeta de Google Drive con el PDF (obligatoria en el formulario, no en la base).
ALTER TABLE "Numero" ADD COLUMN "linkCarpetaDrive" TEXT;

-- Flipbook opcional en FlipHTML5.
ALTER TABLE "Numero" ADD COLUMN "linkFlipbook" TEXT;
