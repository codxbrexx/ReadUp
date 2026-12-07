import { identityErrorMessage } from './firebase';

describe('identityErrorMessage', () => {
  it('explains how to configure Firebase Auth when CONFIGURATION_NOT_FOUND occurs', () => {
    expect(identityErrorMessage({ code: 'auth/configuration-not-found' })).toContain(
      'Open Authentication in the Firebase Console',
    );
    expect(identityErrorMessage({ message: 'Firebase: Error (CONFIGURATION_NOT_FOUND).' })).toContain(
      'Open Authentication in the Firebase Console',
    );
  });

  it('handles disabled anonymous sign-in and network failures', () => {
    expect(identityErrorMessage({ code: 'auth/operation-not-allowed' })).toContain(
      'Anonymous sign-in is disabled',
    );
    expect(identityErrorMessage({ code: 'auth/network-request-failed' })).toContain(
      'Cannot reach the sign-in service',
    );
    expect(identityErrorMessage({ code: 'auth/invalid-api-key' })).toContain(
      'Firebase Authentication configuration is invalid',
    );
    expect(identityErrorMessage(new Error('unknown'))).toBe(
      'Could not create your learner profile. Please reload the page.',
    );
  });
});

