# uni

Explore connections between thoughts in a browser using six synthetic examples.
Your changes stay in memory and disappear on reload.

Use Node.js 24.24.0 and pnpm 10.34.10. From the repository root, run

    pnpm install --frozen-lockfile --strict-peer-dependencies --ignore-scripts
    pnpm check
    pnpm --filter @uni/web exec vite

Open the local URL printed by Vite.

## Graph controls

Select a subject to see its details. Double-click the subject or tap it twice to move it to the center.
You can also select **Center** in the details. Use the arrow keys to move between subjects.
Press **Shift+Enter** to move the selected subject to the center.
Select **Reset** to return to the first example. Clear **Motion** to stop animations.
