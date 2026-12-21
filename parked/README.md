# Parked code

Kept out of the build on purpose. Restore a file by moving it back under `src/` and re-adding its route in `src/App.tsx`.

- `advisor/Advisor.tsx`: the staff console (verify documents, release matches). Removed from the app in December 2026; matches are now released automatically by `rankListings` when the candidate sends their documents (`src/store.ts`).
- `advisor/Chat.tsx`: candidate-to-advisor chat.
- `World.tsx`: the blurred painted backdrop from the first visual design.

These files were written against the old store and design kit, so they need updating before they compile again.
