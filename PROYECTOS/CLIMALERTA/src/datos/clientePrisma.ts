import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

function crearCliente(): PrismaClient {
  const adaptador = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter: adaptador });
}

/** Instancia única (evita abrir conexiones nuevas en cada recarga en desarrollo). */
export const clientePrisma = globalParaPrisma.prisma ?? crearCliente();

if (process.env.NODE_ENV !== "production") globalParaPrisma.prisma = clientePrisma;
