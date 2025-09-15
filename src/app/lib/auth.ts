import Keycloak from 'keycloak-js';
import {
  KEYCLOAK_BASE_URL,
  KEYCLOAK_CLIENT_ID,
  KEYCLOAK_LOGOUT_URL,
  KEYCLOAK_REALM
} from '@app/constants/config';

const keycloak = new Keycloak({
  url: KEYCLOAK_BASE_URL,
  realm: KEYCLOAK_REALM,
  clientId: KEYCLOAK_CLIENT_ID,
});

export default keycloak;

type User = {
  name: string;
  email: string;
  roles: string[];
};

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getCookie('kc-token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));

    return {
      name: payload.name || payload.preferred_username,
      email: payload.email,
      roles: payload.resource_access?.['nextjs-frontend']?.roles || [],
    };
  } catch (err) {
    console.error('Failed to decode token:', err);
    return null;
  }
}

export async function logout() {
  const redirectUri = window.location.origin;
  window.location.href = `${KEYCLOAK_LOGOUT_URL}?redirect_uri=${encodeURIComponent(redirectUri)}`;
}
