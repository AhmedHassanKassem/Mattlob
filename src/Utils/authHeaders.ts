/**
 * Headers used by every authenticated JSON request. `axiosInst` already adds the
 * token from the cookie, these are for the calls that pass an explicit token.
 */
export const jsonAuthHeaders = (
  token?: string | null,
  extra?: Record<string, string | undefined>
) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
  ...extra,
});
