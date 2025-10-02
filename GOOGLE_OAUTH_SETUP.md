# Google OAuth Setup for Millionaire App

## Quick Setup Steps

### 1. Google Cloud Console Setup

1. **Go to [Google Cloud Console](https://console.cloud.google.com)**
2. **Create a new project** (or select existing)

   - Project name: `Millionaire App`
   - Click "Create"

3. **Enable Google+ API**

   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Configure OAuth Consent Screen**

   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" user type
   - Fill in required fields:
     - App name: `Millionaire App`
     - User support email: `your-email@domain.com`
     - Developer contact: `your-email@domain.com`
   - Click "Save and Continue"
   - Add scopes: `email`, `profile`, `openid`
   - Click "Save and Continue"
   - Add test users (your email)
   - Click "Save and Continue"

5. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Application type: **Web application**
   - Name: `Millionaire App Web`
   - Authorized redirect URIs:
     ```
     https://sjphcjzrognfzezxyxqt.supabase.co/auth/v1/callback
     com.millionaire.app://auth/callback
     ```
   - Click "Create"
   - **Copy the Client ID and Client Secret** (you'll need these)

### 2. Supabase Dashboard Setup

1. **Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/sjphcjzrognfzezxyxqt)**

2. **Navigate to Authentication → Providers**

3. **Enable Google Provider**
   - Toggle "Enable Google provider"
   - Enter your Google OAuth credentials:
     - **Client ID**: (from Google Cloud Console)
     - **Client Secret**: (from Google Cloud Console)
   - **Redirect URL**: `com.millionaire.app://auth/callback`
   - Click "Save"

### 3. Test Google OAuth

1. **Restart your app** (if running)
2. **Click "Continue with Google"**
3. **You should be redirected to Google's OAuth page**
4. **Sign in with your Google account**
5. **You should be redirected back to the app**

## Troubleshooting

### Common Issues:

1. **"Invalid redirect URI"**

   - Check that redirect URIs in Google Console match exactly
   - Make sure `com.millionaire.app://auth/callback` is added

2. **"OAuth consent screen" errors**

   - Make sure you've configured the OAuth consent screen
   - Add your email as a test user

3. **"Provider not enabled"**

   - Check that Google provider is enabled in Supabase
   - Verify Client ID and Secret are correct

4. **Deep link not working**
   - Make sure `app.json` has the correct URL scheme
   - Test on a physical device (simulator may have issues)

### Debug Steps:

1. **Check Supabase logs**: Dashboard → Logs
2. **Verify Google OAuth settings** in Google Console
3. **Test redirect URLs** manually
4. **Check app.json** URL scheme configuration

## Quick Test

After setup, you should be able to:

1. Click "Continue with Google"
2. See Google's OAuth page
3. Sign in with Google
4. Get redirected back to the app
5. See your user data in Supabase Dashboard → Authentication → Users

## Need Help?

- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Expo Deep Links](https://docs.expo.dev/guides/linking/)
