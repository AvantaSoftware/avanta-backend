import { afterAll, describe, expect, it } from 'bun:test';
import { verificarServicio } from '../../scripts/verificar-red';

const TOKEN = 'token-de-prueba';

function servidor(responder: (autorizacion: string | null) => number) {
  return Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch: (peticion) =>
      new Response(null, { status: responder(peticion.headers.get('authorization')) }),
  });
}

const protegido = servidor((auth) => (auth === `Bearer ${TOKEN}` ? 200 : 401));
const abierto = servidor(() => 200);
const cerrado = servidor(() => 401);

afterAll(() => {
  protegido.stop(true);
  abierto.stop(true);
  cerrado.stop(true);
});

async function fallos(url: string): Promise<string[]> {
  const resultados = await verificarServicio({ nombre: 'datos', url, token: TOKEN });
  return resultados.filter((r) => !r.ok).map((r) => r.control);
}

describe('verificarServicio', () => {
  it('solo marca la falta de TLS en un servicio que exige su token', async () => {
    expect(await fallos(protegido.url.href)).toEqual(['tls']);
  });

  it('detecta un servicio que responde sin token o con uno inválido', async () => {
    expect(await fallos(abierto.url.href)).toEqual(['tls', 'sin_token', 'token_invalido']);
  });

  it('detecta una credencial propia que no funciona', async () => {
    expect(await fallos(cerrado.url.href)).toEqual(['tls', 'token_valido']);
  });

  it('no da por bueno un servicio inalcanzable', async () => {
    expect(await fallos('https://127.0.0.1:1/')).toEqual([
      'sin_token',
      'token_invalido',
      'token_valido',
    ]);
  });

  it('nunca incluye el token en el resultado', async () => {
    const resultados = await verificarServicio({
      nombre: 'datos',
      url: abierto.url.href,
      token: TOKEN,
    });

    expect(JSON.stringify(resultados)).not.toContain(TOKEN);
  });
});
