import { Injectable, NotFoundException, type PipeTransform } from '@nestjs/common';

/** Characters allowed in ids that become Firestore document ids (slugs, auto ids, dictionary words). */
export const DOC_ID_PATTERN = /^[A-Za-z0-9_'-]{1,80}$/;

/**
 * Rejects path parameters that could not be a document id (for example ones containing "/"),
 * so they surface as 404 instead of an internal Firestore error.
 */
@Injectable()
export class DocIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (typeof value !== 'string' || !DOC_ID_PATTERN.test(value)) {
      throw new NotFoundException('Resource not found.');
    }
    return value;
  }
}
