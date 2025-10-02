# Supabase Setup Guide for Millionaire App

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - Name: `millionaire-app`
   - Database Password: (generate a strong password)
   - Region: Choose closest to your users
6. Click "Create new project"

## 2. Get Project Credentials

1. Go to your project dashboard
2. Click on "Settings" → "API"
3. Copy the following:
   - Project URL
   - Anon (public) key

## 3. Update Configuration

Update `/lib/supabase.ts` with your credentials:

```typescript
const supabaseUrl = "YOUR_SUPABASE_URL"; // Replace with your Project URL
const supabaseAnonKey = "YOUR_SUPABASE_ANON_KEY"; // Replace with your Anon key
```

## 4. Set Up Database Schema

1. Go to your Supabase project dashboard
2. Click on "SQL Editor"
3. Copy and paste the contents of `/supabase/schema.sql`
4. Click "Run" to execute the schema

## 5. Configure Google OAuth

### 5.1 Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Configure OAuth consent screen:
   - User Type: External
   - App name: Millionaire App
   - User support email: your-email@domain.com
   - Developer contact: your-email@domain.com
6. Create OAuth 2.0 Client ID:
   - Application type: Web application
   - Name: Millionaire App Web
   - Authorized redirect URIs:
     - `https://YOUR_SUPABASE_PROJECT_REF.supabase.co/auth/v1/callback`
     - `com.millionaire.app://auth/callback` (for mobile)

### 5.2 Supabase Configuration

1. Go to your Supabase project dashboard
2. Click "Authentication" → "Providers"
3. Enable Google provider
4. Enter your Google OAuth credentials:
   - Client ID: (from Google Cloud Console)
   - Client Secret: (from Google Cloud Console)
5. Set redirect URL: `com.millionaire.app://auth/callback`

## 6. Configure Deep Links (iOS)

### 6.1 Update app.json

Add URL scheme to your `app.json`:

```json
{
  "expo": {
    "scheme": "com.millionaire.app",
    "ios": {
      "bundleIdentifier": "com.millionaire.app",
      "infoPlist": {
        "CFBundleURLTypes": [
          {
            "CFBundleURLName": "com.millionaire.app",
            "CFBundleURLSchemes": ["com.millionaire.app"]
          }
        ]
      }
    }
  }
}
```

### 6.2 Update Info.plist (if using bare React Native)

Add to your `ios/MillionaireApp/Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLName</key>
    <string>com.millionaire.app</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.millionaire.app</string>
    </array>
  </dict>
</array>
```

## 7. Test Authentication

1. Start your app: `npx expo start`
2. Try signing up with email/password
3. Try signing in with Google
4. Check Supabase dashboard to see users in "Authentication" → "Users"

## 8. Environment Variables (Optional)

For production, consider using environment variables:

1. Create `.env` file:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

2. Update `lib/supabase.ts`:

```typescript
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;
```

## 9. Security Notes

- Never commit your Supabase credentials to version control
- Use environment variables in production
- Configure Row Level Security (RLS) policies as needed
- Regularly rotate your API keys

## 10. Troubleshooting

### Common Issues:

1. **Google OAuth not working**: Check redirect URLs match exactly
2. **Deep links not working**: Verify URL scheme configuration
3. **Database errors**: Ensure schema was applied correctly
4. **Authentication errors**: Check Supabase logs in dashboard

### Debug Steps:

1. Check Supabase logs: Dashboard → Logs
2. Verify Google OAuth configuration
3. Test with different browsers/devices
4. Check network connectivity

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Expo Deep Links](https://docs.expo.dev/guides/linking/)
