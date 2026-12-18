// One place for the login cookie settings. Clearing a cookie only works when
// it is sent back with the same settings it was set with: in production the
// frontend and API are on different sites, so it needs SameSite=None; Secure.
const isProd = () => process.env.NODE_ENV === "PRODUCTION";

const baseOptions = () => ({
  httpOnly: true,
  secure: isProd(),
  sameSite: isProd() ? "none" : "lax",
});

// 90 days
exports.loginCookieOptions = () => ({
  ...baseOptions(),
  expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
});

exports.clearCookieOptions = baseOptions;
