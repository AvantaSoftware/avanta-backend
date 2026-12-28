// Genera contracts/producto-v1.yaml, el contrato backend -> frontend (D18).
// Uso: bun run contrato
import 'reflect-metadata';
import { mkdirSync, writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';

export async function generarContrato(): Promise<string> {
  // No abre conexiones: estos valores solo satisfacen la validación del entorno.
  process.env.DATABASE_URL ??= 'postgresql://contrato:contrato@127.0.0.1:5432/avanta_product';
  process.env.JWT_SECRET ??= 'solo-para-generar-el-contrato-openapi';

  const { AppModule } = await import('../src/app.module');
  const app = await NestFactory.create(AppModule, { logger: false });
  try {
    const documento = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('Avanta API del producto').setVersion('1.0.0').build(),
    );
    const limpio = JSON.parse(JSON.stringify(cleanupOpenApiDoc(documento)));
    return `${Bun.YAML.stringify(limpio, null, 2)}\n`;
  } finally {
    await app.close();
  }
}

async function principal(): Promise<void> {
  const contrato = await generarContrato();
  mkdirSync('contracts', { recursive: true });
  writeFileSync('contracts/producto-v1.yaml', contrato);
  console.log('contracts/producto-v1.yaml actualizado.');
}

if (require.main === module) {
  principal().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
