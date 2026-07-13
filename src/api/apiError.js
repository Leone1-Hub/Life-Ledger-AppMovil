export class ApiError extends Error {
  constructor({ code, status, message, details = [] }) {
    super(message || 'Request failed');
    this.name = 'ApiError';
    this.code = code || 'UNKNOWN';
    this.status = status || 0;
    this.details = details;
  }

  get isNetworkError() {
    return this.code === 'NETWORK_ERROR' || this.status === 0;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

export function fromResponse(status, body) {
  const error = body && body.error ? body.error : {};
  return new ApiError({
    code: error.code || 'HTTP_ERROR',
    status,
    message: error.message || `Request failed (${status})`,
    details: error.details || [],
  });
}

export function networkError(message = 'Network request failed') {
  return new ApiError({ code: 'NETWORK_ERROR', status: 0, message });
}

export default ApiError;
