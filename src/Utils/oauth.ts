const OAUTH_HOST = 'https://mattlob.com';
const OAUTH_SCOPE = 'email profile openid';
const OAUTH_RESPONSE_TYPE = 'code';
const LINKEDIN_CLIENT_ID = '864irqylqi4oka';
const GOOGLE_CLIENT_ID =
  '967275738944-dmo8h43tpupar5aq6kjht57vmn6l951i.apps.googleusercontent.com';

export const signInWithLinkedIn = () => {
  try {
    window.location.href = `https://www.linkedin.com/oauth/v2/authorization?response_type=${OAUTH_RESPONSE_TYPE}&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${OAUTH_HOST}&scope=${encodeURIComponent(
      OAUTH_SCOPE
    )}&state=linkedin`;
  } catch (error) {
    console.log(error);
  }
};

export const signInWithGoogle = () => {
  window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(
    OAUTH_HOST
  )}&response_type=${OAUTH_RESPONSE_TYPE}&scope=${encodeURIComponent(
    OAUTH_SCOPE
  )}&access_type=offline&prompt=consent&state=google`;
};
