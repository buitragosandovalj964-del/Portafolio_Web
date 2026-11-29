-- CreateTable
CREATE TABLE "EventoHistorico" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "severidad" TEXT NOT NULL,
    "latitud" DOUBLE PRECISION NOT NULL,
    "longitud" DOUBLE PRECISION NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "fuente" TEXT NOT NULL,
    "enlace" TEXT NOT NULL,
    "magnitud" DOUBLE PRECISION,
    "registrado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventoHistorico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuscripcionAlerta" (
    "id" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "latitud" DOUBLE PRECISION NOT NULL,
    "longitud" DOUBLE PRECISION NOT NULL,
    "radioKm" INTEGER NOT NULL DEFAULT 500,
    "magnitudMinima" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuscripcionAlerta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EventoHistorico_fecha_idx" ON "EventoHistorico"("fecha");

-- CreateIndex
CREATE INDEX "EventoHistorico_categoria_idx" ON "EventoHistorico"("categoria");

-- CreateIndex
CREATE UNIQUE INDEX "SuscripcionAlerta_correo_latitud_longitud_key" ON "SuscripcionAlerta"("correo", "latitud", "longitud");
