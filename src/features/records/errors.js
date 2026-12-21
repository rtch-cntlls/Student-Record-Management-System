export class RecordActionError extends Error {
  constructor(message, { code = 'RECORD_ACTION_ERROR', status = 400, cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = 'RecordActionError';
    this.code = code;
    this.status = status;
  }

  toPayload() {
    return {
      error: this.message,
      code: this.code,
      status: this.status,
    };
  }
}

export class UnauthorizedRecordError extends RecordActionError {
  constructor(message = 'Unauthorized') {
    super(message, { code: 'UNAUTHORIZED', status: 401 });
    this.name = 'UnauthorizedRecordError';
  }
}

export class ValidationRecordError extends RecordActionError {
  constructor(message) {
    super(message, { code: 'VALIDATION_ERROR', status: 400 });
    this.name = 'ValidationRecordError';
  }
}

export function toActionErrorPayload(err, fallbackMessage = 'Something went wrong.') {
  if (err instanceof RecordActionError) {
    return err.toPayload();
  }
  return {
    error: err?.message || fallbackMessage,
    code: err?.code || 'INTERNAL_ERROR',
    status: 500,
  };
}
