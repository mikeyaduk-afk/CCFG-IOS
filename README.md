# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Native iOS & Android App

This project uses **Capacitor** to build native iOS and Android apps.

### iOS Setup

To build and run on iOS:

1. **Prerequisites**: macOS, Xcode, CocoaPods
2. **Install dependencies**: `npm install`
3. **Build web app**: `npm run build`
4. **Add iOS platform**: `npx cap add ios`
5. **Sync**: `npm run cap:sync`
6. **Open in Xcode**: `npm run ios:open`

For detailed instructions, see **[IOS_SETUP.md](./IOS_SETUP.md)**

### Android Setup

To build and run on Android:

1. **Prerequisites**: Android Studio
2. **Install dependencies**: `npm install`
3. **Build web app**: `npm run build`
4. **Sync**: `npm run cap:sync`
5. **Open in Android Studio**: `npm run android:open`

### Quick Commands

- `npm run ios:build` - Build and sync iOS
- `npm run ios:open` - Open iOS project in Xcode
- `npm run android:build` - Build and sync Android
- `npm run android:open` - Open Android project in Android Studio
- `npm run cap:sync` - Sync web assets to native projects
