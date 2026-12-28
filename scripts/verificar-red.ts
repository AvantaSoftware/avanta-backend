// Verifica desde el servidor del backend que las API internas exigen TLS y credencial (V9).
// Uso: DATOS_URL=... DATOS_TOKEN=... IA_URL=... IA_TOKEN=... bun run scripts/verificar-red.ts
// Las URL deben apuntar a un GET protegido.

export type Servicio = { nombre: string; url: string; token: string };
export type Resultado = { servicio: string; control: string; ok: boolean; detalle: string };

const LIMITE_MS = 5000;

async function estadoDe(url: string, token?: string): Promise<number | string> {
  try {
    const respuesta = await fetch(url, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
      redirect: 'manual',
      signal: AbortSignal.timeout(LIMITE_MS),
    });
    return respuesta.status;
  } catch (error) {
    // fetch también falla aquí cuando el certificado no es válido para el nombre DNS.
    return `sin respuesta (${(error as { code?: string }).code ?? (error as Error).name})`;
  }
}

export async function verificarServicio({ nombre, url, token }: Servicio): Promise<Resultado[]> {
  const rechazado = (estado: number | string) => estado === 401 || estado === 403;
  const [anonimo, invalido, valido] = await Promise.all([
    estadoDe(url),
    estadoDe(url, 'credencial-invalida'),
    estadoDe(url, token),
  ]);
  const resultado = (control: string, ok: boolean, detalle: number | string): Resultado => ({
    servicio: nombre,
    control,
    ok,
    detalle: String(detalle),
  });

  return [
    resultado('tls', new URL(url).protocol === 'https:', new URL(url).protocol),
    resultado('sin_token', anonimo === 401, anonimo),
    resultado('token_invalido', rechazado(invalido), invalido),
    resultado('token_valido', typeof valido === 'number' && valido >= 200 && valido < 300, valido),
  ];
}

async function principal(): Promise<void> {
  const servicios = ['DATOS', 'IA'].map((prefijo) => {
    const url = process.env[`${prefijo}_URL`];
    const token = process.env[`${prefijo}_TOKEN`];
    if (!url || !token) {
      throw new Error(`Faltan ${prefijo}_URL o ${prefijo}_TOKEN.`);
    }
    return { nombre: prefijo.toLowerCase(), url, token };
  });

  const resultados = (await Promise.all(servicios.map(verificarServicio))).flat();
  console.table(resultados);
  if (resultados.some((r) => !r.ok)) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  principal().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
