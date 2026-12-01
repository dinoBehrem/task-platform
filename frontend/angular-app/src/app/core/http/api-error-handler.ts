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

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
