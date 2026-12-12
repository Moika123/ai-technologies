import { onRequest as handleGoogleAuth } from "../google-auth.js";

export async function onRequest(context) {
  const callbackUrl = new URL(context.request.url);
  callbackUrl.searchParams.set("action", "callback");
  const request = new Request(callbackUrl, context.request);
  return handleGoogleAuth({ ...context, request });
}
