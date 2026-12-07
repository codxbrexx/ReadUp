'use client';

import {
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithPopup,
  linkWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import Image from 'next/image';
import { type FormEvent, useRef, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Field, Input } from '@/components/ui/field';
import { getClientAuth } from '@/lib/firebase';
import { useIdentity } from './auth-store';

type Mode = 'link' | 'sign-in' | 'reset';

function accountError(error: unknown, google = false) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
  switch (code) {
    case 'auth/email-already-in-use':
    case 'auth/credential-already-in-use':
      return 'This email already has an account. Choose Sign in to switch to it, or use another email to keep this guest profile.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Check your email and password, or request a password reset.';
    case 'auth/weak-password':
      return 'Choose a stronger password.';
    case 'auth/account-exists-with-different-credential':
      return 'Sign in with the method you originally used for this email address.';
    case 'auth/popup-blocked':
      return 'Allow pop-ups for ReadUp and try Google again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google window closed. Try again when you’re ready.';
    case 'auth/unauthorized-domain':
      return 'This website needs to be added to Firebase’s authorized domains.';
    case 'auth/operation-not-allowed':
      return google
        ? 'Google sign-in is disabled in Firebase Authentication.'
        : 'Email and password sign-in is disabled in Firebase Authentication.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.';
    default:
      return 'The account request could not be completed. Check your connection and try again.';
  }
}

export function AccountScreen() {
  const { status, email: accountEmail, error: identityError } = useIdentity();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'email' | 'google' | null>(null);
  const switchConfirmation = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmSwitch, setConfirmSwitch] = useState(false);

  function changeMode(next: Mode) {
    setMode(next);
    setPassword('');
    setConfirmSwitch(false);
    setError('');
    setMessage('');
  }

  async function run(action: () => Promise<void>, method: 'email' | 'google' = 'email') {
    setBusy(method);
    setError('');
    setMessage('');
    try {
      await action();
    } catch (cause) {
      setError(accountError(cause, method === 'google'));
    } finally {
      setBusy(null);
    }
  }

  function continueWithGoogle() {
    if (mode === 'sign-in' && status === 'ready' && !confirmSwitch) {
      setError('Confirm the profile switch before signing in with Google.');
      switchConfirmation.current?.focus();
      return;
    }

    void run(async () => {
      const auth = getClientAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      if (mode === 'link') {
        if (!auth.currentUser?.isAnonymous) {
          setError('Wait for the guest profile to load, then try again.');
          return;
        }
        const { user } = await linkWithPopup(auth.currentUser, provider);
        useIdentity.getState().setReady(user.uid, user.email);
        setMessage('Your reading history is linked to your Google sign-in.');
      } else {
        await signInWithPopup(auth, provider);
      }
      setPassword('');
    }, 'google');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const auth = getClientAuth();
      const address = email.trim();
      if (mode === 'reset') {
        try {
          await sendPasswordResetEmail(auth, address);
        } catch (cause) {
          if (!(
            cause &&
            typeof cause === 'object' &&
            'code' in cause &&
            cause.code === 'auth/user-not-found'
          ))
            throw cause;
        }
        setMessage('If an account exists for that address, a password reset email will arrive.');
      } else if (mode === 'link') {
        if (!auth.currentUser?.isAnonymous) {
          setError('Wait for the guest profile to load, then try again.');
          return;
        }
        const { user } = await linkWithCredential(
          auth.currentUser,
          EmailAuthProvider.credential(address, password)
        );
        useIdentity.getState().setReady(user.uid, user.email);
        setPassword('');
        setMessage('Your account is ready. Your reading history is linked to it.');
      } else {
        await signInWithEmailAndPassword(auth, address, password);
        setPassword('');
      }
    });
  }

  return (
    <main className="mx-auto max-w-md space-y-3 px-4 py-6 sm:py-12">
      <ButtonLink href="/" variant="ghost">
        ReadUp home
      </ButtonLink>
      <Panel className="space-y-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          {accountEmail
            ? 'ReadUp account'
            : mode === 'link'
              ? 'Create your account'
              : mode === 'reset'
                ? 'Reset your password'
                : 'Sign in to ReadUp'}
        </h1>
        {accountEmail ? (
          <>
            <p>Signed in as {accountEmail}</p>
            <p className="text-sm text-ink-muted">
              Practice recorded to your learner profile follows you across devices. Private texts
              and device-only records stay in this browser.
            </p>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/dashboard">Continue reading</ButtonLink>
              <Button
                variant="secondary"
                disabled={Boolean(busy)}
                onClick={() =>
                  void run(async () => {
                    const user = getClientAuth().currentUser;
                    if (user && !user.emailVerified) {
                      await sendEmailVerification(user);
                      setMessage('Check your email for a verification link.');
                    } else {
                      setMessage('Your email is verified.');
                    }
                  })
                }
              >
                Verify email
              </Button>
              <Button
                variant="ghost"
                disabled={Boolean(busy)}
                onClick={() =>
                  void run(async () => {
                    await signOut(getClientAuth());
                    changeMode('sign-in');
                    setEmail('');
                  })
                }
              >
                Sign out
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={mode === 'sign-in' ? 'primary' : 'ghost'}
                aria-pressed={mode === 'sign-in'}
                disabled={Boolean(busy)}
                onClick={() => changeMode('sign-in')}
              >
                Sign in
              </Button>
              <Button
                variant={mode === 'link' ? 'primary' : 'ghost'}
                aria-pressed={mode === 'link'}
                disabled={Boolean(busy)}
                onClick={() => changeMode('link')}
              >
                Create account
              </Button>
            </div>
            <form className="space-y-4" onSubmit={submit}>
              {mode === 'link' && (
                <p className="text-sm text-ink-muted">
                  Create a login for this guest profile to keep your saved reading history.
                  Device-only records stay in this browser.
                </p>
              )}
              {mode === 'link' && identityError && <p role="alert">{identityError}</p>}
              {mode === 'sign-in' && status === 'ready' && (
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    ref={switchConfirmation}
                    checked={confirmSwitch}
                    onChange={(e) => setConfirmSwitch(e.target.checked)}
                    disabled={Boolean(busy)}
                    required
                  />
                  Switch profiles. To keep this guest profile, choose Create account.
                </label>
              )}
              {mode !== 'reset' && (
                <>
                  <button
                    type="button"
                    className="flex min-h-10 w-full items-center justify-center gap-3 rounded border border-[#747775] bg-white px-3 font-[Arial,sans-serif] text-sm font-medium text-[#1f1f1f] hover:bg-[#f8faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                    disabled={
                      Boolean(busy) ||
                      status === 'loading' ||
                      (mode === 'link' && status !== 'ready')
                    }
                    onClick={continueWithGoogle}
                  >
                    <Image src="/google-g.png" width={18} height={18} alt="" unoptimized />
                    {busy === 'google'
                      ? 'Waiting for Google…'
                      : mode === 'link'
                        ? 'Sign up with Google'
                        : 'Sign in with Google'}
                  </button>
                  <div className="flex items-center gap-3 text-sm text-ink-muted before:h-px before:flex-1 before:bg-outline after:h-px after:flex-1 after:bg-outline">
                    or use email
                  </div>
                </>
              )}
              <Field label="Email">
                {(props) => (
                  <Input
                    {...props}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    autoComplete="email"
                    required
                    disabled={Boolean(busy)}
                  />
                )}
              </Field>
              {mode !== 'reset' && (
                <Field label="Password">
                  {(props) => (
                    <Input
                      {...props}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type="password"
                      autoComplete={mode === 'link' ? 'new-password' : 'current-password'}
                      minLength={mode === 'link' ? 6 : undefined}
                      required
                      disabled={Boolean(busy)}
                    />
                  )}
                </Field>
              )}
              {mode === 'sign-in' && (
                <button
                  type="button"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  disabled={Boolean(busy)}
                  onClick={() => changeMode('reset')}
                >
                  Forgot password?
                </button>
              )}
              <Button
                className="w-full"
                type="submit"
                loading={busy === 'email'}
                disabled={
                  Boolean(busy) || status === 'loading' || (mode === 'link' && status !== 'ready')
                }
              >
                {mode === 'link'
                  ? 'Sign up with email'
                  : mode === 'reset'
                    ? 'Send reset email'
                    : 'Sign in with email'}
              </Button>
            </form>
            <ButtonLink href="/dashboard" variant="ghost">
              Continue as guest
            </ButtonLink>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </Panel>
    </main>
  );
}
