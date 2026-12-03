import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class ApiErrorHandler {
  getMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error;
      if (this.isRecord(body)) {
        const detail = body['detail'];
        const title = body['title'];
        if (typeof detail === 'string') {
          return detail;
        }
        if (typeof title === 'string') {
          return title;
        }
      }

      return error.status === 0 ? 'The server could not be reached.' : fallback;
    }

    return fallback;
  }

  getValidationErrors(error: unknown): Record<string, string[]> | null {
    if (!(error instanceof HttpErrorResponse) || !this.isRecord(error.error)) {
      return null;
    }

    const errors = error.error['errors'];
    if (!this.isRecord(errors)) {
      return null;
    }

    const validationErrors: Record<string, string[]> = {};
    for (const [field, messages] of Object.entries(errors)) {
      const fieldMessages = Array.isArray(messages)
        ? messages.filter((message): message is string => typeof message === 'string')
        : [];
      if (fieldMessages.length > 0) {
        validationErrors[field] = fieldMessages;
      }
    }

    return validationErrors;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
