// agent/channels/a2a.ts
import { timingSafeEqual } from "node:crypto";
import { a2aChannel } from "eve/channels/a2a";
import {
  extractBearerToken,
  withAuthChallenges,
  type AuthFn,
} from "eve/channels/auth";

const liateTokenAuth: AuthFn<Request> = withAuthChallenges(
  (request) => {
    const expected = process.env.LIATE_A2A_TOKEN;
    if (!expected) return null;

    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) return null;

    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    return {
      authenticator: "liate-a2a-token",
      principalId: "liate-studio",
      principalType: "service",
    };
  },
  [{ scheme: "Bearer" }],
);

export default a2aChannel({
  auth: [liateTokenAuth],
  publicOrigin: "https://me-woad-ten.vercel.app",
});
