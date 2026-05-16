import { HttpErrorResponse } from '@angular/common/http';

export function apiError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 404) return 'The requested item was not found.';
    if (typeof error.error === 'string') return error.error;
    if (Array.isArray(error.error)) return error.error.map((item) => item.description ?? item.code ?? JSON.stringify(item)).join(', ');
    if (error.error?.message) return error.error.message;
    return `${error.status} ${error.statusText || 'API error'}`;
  }
  return 'Something went wrong.';
}
