
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { toast } from '@/hooks/use-toast';

/** 
 * Gets a user-friendly error message from a Firebase Auth error code.
 * @param errorCode The error code from the Firebase Auth error.
 * @returns A user-friendly string.
 */
function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid credentials. Please check your email and password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'The password is too weak. Please use at least 6 characters.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth | null): void {
  if (!authInstance) return;
  signInAnonymously(authInstance).catch((error) => {
    console.error('Anonymous sign-in error:', error);
    toast({
      variant: 'destructive',
      title: 'Sign-in Failed',
      description: getAuthErrorMessage(error.code),
    });
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth | null, email: string, password: string): void {
  if (!authInstance) return;
  createUserWithEmailAndPassword(authInstance, email, password)
    .catch((error) => {
      console.error('Sign-up error:', error);
      toast({
        variant: 'destructive',
        title: 'Sign-up Failed',
        description: getAuthErrorMessage(error.code),
      });
    });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth | null, email: string, password: string): void {
  if (!authInstance) return;
  signInWithEmailAndPassword(authInstance, email, password)
    .catch((error) => {
      console.error('Sign-in error:', error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: getAuthErrorMessage(error.code),
      });
    });
}
