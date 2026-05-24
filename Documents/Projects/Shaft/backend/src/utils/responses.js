export function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

export function error(res, message, code = 400) {
  return res.status(code).json({ success: false, message, code });
}

export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}
