import { Catch, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';

@Catch()
export class ExcepcionesFilter implements ExceptionFilter {
  catch(exception: unknown, _host: ArgumentsHost): never {
    // TODO: Acordar el formato de error antes de registrar el filtro global.
    throw exception;
  }
}