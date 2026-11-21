/** Error shape mirrors 12-api-conventions: { code, message, details, requestId }. */
export class ApiError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.code = code;
    this.details = details;
    this.requestId = `req_${Math.random().toString(36).slice(2, 9)}`;
  }
}
