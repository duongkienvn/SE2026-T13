import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/infrastructure/api/errors.ts';
import { inboxErrorMessage } from '../../src/features/notifications/status.ts';

test('a count fenced during offline transition explains connectivity, not an unverified ACL change', () => {
  const error = new ApiError('session-changed', {
    code: 'RESOURCE_ACCESS_CHANGED',
  });
  assert.match(inboxErrorMessage(error, false), /offline/i);
  assert.doesNotMatch(inboxErrorMessage(error, false), /Access changed/);
  assert.match(inboxErrorMessage(error, true), /Access changed/);
});
