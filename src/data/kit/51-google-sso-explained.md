---
title: Google sign-in (SSO) explained, with the Azure AD B2C flow
group: Core .NET, cloud and architecture (Q&A)
summary: How Sign in with Google works step by step, what happens when you are already signed in, how the app verifies Google's token, and how Azure AD B2C sits in the middle.
---

### The big idea
Google SSO lets you log in to other apps (e.g., Trello, Spotify, Medium) without creating a separate username/password.  Instead, those apps trust Google to verify who you are.
Think of it like:
- Instead of carrying 10 ID cards for different clubs, you carry your passport (Google account).
- Each club says: “If your passport is valid and Google says you’re you, you can come in.”

### The flow, step by step
Here’s what happens behind the scenes when you click "Sign in with Google":
- You click the button  On the website (e.g., Medium.com), you click "Sign in with Google".
- Redirect to Google  Medium sends you to a special Google login page.  This page is on Google’s domain (accounts.google.com), so you know it’s safe.
- You log in (if not already)  If you’re not already signed in to Google, you enter your Gmail & password here.  If you are signed in, Google just skips this.
- Consent Screen  Google asks: “Do you allow Medium to access your profile email, name, etc.?”  You can approve or deny.
- Google creates a secure token  Instead of sending your password, Google generates a one-time secret code (called an OAuth authorization code).
- Token sent to the app  Google sends that code back to Medium’s server (not to your browser directly).
- Medium verifies with Google  Medium’s server calls Google: “Here’s the code, please tell me who this is.”  Google responds with:
- Your verified email
- Your name, profile picture (if allowed)
- A long-term access token for API calls
- You’re logged in  Medium now trusts that you’re you — without ever seeing your Google password.

1. You click “Sign in with Google”
The app (say, Canva) still sends you to Google’s secure login endpoint.

2. Google sees you’re already logged in
- If you already have an active Google session in your browser (e.g., Gmail is open), you won’t have to enter your email or password again.
- Google might skip the consent screen too if you’ve already given Canva permission before.

3. Google issues a fresh token
Even if you’re already logged in, Google still gives the app a new short-lived authorization code (for security).

4. App matches your Google account
- Canva’s server receives your Google email from the verification step.
- It checks its database:  “Oh! This email already has an account here linked to Google.”
- Canva logs you in immediately — no sign-up, no password.

https://learn.microsoft.com/en-us/azure/active-directory-b2c/identity-provider-google?pivots=b2c-custom-policy

### Real-time example flow (Azure AD B2C user flow)
Here’s how an actual login works:
- User clicks “Sign in with Google” on your application.
- Your app sends them to the Azure AD B2C user flow endpoint.
- Azure AD B2C detects the social login and redirects the user to Google's login page.
- After successful sign-in, Google returns a token to Azure AD B2C.
- Azure AD B2C processes the token and issues its own ID token for your app’s consumption.
- Your application receives and processes the token (for example, via a .NET app or other integrations).

Google sign in->
- Account not present in azure ad b2c -> on click google they will ask you to intermediate page
- Azure account present -> skip the consent screen and use the same account

1. You click “Sign in with Google”
- The app redirects you to Google’s OAuth endpoint.
2. Google sees your active session
- Since you’re already logged in to Google in your browser, Google won’t ask you to enter your email or password again.
- You usually won’t see the login screen.
- If you’ve already consented to sharing your info with that app before, Google might skip the consent prompt too.
3. Google issues a new token
- Google issues a fresh authorization code or token (for security, it never reuses old tokens).
- This token confirms you are authenticated and authorized.
4. App receives and verifies the token
- The app exchanges this code for tokens and logs you in immediately.
- Since the app already has your Google account info linked from before, you’re logged in instantly without any extra steps.
How our app verified that google sent a valid token --

### How your app verifies the token Google sends
1. Google sends an ID Token (JWT) or an Authorization Code
- After login, Google sends your app either:
- An ID Token (a JWT — JSON Web Token) directly, or
- An Authorization Code, which your app exchanges for tokens.
2. Your app verifies the token authenticity
If it’s an ID Token (JWT), your app does this:
- Decode the JWT — it’s a signed token with three parts (header, payload, signature).
- Verify the signature — check that the token’s digital signature matches Google’s public keys.
- Google publishes its public keys here:  https://www.googleapis.com/oauth2/v3/certs
- Your app uses these keys to cryptographically verify that Google really issued the token.
- Check token claims — verify important details inside the token payload:
- iss (issuer) must be accounts.google.com or https://accounts.google.com
- aud (audience) must match your app’s Google client ID
- exp (expiration) must be in the future
- iat (issued at) should be recent
- sub (user’s Google ID) should be present
- Check token integrity and expiration
If it’s an Authorization Code, your app sends the code to Google’s token endpoint:
```text
POST https://oauth2.googleapis.com/token
Content-Type: application/x-www-form-urlencoded

code=AUTH_CODE_HERE&
client_id=YOUR_CLIENT_ID&
client_secret=YOUR_CLIENT_SECRET&
redirect_uri=YOUR_REDIRECT_URI&
grant_type=authorization_code

Google then responds with:
```
- ID Token
- Access Token
- Refresh Token (optional)
Your app repeats the same verification steps on the ID Token received.

3. After verification
- If verification passes, your app trusts the user is authenticated.
- It uses the user info from the token (like email, name, Google ID) to create or log in the user in your system.
