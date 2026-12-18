export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_CONFIGURED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'UNEXPECTED';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly userMessage: string;
  public readonly causeDetail?: unknown;

  constructor(code: AppErrorCode, userMessage: string, causeDetail?: unknown) {
    super(userMessage);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.causeDetail = causeDetail;
  }
}

export function normalizeAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(
      'UNEXPECTED',
      'Une erreur inattendue est survenue. Veuillez réessayer.',
      error.message
    );
  }

  return new AppError(
    'UNEXPECTED',
    'Une erreur inattendue est survenue. Veuillez réessayer.',
    error
  );
}

export function reportAppError(error: unknown, context: string): AppError {
  const normalized = normalizeAppError(error);
  if (import.meta.env.DEV) {
    console.error(`[NIOKO:${context}]`, normalized.code, normalized.causeDetail ?? normalized.message);
  }
  return normalized;
}
