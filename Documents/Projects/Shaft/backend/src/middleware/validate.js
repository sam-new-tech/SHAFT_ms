import { validationResult } from 'express-validator';
import { error } from '../utils/responses.js';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const messages = result.array().map((e) => e.msg);
    return error(res, messages[0], 400);
  }
  next();
}

export function parseId(paramName = 'id') {
  return (req, res, next) => {
    const id = parseInt(req.params[paramName], 10);
    if (!Number.isInteger(id) || id < 1) {
      return error(res, 'Invalid ID', 400);
    }
    req.parsedId = id;
    next();
  };
}
