import { ErrorRequestHandler } from 'express';
import { HttpError } from '../utils/http-error';
import mongoose from 'mongoose';

// Não envia stack trace, URI, credenciais ou detalhes internos ao consumidor da API.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const validation = err instanceof mongoose.Error.ValidationError;
  const status = err instanceof HttpError ? err.statusCode : validation ? 400 : 500;
  const message = err instanceof HttpError ? err.message : validation ? 'Dados inválidos: verifique os campos e seus limites.' : 'Erro interno do servidor.';
  if (status === 500) console.error('Falha interna ao processar requisição.');
  res.status(status).json({ erro: message });
};
