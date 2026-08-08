import { createOAuthState } from './auth';

const LINKEDIN_CLIENT_ID = import.meta.env.VITE_LINKEDIN_CLIENT_ID || '864irqylqi4oka';
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '967275738944-dmo8h43tpupar5aq6kjht57vmn6l951i.apps.googleusercontent.com';
const REDIRECT_URI = import.meta.env.VITE_OAUTH_REDIRECT_URI || 'https://mattlob.com';

const SCOPE = 'email profile openid';

export const buildLinkedInAuthUrl = (): string => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: LINKEDIN_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: SCOPE,
    state: createOAuthState('linkedin'),
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
};

export const buildGoogleAuthUrl = (): string => {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state: createOAuthState('google'),
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};
