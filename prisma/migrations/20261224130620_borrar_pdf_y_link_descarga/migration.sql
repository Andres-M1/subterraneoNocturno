-- Paso 2 de 2: borra las columnas que ya no usa el código.
-- Los PDF ya no se suben a la web.
ALTER TABLE "Numero" DROP COLUMN "pdfUrl";

-- Reemplazado por linkCarpetaDrive.
ALTER TABLE "Numero" DROP COLUMN "linkDescarga";
