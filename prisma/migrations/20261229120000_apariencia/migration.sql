CREATE TABLE "Apariencia" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "tema" TEXT NOT NULL,

    CONSTRAINT "Apariencia_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Apariencia_una_sola_fila" CHECK ("id" = 1)
);
