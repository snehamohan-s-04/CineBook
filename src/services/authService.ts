import { AuthSession } from '../types/cinema';

const ADMIN_SESSION_KEY = 'cinebook_admin_session_v1';

/**
 * Demo credentials for the college presentation.
 * In production, replace authenticateAdmin() with a POST /api/auth/admin/login
 * call to the Java backend that verifies hashed passwords and returns a signed role token.
 */
export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@cinebook.com',
  password: 'admin123',
};

export function loadAdminSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return parsed && parsed.role === 'ADMIN' && parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

export function isAdminAuthorized(session: AuthSession | null): boolean {
  return Boolean(session && session.role === 'ADMIN' && session.token.length > 0);
}

/**
 * Builds Authorization headers ready for a Java backend role-verification filter.
 */
export function buildAuthHeaders(session: AuthSession | null): Record<string, string> {
  if (!session?.token) return {};
  return {
    Authorization: `Bearer ${session.token}`,
    'X-CineBook-Role': session.role,
  };
}

export function authenticateAdminDemo(
  emailInput: string,
  passwordInput: string,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput.trim();

  if (!email || !password) {
    return { ok: false, error: 'Enter both admin email and password.' };
  }

  if (
    email !== DEMO_ADMIN_CREDENTIALS.email ||
    password !== DEMO_ADMIN_CREDENTIALS.password
  ) {
    return { ok: false, error: 'Invalid admin credentials. Please check your email or password.' };
  }

  const session: AuthSession = {
    role: 'ADMIN',
    email,
    displayName: 'Theatre Administrator',
    token: `demo-admin-${Date.now()}`,
    authenticatedAt: new Date().toISOString(),
  };

  try {
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }

  return { ok: true, session };
}

export function clearAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
