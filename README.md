# Mithila Voice

### AI built for Maithili and the people of Mithila.

Mithila Voice is a voice-first AI conversation platform designed to make artificial intelligence more accessible to Maithili speakers and multilingual communities. It enables natural, real-time voice conversations through a simple web interface.

**Talk naturally. Learn freely. Connect through your language.**

\<p align="center">   \<a href="[https://mithila-voice.vercel.app](https://mithila-voice.vercel.app)">Live Application\</a> ·   \<a href="[https://github.com/ihrithikchoudhary/Mithila-Voice/issues](https://github.com/ihrithikchoudhary/Mithila-Voice/issues)">Report an Issue\</a> \</p>

---

## About the Project

Language should never be a barrier to accessing technology.

Mithila Voice aims to bring conversational AI closer to the people of Mithila by providing a voice-based experience that supports Maithili alongside other widely spoken languages.

The project focuses on accessibility, natural conversation, multilingual interaction, and a simple user experience.

## Features

- **Voice-first AI:** Have real-time conversations with an AI assistant.
- **Multilingual Support:** Maithili, Hindi, English, and Bhojpuri language preferences.
- **Automatic Language Detection:** Supports automatic language detection preferences.
- **Real-time Communication:** Uses WebRTC for low-latency audio communication.
- **Natural Interruption:** Interrupt an ongoing AI response and continue speaking.
- **Live Audio Visualization:** Interactive waveform visualization for microphone input and assistant audio.
- **Secure Session Creation:** Server-side generation of temporary AI session credentials.
- **User Authentication:** Firebase email/password and Google sign-in.
- **Account Management:** Account creation, email verification, and password reset.
- **Local Call History:** Browser-local conversation history.
- **Privacy Controls:** Transcripts are not persistently stored on the application server.

## Technology Stack

| Technology              | Purpose                         |
| ----------------------- | ------------------------------- |
| Next.js                 | Web application framework       |
| React                   | User interface                  |
| TypeScript              | Type safety                     |
| Tailwind CSS            | Styling                         |
| WebRTC                  | Real-time audio communication   |
| OpenAI Realtime API     | Conversational AI               |
| Firebase Authentication | User authentication             |
| Prisma ORM              | Database schema and ORM         |
| PostgreSQL              | Planned persistent data storage |
| Zod                     | Request validation              |
| Vercel                  | Deployment                      |

## Architecture

Mithila Voice uses a server-mediated session initialization flow.

1. The browser requests a new voice session from the application server.
2. The server validates the request and uses its private OpenAI API key to request a temporary client credential.
3. The temporary credential is returned to the browser.
4. The browser establishes a WebRTC connection with the AI service.
5. Audio is exchanged in real time.

The permanent OpenAI API key is never intended to be exposed to the browser.

## Getting Started

### Prerequisites

Make sure you have:

- Node.js 20.9 or later.
- npm.
- Git.
- An OpenAI API account with Realtime API access and billing enabled.
- A Firebase project for authentication.

### 1. Clone the repository

```bash
git clone https://github.com/ihrithikchoudhary/Mithila-Voice.git
```

### 2. Open the project

```bash
cd Mithila-Voice
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell, you can also use:

```powershell
Copy-Item .env.example .env.local
```

Configure the following variables:

```env
# OpenAI (SERVER ONLY)
OPENAI_API_KEY=
OPENAI_REALTIME_MODEL=gpt-realtime-2.1
OPENAI_REALTIME_VOICE=alloy

# Session Security
SESSION_SECRET=

# Database (only when persistence is implemented)
DATABASE_URL=

# Firebase Web Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

**Important:** Never commit `.env.local` or any file containing private credentials.

### 5. Configure Firebase Authentication

In the Firebase Console:

1. Create or select your Firebase project.
2. Enable Email/Password authentication.
3. Enable Google authentication.
4. Configure authorized domains.
5. Add the corresponding Firebase web configuration to `.env.local`.

### 6. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

You can now explore the application and start a voice conversation.

## Security Practices

Security is an important part of Mithila Voice.

The project follows these security principles:

- Keep private API keys exclusively on the server.
- Never expose OpenAI API credentials through `NEXT_PUBLIC_` environment variables.
- Use temporary client credentials for browser-based Realtime sessions.
- Validate incoming API request data.
- Avoid exposing internal stack traces or sensitive server errors.
- Stop microphone tracks and close WebRTC connections when a session ends.
- Keep private environment files out of version control.
- Use HTTPS for production microphone access.

### Production Security Considerations

The current implementation is not yet a fully hardened production account platform.

Before a broader public launch, the following controls need to be completed and verified:

- Server-side authentication and account ownership enforcement for protected APIs.
- Distributed, persistent rate limiting.
- Account-level usage and concurrency limits.
- Abuse detection and monitoring.
- API spending limits and alerts.
- Security headers and Content Security Policy.
- Automated security and integration tests.
- Admin audit logging where applicable.

Do not assume that browser-side authentication alone protects server APIs.

## Privacy

Mithila Voice is designed with privacy in mind.

- The application does not currently persist raw audio recordings or transcripts on its own server.
- Live audio is processed by the configured AI provider to generate responses.
- Local call history is stored in browser storage on the user's device.
- The Prisma database schema is currently a foundation for future persistence, not an active transcript storage system.

Users should review the application's Privacy Policy for information about data processing and third-party services.

## Build and Verification

To create a production build:

```bash
npm run build
```

To run the production server locally:

```bash
npm run start
```

A successful build confirms compilation, not complete production readiness. External credentials, live audio communication, authentication, and language quality must also be tested.

## Deployment

Mithila Voice can be deployed to Vercel or another compatible Node.js hosting platform.

Before deployment:

1. Configure all required environment variables in the hosting platform.
2. Add the production domain to Firebase authorized domains.
3. Keep `OPENAI_API_KEY` and `SESSION_SECRET` server-side.
4. Configure HTTPS.
5. Verify authentication and live audio sessions.
6. Implement and verify production rate limiting and usage controls.

**Live Website:** [https://mithila-voice.vercel.app](https://mithila-voice.vercel.app)

## Project Roadmap

- [x] Initial web application
- [x] Real-time voice conversation
- [x] WebRTC integration
- [x] Multilingual language preferences
- [x] Firebase authentication interface
- [x] Audio waveform visualization
- [ ] Complete server-side account authorization
- [ ] Persistent rate limiting and usage management
- [ ] Comprehensive automated testing
- [ ] Improved language recognition and conversation quality
- [ ] Further accessibility improvements

## Contributing

Contributions, suggestions, and bug reports are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a Pull Request with a clear description.

For major changes, open an issue first to discuss the proposed implementation.

## Reporting Security Issues

Please do not publish API keys, credentials, personal information, or exploitable security vulnerabilities in public issues.

For sensitive security reports, contact the repository owner privately through GitHub.

## Acknowledgements

Mithila Voice is built with the goal of making AI more accessible to Maithili-speaking communities and beyond.

Thanks to the developers and communities behind the technologies that make this project possible.

---

## Author

**Hrithik Choudhary**

Developer and creator of Mithila Voice.

- GitHub: [https://github.com/ihrithikchoudhary](https://github.com/ihrithikchoudhary)

---

\<p align="center">
&#x20; \<strong>Built with ❤️ for Mithila.\</strong>
&#x20; \<br />
&#x20; \<sub>Technology should speak every language.\</sub>
\</p>
