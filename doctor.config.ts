import type { ReactDoctorConfig } from 'react-doctor';

// react-doctor's settings for this game. Two of its rules are silenced, each only where it is wrong,
// for the reasons DESIGN.md section 6a gives for the same two rules in oxlint. Anything new they
// find elsewhere still shows up, so a real case is not hidden behind these.
// A plain object: react-doctor's config loader cannot import its own defineConfig helper.
const config: ReactDoctorConfig = {
  ignore: {
    overrides: [
      {
        // The engine's useItem, useTalismans, useSupplies and the like mean "use an item", not React
        // hooks: plain TypeScript with no React near it. oxlint keeps the hook rule for src/ui only.
        files: ['src/engine/**'],
        rules: ['react-doctor/rules-of-hooks'],
      },
      {
        // The game re-renders on every engine tick, so reading a ref during render is how these keep
        // a value smooth between updates (BodyMap's qi position, the Bar's last ratio, a blow's
        // start). The list is by file on purpose: a new file doing it gets looked at first.
        files: [
          'src/App.tsx',
          'src/ui/BodyMap.tsx',
          'src/ui/NextGoal.tsx',
          'src/ui/components.tsx',
          'src/ui/pages/BankPage.tsx',
          'src/ui/pages/CultivationPage.tsx',
          'src/ui/pages/TreasuresPage.tsx',
          'src/ui/pages/useMapZoom.ts',
          'src/ui/useBlows.ts',
          'src/ui/useDialogFocus.ts',
          'src/world3d/WalkMode.tsx',
          'src/world3d/riggedModel.ts',
        ],
        rules: ['react-doctor/no-ref-current-in-render'],
      },
    ],
  },
};

export default config;
