# Multiplayer Backup

This folder contains backed up multiplayer components that were removed from the main app.

To restore multiplayer functionality:
1. Move all files from this folder back to their original locations
2. Re-add the `onMultiplayer` prop to TitleScreen
3. Uncomment the multiplayer route in App.tsx

## Original file locations:
- `MultiplayerMenu.tsx` → `src/components/game/multiplayer/`
- `MultiplayerLobby.tsx` → `src/components/game/multiplayer/`
- `MultiplayerGame.tsx` → `src/components/game/multiplayer/`
- `MultiplayerWinScreen.tsx` → `src/components/game/multiplayer/`
- `TeamSelection.tsx` → `src/components/game/multiplayer/`
- `HostControlsModal.tsx` → `src/components/game/multiplayer/`
- `DeckConfigModal.tsx` → `src/components/game/multiplayer/`
- `LobbySoundSettings.tsx` → `src/components/game/multiplayer/`
- `index.ts` → `src/components/game/multiplayer/`
- `useMultiplayer.ts` → `src/hooks/`
- `multiplayer.ts` → `src/types/`
- `MultiplayerDemo.tsx` → `src/pages/`
