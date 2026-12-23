# Mithila Voice

Voice-first conversation app built with Next.js App Router, TypeScript, WebRTC, and the OpenAI Realtime API.

## What is implemented

- Responsive landing page and voice interface with Maithili, Hindi, English, Bhojpuri, and auto-detect preferences.
- Browser microphone capture with echo cancellation, noise suppression, and automatic gain control when supported.
- WebRTC audio session using a short-lived Realtime client secret minted by a server route. The long-lived API key stays server-side.
- Server-side semantic VAD with interruption enabled; speaking during a response lets the provider cancel it and listen to the new turn.
- Canvas waveform reacts to microphone input energy and rendered assistant audio, with ambient states while idle and thinking.
- Clear session end/cleanup, permission and connection errors, and a small in-memory per-IP startup throttle.
- Prisma PostgreSQL schema designed for a future authenticated, consent-based transcript store. Transcripts default to opt-out.
- Firebase email/password and Google sign-in, account creation, email verification, and password reset screens.
- Animated account drawer with device-local language preference, microphone permission check, local call history, and About/Contact/Privacy/Terms links.

This is not yet the complete production account product. Firebase handles sign-in in the browser; account ownership enforcement for server APIs, persistent rate limiting, usage accounting, and automated test suites still need implementation. Call history/transcript text is kept in browser local storage per signed-in user on that device; it is not synced to a server. Raw audio is not recorded by this app, although the upstream AI provider processes live audio to produce replies.

## Requirements

- Node.js 20.9 or later.
- OpenAI API account with Realtime API access and billing enabled.
- HTTPS for production microphone access (localhost is allowed for development).
- PostgreSQL only when the persistence/authentication features are added.

## Local development

1. The Firebase config supplied for the Mithila Call project is in the ignored local `.env.local`. For a fresh checkout, copy `.env.example` and fill in all Firebase web values.
2. In Firebase Console, enable Email/Password and Google under Authentication → Sign-in method, and add your local/production hostnames under Authorized domains. The public web config does not grant account access by itself; Firebase Auth enforces credentials.
3. Set `OPENAI_API_KEY` in `.env.local`. Optionally set `OPENAI_REALTIME_MODEL` and `OPENAI_REALTIME_VOICE` to values available to your account. The default model is `gpt-realtime-2.1`.
4. Run `npm install`, then `npm run dev`.
5. Open `http://localhost:3000`, select a language, and start a conversation. Use the top-right profile button to sign in, create an account, or manage settings.

The session route intentionally returns a configuration error when the API key is missing. Do not prefix provider/server secrets with `NEXT_PUBLIC_` or commit `.env.local`. Firebase web config values are public client identifiers and are intentionally prefixed with `NEXT_PUBLIC_`.

## Deployment

Deploy the Next.js application to Vercel or another Node-compatible host. Add the API key as a server-only secret in the host's environment settings, configure an HTTPS domain, and set the model/voice variables if needed. The current throttle is process-local and anonymous session creation is enabled; this is not sufficient for a multi-instance public launch. Add real authentication, shared distributed throttling, account-level concurrency/duration controls, spending alerts, and abuse monitoring before exposing the service broadly.

The Prisma schema is a design starting point, not an active database integration. Add a PostgreSQL `DATABASE_URL`, generate/apply migrations, and implement auth-to-user mapping plus ownership checks before storing user records.

## Security and privacy notes

- Only the server route reads `OPENAI_API_KEY`; it mints a 10-minute client secret and does not cache the response.
- Request bodies are Zod-validated and upstream errors are returned without provider stack traces.
- Browser audio tracks are stopped and the peer connection/audio context are closed when the user ends a session.
- No raw audio or transcript is saved by this app. Live audio is sent to the configured provider. Explain provider processing and retention in a production privacy notice.
- Add CSP/security headers, authenticated session checks, shared rate limits, and admin audit logging before launch.

## Verification

Run `npm run build` for a production compile. Automated unit, integration, browser, interruption, and live audio tests have not yet been added. A successful compile does not verify external credentials or actual language quality; test each target language with the configured model before claiming production support.
