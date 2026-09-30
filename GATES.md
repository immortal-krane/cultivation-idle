# Gates: hardening and design pass

OWNS: src/**, scripts/**, public/**, docs/**, vercel.json, .oxlintrc.json, playwright.config.ts

Scope: the security-header, lint, deploy-safety and design-audit work is complete, and every
claim made about it is checkable by running a command rather than by trusting a report.

- [x] G1: the linter is completely clean, no errors and no warnings
  CHECK: npx oxlint --deny-warnings && echo LINT_CLEAN
  EXPECT: LINT_CLEAN
  EVIDENCE: automatic-evidence=v1; definition-sha256=002c018873e8ddfd4a12d22a9cf12b942e46a8f2db3c8eec64888ebb076afab9; exit=0; EXPECT=matched; output-sha256=a8eafff635ca49ce62779ed0de00d7a83af53273a73d221059971d145cb5d4a3; output-bytes=12; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G2: types compile with no errors
        NOTE: the command matters. `tsc --noEmit` on the root config checks NOTHING — the root is a
        solution file with `"files": []` and only references, which is the Vite template's default
        and a silent no-op. This gate passed vacuously for its whole life, and was caught hiding a
        real `Property 'player' does not exist on type 'Game'`. Build mode follows the references.
  CHECK: npx tsc -b --noEmit && echo TYPES_OK
  EXPECT: TYPES_OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5739f6db7417129004a40c0aaf415309ff0a84706a87a7902e47ad7d07a859b3; exit=0; EXPECT=matched; output-sha256=24d2873aa8c71316b6002810758c829e120972ab1731d2049c1b0d3121165526; output-bytes=10; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G3: the engine and save logic still pass their unit tests
  CHECK: npm test
  EXPECT: 932 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=031966305423b8f4befc76a3eec97cd51ccb17575eca7a56f6f02d4611bfd664; exit=0; EXPECT=matched; output-sha256=ddc0bbb0e7c36c843dd385c3adf219fd706cc7d802081e23b74e2c4dfbf7cb1e; output-bytes=531; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries

- [x] G4: every colour pair meets WCAG AA
  CHECK: npm run contrast
  EXPECT: All pairs meet WCAG AA
  EVIDENCE: automatic-evidence=v1; definition-sha256=71f4aab23e5602dae81e39270c5f9bc3a90957d5fe7b90166f8ca43d187a5b23; exit=0; EXPECT=matched; output-sha256=63883e4aa8553eef46bfcd7e6936e9cc78a9e58f0908ad9ee3669cb8612b51a1; output-bytes=2033; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G5: every screen in the sidebar passes axe on desktop and on a phone
  EVIDENCE: automatic-evidence=v1; definition-sha256=01af66924ef53081c694d2f25f242b9b98e88af1bf13ce0b800f7fbd007e73ab; exit=0; EXPECT=matched; output-sha256=6cd9bb31867e0488a6a3dc8e63b4664654d41deedb685ab6ce9c0dd370be1367; output-bytes=1749; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        NOTE: this gate used to walk a hand-written list of eleven pages while calling itself
        "every main screen". Enumerating the sidebar instead took it to twenty-five and immediately
        found two real failures: acupoint cards dimmed with `opacity` (46 nodes below AA on a page
        nothing had ever audited) and the Demonic alignment red at 4.15:1.
        NOTE: this gate used to run `npm run a11y`, which is the WHOLE Playwright suite. It grew past
        the gate runner's two-minute limit and started failing on time rather than on anything it
        checks, so it now runs the one spec its name describes. The whole suite still runs in
        `npm run verify`.
  CHECK: npx playwright test e2e/a11y.spec.ts
  EXPECT: 10 passed

- [x] G6: the built dist is deployable, with accounts wired and headers present
  CHECK: npm run build
  EXPECT: dist is deployable
  EVIDENCE: automatic-evidence=v1; definition-sha256=c0c79a139f2c5d1cda5916c6c020db4d8422c0b9b7b7ab3f981ba0ec71d399ad; exit=0; EXPECT=matched; output-sha256=bd46e39c454a87291b044374bf24401950022107c1c7fbe8dee986cc1460fcb1; output-bytes=1277; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G7: the deploy guard actually rejects a build with cloud accounts switched off,
        rather than passing everything put in front of it
  CHECK: npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && node scripts/check-dist.mjs dist-a11y || echo GUARD_REJECTED
  EXPECT: GUARD_REJECTED
  EVIDENCE: automatic-evidence=v1; definition-sha256=c253fa7143ecc9b19570f45fb068cf01a83d8e115ada594eb1d78cc6ae2fd98e; exit=0; EXPECT=matched; output-sha256=f7432443814f0649acee9b94f0f5d8eca6c4b4db0476f38f12e1edff49c1c184; output-bytes=1365; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G8: the impeccable detector finds no UI anti-patterns in the source.
        Manual, because the detector is an external tool outside this repository.
  EVIDENCE: `impeccable detect src` reported "1 anti-pattern found" (a 3px gold border-left on
    .fx-toast in src/ui/fx/fx.css, which DESIGN.md also bans). The border was removed and the tone
    moved onto the title colour, adding the missing .fx-toast.crimson title rule. Re-running the
    detector on the same path then produced no findings and exit 0. Control: the detector is known to
    report on this repository, since it found the border before the fix, so the clean result is a real
    negative rather than a scan that silently did nothing.

- [x] G9: the live site serves all eight security headers
  CHECK: node scripts/check-live-headers.mjs
  EXPECT: ALL_HEADERS_PRESENT
  EVIDENCE: automatic-evidence=v1; definition-sha256=7a2d583caf29c2d7d93b45217ce5222f4a23b50748c92c5419188599d049dfd3; exit=0; EXPECT=matched; output-sha256=a809dbebab3259c0379635d152301afe6e31c6ac8db9210cb158b25688f09745; output-bytes=292; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G10: M9 is complete: treasures can be found, subdued, attuned and devoured, and a sect
        can be founded at Nascent Soul and run day by day
  CHECK: npx vitest run src/engine/m9.test.ts
  EXPECT: 22 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=1e60ede1140c0343dd54588c976c94112dfcdb8184cd3bfdea95eb5f8d8b2d7e; exit=0; EXPECT=matched; output-sha256=685bbec4e567a3d63305e7c51418d4c764cd6a4cacf6af1ea20fbcc514e26c58; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G11: the game has no unreachable content: every referenced item exists, every beast egg has a
        source, and every technique is taught by something obtainable
  CHECK: npx vitest run src/data/content.test.ts
  EXPECT: 7 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=c9db683e0c9d1e617730ff8df38a40bace7b63b1c6f4dfe3b44e5997329c0b6e; exit=0; EXPECT=matched; output-sha256=648fd12a61540f6ada284194e40e3a7341e580e9c6838685ad61f62c89a2741a; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G12: the auction house opens on schedule, charges only at the hammer, and pays consignments
  CHECK: npx vitest run src/engine/auction.test.ts
  EXPECT: 11 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=9dad3f93371675672751bfa1b34d214ab5b90791e2499c4efc183eea01cb5bc2; exit=0; EXPECT=matched; output-sha256=bf3df9f564b418813c1635b6afd64e68f7b7394cf6c9b29db24dc13cd99580e3; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G13: no irreversible action depends on a native browser dialog, which a browser may suppress
  CHECK: node scripts/check-no-native-dialogs.mjs
  EXPECT: NO_NATIVE_DIALOGS
  EVIDENCE: automatic-evidence=v1; definition-sha256=6dc3ac30d332126469cbc67f11bb042b40786bae907407790b838189ba6bfc5c; exit=0; EXPECT=matched; output-sha256=599813ca4fcd7f58a56498f480c9415fee25e969e73588a333ba1367ce5a731e; output-bytes=18; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G14: seclusion actually stops you acting, spiritual sense grants what it claims, and a
        master and disciples feed back into your own cultivation
  CHECK: npx vitest run src/engine/m11.test.ts
  EXPECT: 20 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=c787ac7240357bd6c5b2c3912965de549a33e6ae3de55047c5d03577aeb278a7; exit=0; EXPECT=matched; output-sha256=6a3e48e6c89f43aa027b33569459fd735401533b90c8868f9e15db0bce21fa51; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G15: one email holds several cultivators, each in its own slot, and deleting one leaves the
        others untouched
  CHECK: npx vitest run src/platform/roster.test.ts
  EXPECT: 6 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=15d3d833d341a538f7a778aa7d8ab1ecb3010da62e840a7a30ae69f1da25367b; exit=0; EXPECT=matched; output-sha256=eca20d4b2553b7b936aea224bede96578e57b54d2ff25d8cf291952025b4971d; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G16: pill resistance dulls and fades, the stele ranks honestly, heart demons are summoned by
        your own history, and spirit veins pay and can be lost
  CHECK: npx vitest run src/engine/m13.test.ts
  EXPECT: 23 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=063d20f1b237ea30e1d4524921e0d22ce699b9b799ffa1e87dce1f1f7910ff24; exit=0; EXPECT=matched; output-sha256=59ece5956d443e8f7c12f2a06880b9cc1ca6280ed70d8b21a835dbbfe93bfa10; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G17: Dao comprehension is a percentage gated on realm, multi-element cultivation is slower the
        more elements it holds, loadouts are per path, and the road runs to Ascension
  CHECK: npx vitest run src/engine/m14.test.ts
  EXPECT: 26 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=8265fe9b6bb469eaddea7f9eaf10b5be3ce9ff5450ff77a8efe69da4c8243497; exit=0; EXPECT=matched; output-sha256=38da44e6035552ec26fa0dcd9211556a48bbe5fceb50aef3be3356cebd2574c4; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G18: the region map connects both ways with nothing stranded, travel costs real days, and a
        Gu eats every day, starves, and dies if you cannot feed it
  CHECK: npx vitest run src/engine/m15.test.ts
  EXPECT: 17 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=8f0d8981735c446b0856168768d9c1f4bd80451e2ce5e7923fa03e88d551ef95; exit=0; EXPECT=matched; output-sha256=e5a3871fc42b717bb11d80cde8817701acc0c825ba4e2aa9ff68255cbcc16173; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G19: the itch.io build is playable from a subdirectory: every asset path relative, no service
        worker, and cloud accounts off so nothing waits on a sign-in inside an iframe
  CHECK: npm run build:itch
  EXPECT: ready to upload
  EVIDENCE: automatic-evidence=v1; definition-sha256=26a4dbc71edad2ce9af3dd8278ba75e1a768c7c510175283df339fdde1db1ca2; exit=0; EXPECT=matched; output-sha256=a96bd04cdf53570d841a201cf9e594a648fb97e30c03270537585e416ffe9aa2; output-bytes=1295; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G20: a capped skill banks at a tenth instead of in full, and a weapon style is worth what the
        weapon in your hand makes it worth: wrong weapon, no arts and no practice
  CHECK: npx vitest run src/engine/m16.test.ts src/engine/weaponStyle.test.ts
  EXPECT: 21 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=1eaeb10dfde85518cd08f0d616a3f62d4b5ae6c023c5d7bc2438d3c9c8ac4b12; exit=0; EXPECT=matched; output-sha256=29a6dd9fa2b4d1d7eb90dfc4f686b3bd8926ef60a519b89e57bd62bef0f7eb57; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G21: the martial paths ARE the weapon styles: chosen at creation, permanent, each teaching its
        own arts, and worth only a fraction of itself with the wrong weapon in hand
  CHECK: npx vitest run src/engine/m17.test.ts
  EXPECT: 40 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=7ae6fe1545fabb33b3791152479eb9d5f18ca22ce758bd4bc3e8d9fa4ca19db1; exit=0; EXPECT=matched; output-sha256=9a871c32ed8c2af9983f1ee0490cf70930fd1bdc995734c7025077ad3965ea59; output-bytes=191; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G22: every screen in the side panel renders, with no console errors, on a cultivator advanced
        enough to have unlocked all of them
  CHECK: npm run pages
  EXPECT: 1 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=5353c676ea39988562119c3362fca6ffb1b923752f29155eb30e4204b006e4dc; exit=0; EXPECT=matched; output-sha256=35594cad121c1343a0c725b448901932ccd257aa59b722e544a7eae02948208e; output-bytes=887; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G23: the game opens on a title screen with a menu and an animated backdrop that is decoration
  EVIDENCE: automatic-evidence=v1; definition-sha256=8def0adea64443c99163471237f50abd4893f7d22e44038c55feae6193f454b1; exit=0; EXPECT=matched; output-sha256=1e62985fd184e4961f61867fa0c198c0a01cf1e85f8ec9bb2c5239d6b4db1361; output-bytes=1880; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        only, and every part of it clears WCAG A and AA
  CHECK: npx playwright test e2e/front.spec.ts
  EXPECT: 12 passed

- [x] G24: no path scales neither damage nor survival, and an art a path teaches is actually on the
  EVIDENCE: automatic-evidence=v1; definition-sha256=967f08b0c5e2a7db5b5b41e15fe6bcc38752dd6416012578ed4036aa5d741e7b; exit=0; EXPECT=matched; output-sha256=4493993dc028ac107a53ccc7b45979b1849a04f94e5f65d5f5405e74a8e9deba; output-bytes=203; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        belt being cast rather than sitting in the codex
  CHECK: npx vitest run src/engine/m17.test.ts -t "art you work out"
  EXPECT: 2 passed

- [x] G25: holding a weapon your path cannot use is stated in words on every screen where it
  EVIDENCE: automatic-evidence=v1; definition-sha256=b034ef9a0d0ed36db09cece2e47ebfe6fd0b4a4e2c4c0546e520b7adb57f09af; exit=0; EXPECT=matched; output-sha256=56e5cf0669f7520092c16dae30bf4ebfc61c50d920b93b8184f7315084377744; output-bytes=990; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        matters, a blocked art never reports itself as Ready, and the path's own techniques still fire
  CHECK: npx playwright test e2e/weapon.spec.ts
  EXPECT: 4 passed

- [x] G26: a save from somewhere else cannot crash the game: realm and stage are clamped into range
  EVIDENCE: automatic-evidence=v1; definition-sha256=2abe73a3e181f0032a2e6915cb0173f46a97883c91a3ff950a2bedbd4024d90a; exit=0; EXPECT=matched; output-sha256=1beaa8509f04d27fcd5ce7f90ecbc355212dde5efdfa18ebabe96162ec9688c2; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        and non-finite numbers are scrubbed, on every load and on an imported export string
  CHECK: npx vitest run src/engine/security.test.ts
  EXPECT: 13 passed

- [x] G27: the Supabase project still requires a confirmed email, allows no anonymous sign-in, and
  EVIDENCE: automatic-evidence=v1; definition-sha256=d9d06908e413e02bd5c8b1498541e4ace4718a28ae58df23c403f280b08fad82; exit=0; EXPECT=matched; output-sha256=ba83b44066f58def1c59e272849b2172bba97c23de458b380df470e7099950fd; output-bytes=541; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        has no unused sign-in route switched on
  CHECK: npm run auth-check
  EXPECT: AUTH_SETTINGS_OK

- [x] G28: every path can actually use the kit it equips — each damaging technique on the belt lands
  EVIDENCE: automatic-evidence=v1; definition-sha256=4d2c879c2b87e3065e9a3d952874adfaf0c796ee4197fcbdf6f5316bc76d6174; exit=0; EXPECT=matched; output-sha256=84f32fc469fbc75666c42dfb993fd674e97b46897db0102ea0dc77be5728eefe; output-bytes=189; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        at least once in a four-minute fight, no path's cheaper techniques eat more resource than the
        path earns (which is what made Formation's and Soul's capstones unreachable), and the best
        boss path does not lead the second by more than a tenth, measured as a median over twelve
        seeds because one seed swings 15% and is not a measurement
  CHECK: npx vitest run src/engine/paths.test.ts
  EXPECT: 3 passed

- [x] G29: the itch build survives the two things itch actually does to it — served from a numbered
  EVIDENCE: automatic-evidence=v1; definition-sha256=9b322bdea0a3ebb13883bb5a246caf1f2fb938000f3ffdeb895793c2b304f78e; exit=0; EXPECT=matched; output-sha256=e0c016b55e1efc654ebfb1fedb1c38ed7d18e52ce384ffa8301508f093ee5dd1; output-bytes=4961; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        subdirectory and embedded in an iframe: it loads, a character can be made, the save comes back
        after a reload, no asset escapes the game folder and no service worker is registered
  CHECK: npm run itch-check
  EXPECT: 7 passed

- [x] G30: the belt shows what it costs — a loadout that spends more of the path's resource than the
  EVIDENCE: automatic-evidence=v1; definition-sha256=89766f97dff01ee54383ebf9b82521d8b9ee0897c0bc2e197fabc2d58cc42eba; exit=0; EXPECT=matched; output-sha256=4e0c3bce26fab4b95f98fce658823c244dfe1e46b487aa25d58d6ad950701f91; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        path earns says so, names the slot that will go hungry, and can be reordered from the keyboard
  CHECK: npx vitest run src/engine/loadout.test.ts
  EXPECT: 7 passed

- [x] G31: the ladder runs eighteen ranks — nine mortal, nine immortal — every index matches its
  EVIDENCE: automatic-evidence=v1; definition-sha256=8265fe9b6bb469eaddea7f9eaf10b5be3ce9ff5450ff77a8efe69da4c8243497; exit=0; EXPECT=matched; output-sha256=62f14819a4a7c2bcdc2ebe9bd510a7a3766a8fc4b0891c192ee78505e3176aae; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        position, the endgame stays arithmetically reachable rather than becoming a number, and an
        existing save at the old ceiling lands on the new last mortal rung instead of out of range
  CHECK: npx vitest run src/engine/m14.test.ts
  EXPECT: 26 passed

- [x] G32: the technique ladder holds two techniques for every path at every one of the eighteen
  EVIDENCE: automatic-evidence=v1; definition-sha256=d700409335959cca509d4a6e5aa21ea526f0f2ecf6e40786198beafac5a289a5; exit=0; EXPECT=matched; output-sha256=f0d92e8ad27f035b4dcd721824ed1d62c4f379dfa1ab42ad85a036d0d9a06a8d; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        ranks, every id and name is unique, every rank is at least as strong as the one below it,
        multipliers stay multipliers rather than becoming the damage, and each description states
        the numbers the technique actually applies
  CHECK: npx vitest run src/data/techniqueLadder.test.ts
  EXPECT: 9 passed

- [x] G33: the Scripture Pavilion sells scriptures and nothing else, never sells a path the ladder
  EVIDENCE: automatic-evidence=v1; definition-sha256=b8a19b42d2f49b61008be2265605a0d1ceb8b60ec50454c3aca38a7b81168ec6; exit=0; EXPECT=matched; output-sha256=ef5ab71a4e4baae4e136e02d379e03984abd51a7f3aa63189eb0def025ec9585; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        it teaches itself, puts something new on every one of its nine floors with the rare things
        high, and refuses a floor your rank does not permit however much contribution you have
  CHECK: npx vitest run src/engine/pavilion.test.ts
  EXPECT: 13 passed

- [x] G34: every rank on the ladder has enemies and a region that lists them, every region points at
  EVIDENCE: automatic-evidence=v1; definition-sha256=5882405b9489d570bb9e2372f2ea233d1c4d41f7307226283df1bbd5f8e61745; exit=0; EXPECT=matched; output-sha256=235a6a464d5604373a1d7b471a7f2074f62169983ae158f3b8ea5dde4025b68f; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        monsters that exist, every drop is a real item, and a rank-appropriate enemy is a fight
        rather than a wall or a pushover; and above Core Formation every rank holds at least six
        enemies across at least two places, no rank anywhere is made entirely of bosses, and mortal
        ground does not drop immortal materials
        NOTE: the density rules were written after measuring. The first pass at the upper world
        gave each rank two monsters in one region, and Nascent Soul had three monsters of which
        all three were bosses — a whole rank with nothing ordinary in it.
  CHECK: npx vitest run src/data/highRealms.test.ts
  EXPECT: 11 passed

- [x] G35: the Martial Stage is one venue rather than two pages and two stray panels - the sidebar
  EVIDENCE: automatic-evidence=v1; definition-sha256=a9858cd618d33830d9522fd4f6f9015b48ce5bd1644f76f28693370791cb68e7; exit=0; EXPECT=matched; output-sha256=6bcce48e3b95dbd078e9682835d4a09184d55c287b4b971a80f58b655f3b1c60; output-bytes=2225; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        offers it where it used to offer Rivals and the Ranking Stele, the slab and its stakes and
        all six rivals and both sect fights are reachable from it, a sectless cultivator is told why
        the bouts are shut instead of being shown an empty tab, and the sect hall points at the
        stage rather than keeping a second copy of the buttons
  CHECK: npx playwright test e2e/martial.spec.ts
  EXPECT: 12 passed

- [x] G36: cities and towns are places rather than a menu - every settlement stands in a region that
  EVIDENCE: automatic-evidence=v1; definition-sha256=c3fd8e525e35401768096ca819c89207bc9a83e0d93d34a97ffc9c9fe7b6ba56; exit=0; EXPECT=matched; output-sha256=db2e2177908c451acf33a5ffcfcd98ee2610c68f53b35fa220f27bd2280c980c; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        exists, the starting region has a full town so a player who never travels loses nothing, a
        market sells goods and never scriptures, Dao Seeds, grade variants or gear above its tier,
        local goods are sold where they come from and nowhere else, standing in the wild refuses
        every transaction including selling out of your own storage ring, and no region is a place a
        broke cultivator cannot fight their way out of
  CHECK: npx vitest run src/engine/settlement.test.ts
  EXPECT: 30 passed

- [x] G37: the market cannot be farmed - no recipe turns bought ingredients into more than a modest
  EVIDENCE: automatic-evidence=v1; definition-sha256=3302f80810943c4053b7845a98ad738cdc20d65a08437e9afc94cb5b3bff4b60; exit=0; EXPECT=matched; output-sha256=2b9471b01ac6b25d98ed4469becea7c65d9c881d5650ef13d83271421636f3d6; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        wage per second of crafting, measured against what hunting actually pays at the same realm,
        and no tier's markup can fall below what the market pays
        NOTE: the first draft of these shelves put the Heavenly General Puppet at 557 stones a
        second on bought inputs, which is realm-6 income from a realm-3 recipe. The guard caught it.
  CHECK: npx vitest run src/data/marketEconomy.test.ts
  EXPECT: 5 passed

- [x] G38: The World is one page rather than four - the sidebar offers it where it offered the map,
  EVIDENCE: automatic-evidence=v1; definition-sha256=fb7ec2110e0981034c0a0a94ffea5e9b9ab9b72f336f0922e0bd91076ef7231f; exit=0; EXPECT=matched; output-sha256=1a1cb61439a63ccc8e25a7f98df159e0a43d4949abd3ce136e7ee5347248abd7; output-bytes=3241; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        the auction hall, world events and the almanac, the settlement you are standing in opens
        first with its venues in it, buying takes stones and hands over goods, and the auction hall
        says where it is instead of refusing a bid for no stated reason
  CHECK: npx playwright test e2e/world.spec.ts
  EXPECT: 20 passed

- [x] G39: the cast is large enough and joined up - every rival is distinct, belongs to a sect that
  EVIDENCE: automatic-evidence=v1; definition-sha256=bb151489faa3a59dd3d91ccb963b1b54a632e2995f3876f569389ca40c4e88e6; exit=0; EXPECT=matched; output-sha256=b7b2697d25b7be8900e3cd5b88ccce8403d73e9659415c55203c1286464c3eb8; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        exists, walks a path somebody can be beaten at, and carries the gift tastes the companions
        page reads; the companion cast is evenly split so neither kind of player gets fewer people;
        masters band the whole mortal road and the first immortal ranks with no realm left without
        a teacher; and a rival added to the roster reaches an old save without a migration
  CHECK: npx vitest run src/engine/cast.test.ts
  EXPECT: 15 passed

- [x] G40: the gear line runs unbroken from Body Tempering to Dao Ancestor - every orphaned drop
  EVIDENCE: automatic-evidence=v1; definition-sha256=f960f1a14d1a4c07162f645e4fb0d5986dde8faabefd1bbfa85a9a8146d7ae3b; exit=0; EXPECT=matched; output-sha256=2cef3b70dcc4d52ae23b591e010d8a6ab169b82d10f162c436dc782eb852299c; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        (Void Iron, Dao Fragments, Immortal Jade, Severed Spirit Shards, Ascendant Marrow and the
        fourth- to eighth-tier beast cores) is consumed by a recipe, no rank waits more than two
        ranks for its next gear tier, every rank from Spirit Severing up drops more than one thing,
        every weapon path has a weapon at every tier, and no recipe demands a skill level its own
        realm cannot reach
        NOTE: the gear had to be written before the recipes could be, and why is the measurement.
        The best weapon in the game was worth +152% to the Core Formation cultivator it was made
        for and +0.0000075% to a Dao Ancestor: a flat modifier cannot follow an exponential curve,
        so fourteen of the eighteen ranks had no equipment that did anything. These tests hold the
        RATIO to the rank rather than the number.
  CHECK: npx vitest run src/data/highCrafting.test.ts
  EXPECT: 15 passed

- [x] G41: an immortal modifier of thirty million still renders as a readable line - the forge
  EVIDENCE: automatic-evidence=v1; definition-sha256=9c420f11d531abb7bc403c06015f8282fbd5d3e44d2c9aba5f18037de93845e1; exit=0; EXPECT=matched; output-sha256=8fc11a4d529ca4ce23eb9b686e223fd1ffb5eb57d6753017fa472f92713b4e04; output-bytes=1508; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        offers every band and names the material it consumes, an equipped piece shows its attack as
        a number rather than a NaN or an undefined, and the charm grants percentages
  CHECK: npx playwright test e2e/highGear.spec.ts
  EXPECT: 6 passed

- [x] G42: the sign-in form is a doormat, and says so - a chosen password is refused when it is one
  EVIDENCE: automatic-evidence=v1; definition-sha256=c5778f66a380ff525697564817b205a6c5fed03858c8c26b4d82bac30e6991de; exit=0; EXPECT=matched; output-sha256=a5c312892a985f0866c47acc6371b85abf0614d0cacc8af11810965b0cf15271; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        of the obvious ones, contains the email, or is too short; a long plain passphrase is
        accepted because length is what actually helps; the form pauses after repeated failures and
        forgets them after a while; and raising the minimum never locks out an account that already
        exists, because the rule applies where a password is chosen and not where one is presented
        NOTE: these are user-experience controls, not security boundaries. An attacker never loads
        this code. The wall is Supabase's own password policy and rate limits, which are dashboard
        settings on the server. See src/platform/credentials.ts.
  CHECK: npx vitest run src/platform/credentials.test.ts
  EXPECT: 13 passed

- [x] G43: the Dao Companion page shows people rather than placeholders - somebody you have not met
  EVIDENCE: automatic-evidence=v1; definition-sha256=7b47c78a6541a3bd0ecb04d7dfe1058103d80ba97ab6407f3c1691df0850c8ac; exit=0; EXPECT=matched; output-sha256=fcf3f1ab1489747c4ee83b9b0c05f0c6c947e7cac6853d5634569f1c72de5a8f; output-bytes=1619; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        is one line of hint, not a card of their own; the people you know are cards, closest first;
        both genders are offered the same number of candidates; and a cultivator with a partner
        sees the bond rather than being offered their own partner to court
        NOTE: the cast went from twelve to twenty-eight and this page was not looked at again. The
        result was eight identical "A stranger on the road" cards filling half a 3,107px page. It
        is 1,338px now, and the hints read better as a set than they did apart.
  CHECK: npx playwright test e2e/companions.spec.ts
  EXPECT: 8 passed

- [x] G44: everything you can click, a keyboard can reach - no element in the UI carries a click
  EVIDENCE: automatic-evidence=v1; definition-sha256=4e8c6e87f92e9099c9261eb5ce23e57b3f02016bc8caff5d2ada83793fcb62bb; exit=0; EXPECT=matched; output-sha256=7e73bc2580c3afa820cf9538598afbfe6d1516dd823546cae4545322a77a1882; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        handler without either being a real button or having been given both a role and a tabIndex,
        with two reasoned exceptions the test knows about: swallowing a click so it does not reach a
        parent, and a modal backdrop that duplicates a labelled Close button and an Escape handler
        NOTE: axe cannot see this. A `<div onClick>` looks exactly like a decorative div in the
        accessibility tree, so the whole a11y suite passed while the primary control on all twelve
        profession pages could not be reached by Tab - a keyboard user could not gather, mine, forge
        or cook, and could not choose a cultivation manual at character creation, which meant they
        could not start the game at all. This reads the source, which is where the truth is.
  CHECK: npx vitest run src/ui/clickable.test.ts
  EXPECT: 3 passed

- [x] G45: a profession page is a page, not a wall - recipes fold into level bands, every band
  EVIDENCE: automatic-evidence=v1; definition-sha256=81b3db74bd735143dca8ca8992b9722c402e315ce0f31f125d09cce95054c4bd; exit=0; EXPECT=matched; output-sha256=1140b0a59fa7283a26d5d404503b4c8f0838609635d725176a0d07ca2b917816; output-bytes=1901; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        arrives closed and the one holding your current skill level says so in its summary; every
        recipe is still in the document and opening a band shows it; a page with six recipes or
        fewer is shown whole because folding it costs more room than it saves; and a recipe is a
        button, so Tab reaches it and Enter starts it
        NOTE: Artifact Forging was 7,413px and 116 cards in one grid - the immortal recipes tripled
        it and nobody looked at the page afterwards. The shape borrowed here is the Techniques page,
        which holds 478 cards in 2,023px.
  CHECK: npx playwright test e2e/professions.spec.ts
  EXPECT: 10 passed

- [x] G46: the reference pages are summaries you drill into - every Codex group says how much of it
  EVIDENCE: automatic-evidence=v1; definition-sha256=640c7a265bcd7c6f975b7fdcf274552004082ed097170c12e1887585a4190f85; exit=0; EXPECT=matched; output-sha256=7224e27da2c35be1483fa51bef910b2d4f37f93ba523859733a418ca0a311639; output-bytes=1589; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        you have found and opens to show what is in it, and Achievements is a scoreboard with the
        cards one click behind it; nothing is deleted, only folded
        NOTE: the Codex was 10,938px and 318 cards, the tallest page in the game by half again.
        Achievements was 4,309px. Opening the incomplete achievement categories was the first idea
        and it made that page LONGER, because early on every category is incomplete - measured,
        not assumed. 1,206px and 708px now.
  CHECK: npx playwright test e2e/reference.spec.ts
  EXPECT: 8 passed

- [x] G47: the game reveals itself a piece at a time - a new cultivator's sidebar holds fewer than
  EVIDENCE: automatic-evidence=v1; definition-sha256=25a821d3f4f8775da6362c1fcea3df24d340f1f34ba79370f18f3ad307271b87; exit=0; EXPECT=matched; output-sha256=742ab7f9f910a0567273ee53f8440d209198568f6a781a0dd4007cbc887850a9; output-bytes=3285; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        eight entries rather than thirty-one, the opening plays once and does not come back, each
        page says what it is the first time you stand on it and then never again, and an existing
        save keeps every page it earned and is told nothing at all
        NOTE: "there is too much information" was the first thing people said about this game. The
        risk running the other way is worse than the problem: get a condition wrong and a player is
        locked out of part of the game with nothing on screen to say why. So a reveal is permanent
        (`announced` is a record, not a derived value, and it survives rebirth), and a save that has
        already been played is reconciled silently on its first load.
  CHECK: npx playwright test e2e/progression.spec.ts
  EXPECT: 18 passed

- [x] G48: the reveal table is checked against the game rather than against itself - every page the
  EVIDENCE: automatic-evidence=v1; definition-sha256=96c1d217ebe616e213c27ede9a878ba0c8c8c746b99ed97094668efc4e1cb111; exit=0; EXPECT=matched; output-sha256=be3f6fcc484b71d3e37b30ee1987563d44c76fe8a232129b29c1137716cdb9d7; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        router can show has a rule, everything opens to a cultivator who has done everything, no
        profession is revealed before it has a recipe you can actually perform, the dependency graph
        has no cycles and no unknown names, and a page whose prerequisite is shut stays shut
        NOTE: the emptiness check reads the recipe data and the panel list out of SkillPage, not the
        realm numbers written in the table - proven to bite by pushing a cuisine recipe out of reach
        and watching it name the page. The dependency check was proven by removing `needs: ['sect']`
        from the Martial Stage.
  CHECK: npx vitest run src/data/unlocks.test.ts
  EXPECT: 12 passed

- [x] G49: one palette, and no exceptions to it - no colour is written anywhere outside
  EVIDENCE: automatic-evidence=v1; definition-sha256=438aad777feddbc8e2fbed6c8ad88ecd5458e4dd42c38ae977667e1ebb5b69fb; exit=0; EXPECT=matched; output-sha256=5d3128991b9a45cc176aca4d10eb6ef4c96fa0e8b942a045362c90d6370caf0d; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        src/data/palette.ts, every ordered ladder in the game runs low to high along the same ramp,
        diverging scales stay off that ramp, and the eight elements keep eight distinguishable hues
        NOTE: "too many different colours" was the other thing people said. There were around thirty
        hand-picked hexadecimals across eight unrelated ladders - manual grades alone ran grey, gold,
        azure, violet, orange, pink-red, a scale you could not read the direction of. A card could
        show four of them meaning four different things. Nothing new was introduced; twenty-five
        were taken away. Proven to bite by putting a stray orange into the alignment table and by
        running the manual ladder backwards.
  CHECK: npx vitest run src/data/palette.test.ts
  EXPECT: 7 passed

- [x] G50: the interface has three densities and the smallest one really is smaller - Simple cuts at
  EVIDENCE: automatic-evidence=v1; definition-sha256=1b1c31dcb6890f86a39ab1b5336020d549da68f26f3816aadff0a1548e1e36af; exit=0; EXPECT=matched; output-sha256=3256f5d00dc36cf0773d5837c9ac443f9a6b1569cdafd3c83d7cf49559b6e873; output-bytes=3511; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        least 15% of a page's text or 25% of a card's on every page measured, Standard always sits
        between the two, no panel is left as a bare heading, and not one control disappears at any
        level
        NOTE: measured, not asserted. Cultivation drops 58% of its page, Dao 55%, Meridians 41%,
        Character 27%; Artifact Forging drops only 9% of its page but 26% of a recipe card, which
        is the honest unit there because the rest of that page is ingredient lists that must never
        be hidden. Two failures this caught in the writing: three panels whose only content was
        tagged, leaving a heading over an empty box, and a first-card measurement that read a
        locked card and reported 0%.
  CHECK: npx playwright test e2e/detail.spec.ts
  EXPECT: 12 passed

- [x] G51: the opening points at things rather than describing them - the detail question comes
  EVIDENCE: automatic-evidence=v1; definition-sha256=25a821d3f4f8775da6362c1fcea3df24d340f1f34ba79370f18f3ad307271b87; exit=0; EXPECT=matched; output-sha256=bd7cdac5c1f4701f2402420138638f24ebe5f085aca932756cf73a4ded218df8; output-bytes=3285; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        first, the spotlight dims everything but one control, the control it highlights is still
        live and pressing it advances the walk, and the whole thing can be left at any point and
        does not come back
        NOTE: the highlight is one element with a 9999px spread shadow and pointer-events: none, so
        the hole in the dim is a real hole. A tour where you press a picture of a button and the
        real one does nothing teaches nothing. Both the question and the walk are audited by the
        a11y suite, on a phone as well as a desktop.
  CHECK: npx playwright test e2e/progression.spec.ts
  EXPECT: 18 passed

- [x] G52: an existing player's interface is not cut down by the update - a settings file with no
  EVIDENCE: automatic-evidence=v1; definition-sha256=76519e2cb8969e309371d793a3b763202a7ddf1640f40b405075243ec82aa1b4; exit=0; EXPECT=matched; output-sha256=9e800ce438248209e7291034b579dedd2fdd03e5a4b3bb1ccb9fd77b22923543; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        detail level in it belongs to somebody who has been playing the full thing, and stays on it
        NOTE: the same shape of mistake as taking a veteran's pages away, and caught by the same
        kind of test. Proven to bite by removing the rule and watching an established player drop
        to Standard.
  CHECK: npx vitest run src/platform/settings.test.ts
  EXPECT: 5 passed

- [x] G53: every collapsible section in the game starts closed - no `<details>` anywhere in the UI
  EVIDENCE: automatic-evidence=v1; definition-sha256=c64c4d427f9db21bd744673f27215b10273efcb26ff162f4d1aa89676d516a8f; exit=0; EXPECT=matched; output-sha256=6346938040a7792d63ee99a3febf6234824881c0ea141187a6718b5678033a2a; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        carries an `open` attribute, and the fold you would have wanted open says so in its summary
        instead
        NOTE: five places used to decide for you - the profession band holding your level, the
        Techniques path you walk, the pavilion's newest floor, a town's market, and the perk shop
        at rebirth. Each was defensible alone and the set of them was not: you could not predict
        what a page looked like on arrival, which is the opposite of what folding is for. Read from
        the source, because `open` is a static attribute no runtime test of one page would catch
        across eighteen call sites. Proven to bite by reopening the Techniques path fold.
  CHECK: npx vitest run src/ui/folds.test.ts
  EXPECT: 3 passed

- [x] G54: the console stays quiet - walking every page in the sidebar, at all three detail levels,
  EVIDENCE: automatic-evidence=v1; definition-sha256=e0254f6c410c942474bd7e70f0c0c43f7b31e42f842d6efb3f898eefe6d83e25; exit=0; EXPECT=matched; output-sha256=d2080573743b6b9a1482d9c19732ac9fe96d9a38e7630917a4d83cd38fc1eb15; output-bytes=749; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        with every fold on the page forced open, produces no error and no warning
        NOTE: nothing else in this suite would notice. The a11y walk reads the accessibility tree,
        the detail walk counts characters, and neither would care if the game logged a stack trace
        on every render. The test emits a canary error of its own first and asserts it was heard,
        because a listener attached to the wrong page reports a clean walk through a burning
        building.
  CHECK: npx playwright test e2e/clean.spec.ts
  EXPECT: 2 passed

- [x] G55: nothing slides sideways on a phone - every page, with every fold open, fits a 320px
  EVIDENCE: automatic-evidence=v1; definition-sha256=505eaee982e20b85b9766cdee363a8fbbe48ef40db179c2c9b363cd0c06c7836; exit=0; EXPECT=matched; output-sha256=c9950e6fd19c5c946f9a8be773ba0e1b4993ffdc649472c5880e101e7d7ebe5c; output-bytes=755; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        screen, measured against the page's content box rather than the edge of the screen
        NOTE: the Dao Companion report. Card columns had a hard 300px minimum and sat in a 296px
        grid; at 320px the card ran 4px into the page padding and nothing scrolled yet, so a check
        against the viewport passed. On the reporter's phone the same 4px was a page that drifted
        under the thumb. Every grid column's minimum is now `min(Npx, 100%)`. Proven to bite by
        putting the bare 300px back.
  CHECK: npx playwright test e2e/overflow.spec.ts
  EXPECT: 1 passed

- [x] G56: the World page is its map - no tabs; every region, town and sect on it as a real
  EVIDENCE: automatic-evidence=v1; definition-sha256=001922333016e9ab3487cdf0659763f19d2c3bcf38149bb8e6418ccb52877f3a; exit=0; EXPECT=matched; output-sha256=e89af3ca56e4c9eb85a10c7d3ac7c00cb0a16283b4491a9cc030e09ef7b3270d; output-bytes=3981; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        button; a town opens in front of the map with a tab per venue (market, auction, restaurant,
        teahouse) and its region's painting faded behind it; a town you are not in shows its doors
        shut and offers the road, or refuses it with the reason; the almanac and world events open
        from the map's corner
  CHECK: npx playwright test e2e/world.spec.ts
  EXPECT: 28 passed

- [x] G57: the world map's geography holds - every region placed, none drawn on top of another,
  EVIDENCE: automatic-evidence=v1; definition-sha256=7aa67c1bbaec723555113f7874c60a2366b9e352507933af7dab5b4c7107aaa0; exit=0; EXPECT=matched; output-sha256=d288b3ab9f35280e35797a0a5476cf5969f7758d3afdc6f93501e96a17810a9c; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        each sect's gate above its town where it cannot cover the name, and roads crossing only
        where the network forces it (it is not planar; one crossing is the minimum)
  CHECK: npx vitest run src/data/worldMap.test.ts
  EXPECT: 4 passed

- [x] G58: every palette colour is contrast-checked, on every surface including a hovered card
  EVIDENCE: automatic-evidence=v1; definition-sha256=71f4aab23e5602dae81e39270c5f9bc3a90957d5fe7b90166f8ca43d187a5b23; exit=0; EXPECT=matched; output-sha256=05fbad01bdfaa57bf8bcb18e6fb432551677c8027f60ece899a918897da31dc0; output-bytes=3127; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        NOTE: after the palette was centralised, the contrast script matched `color: '#...'` and the
        palette writes its colours as bare strings, so it checked no data colour at all while
        printing "All pairs meet WCAG AA". It surfaced three failures the moment it looked: the Fire
        colour, crimson and faint text were each just under AA on a hovered card — found first as
        an intermittent axe failure that depended on where the mouse happened to be.
  CHECK: npm run contrast
  EXPECT: All pairs meet WCAG AA

- [x] G59: every dialog covers the whole screen, wherever it was opened from - a page, the map, or
  EVIDENCE: automatic-evidence=v1; definition-sha256=766ad72f4e1f35713e5c9bd74c0d473c2d7a15b2ebe594f66610755d0819b199; exit=0; EXPECT=matched; output-sha256=7cbdff33ea97d0f3fd0581ec18b9fcb200dd2643e6e9bd4d42605ea9abdd5bbb; output-bytes=1239; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        inside another dialog
        NOTE: the page slide-in animation held an identity transform after it ended (`both` fill),
        and a transformed ancestor is the containing block for every `position: fixed` descendant.
        From that deploy on, every dialog opened from a page was laid out inside the page: on a
        phone a town opened from the map had its top under the top bar, on a desktop dialogs were
        boxed into the main column. Axe passed throughout — the dialog was present and labelled,
        just in the wrong place. Every transform animation now uses `backwards`. Proven to bite by
        putting `both` back.
  CHECK: npx playwright test e2e/dialogs.spec.ts
  EXPECT: 6 passed

- [x] G60: the acupoints land on the painted meridian chart - every point inside the part of the
  EVIDENCE: automatic-evidence=v1; definition-sha256=a0c783afca4be5f8939a2980f4a36aba7c1b69d1ba57c6dcb45f5b72fadd5216; exit=0; EXPECT=matched; output-sha256=9789e62416ca6d5d7412071248ead5e623e07fb1d89123f6396ae2819616bb01; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        chart the body map shows, on its own side of the body, in anatomical order, with the hands
        below the hips as the painting draws them
        NOTE: the landmarks were measured off the painting with a grid overlaid and checked by
        drawing every mapped point back onto it. Arms and body are mapped separately because the
        painting's proportions differ from the drawn figure the points were written for.
        NOTE: the chart is also cut out of its brown silk at build time, so the panel shows around
        the body. Not by colour — the belly is as dark as the silk and the weave defeated a flood
        fill — but along an outline traced from the same measurements; the fifth check confirms
        the cut is transparent in the silk and solid at the head, dantian, both palms and both feet.
        NOTE: the chart is fingerprinted (src/ui/meridianChart.json). The build ships only the
        chart the landmarks were measured on, and the sixth check fails when art/scenes holds a new
        one, so a replaced chart is measured rather than shown with the old chart's points.
        NOTE (2026-09-26): re-measured for the new icon-and-ink meridian body (1024x1536,
        transparent). The seventh check reads the SHIPPED figure and requires every one of the 34
        acupoints to sit on solid painted body; proven to bite by pushing the palm points 60px out,
        which put Laogong in empty space on both sides.
  CHECK: npx vitest run src/ui/bodyArt.test.ts
  EXPECT: 7 passed

- [x] G61: a dialog stays where the player scrolled it - a town's sheet, far taller than the
  EVIDENCE: automatic-evidence=v1; definition-sha256=336e7120b525e15e85952535d1dead4d186057b51b96066ea256cc0e953cb1a4; exit=0; EXPECT=matched; output-sha256=9587bcf8915ae5e0ef1412c3b12a188f2ddb9957c518c31a11ebcef5a1068de9; output-bytes=721; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        screen, scrolls and holds its position through many game ticks
        NOTE: the dialog re-ran its opening setup on every render (its onClose was a new inline
        function each time) and each run focused the Close button, which scrolled the sheet back
        to the top. Proven to bite: with the old dependency restored the test fails on desktop
        and phone.
  CHECK: npx playwright test e2e/world.spec.ts -g "stays where"
  EXPECT: 2 passed

- [x] G62: a monster portrait painted on a flat colour has it taken out at build time, and the
  EVIDENCE: automatic-evidence=v1; definition-sha256=7900ffbb628e8095fd17845d710c5b1855ef02d6a0d3b74aa861167ac40d6b18; exit=0; EXPECT=matched; output-sha256=1dd97be928399e7b4a576b3776179e23bfa679c7656de5c39be056f747d0cd55; output-bytes=187; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        old dark paintings are never cut into
        NOTE: keys only a flat (95% of the border), not-near-black border with no transparency of
        its own. Proven to bite: with the near-black rule removed, the painting check fails.
  CHECK: npx vitest run scripts/key-background.test.ts
  EXPECT: 6 passed

- [x] G63: a transparent character portrait is cropped to its own head - whole head inside,
  EVIDENCE: automatic-evidence=v1; definition-sha256=1dc8ddb1db63a937bb65d087601ab24f1815395f582d57a980395cb5b811c2fa; exit=0; EXPECT=matched; output-sha256=e18798ceafd836df66ddff9db295704825b7915ca8d994cac1d5a00f99ef0509; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        little space above it, centred on it wherever the painting put it; an opaque portrait
        falls back to the fixed crop
        NOTE: proven to bite: with the crop always centred on the image, the off-centre bust fails.
  CHECK: npx vitest run scripts/head-crop.test.ts
  EXPECT: 4 passed

- [x] G64: every member of the cast (12 rivals, 16 wanderers) has a written look, so every one
  EVIDENCE: automatic-evidence=v1; definition-sha256=fcbe21e4955859e4ec6bedf421780b849612c10c3e473b4ea66fc133ccd70554; exit=0; EXPECT=matched; output-sha256=ed7aaa981975fa0ab0ab438ec214db870da9249b259ed921753c0fedc8aea8a2; output-bytes=211; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        gets a portrait prompt, and there are no looks for people who are not in the game
  CHECK: npx vitest run scripts/art-prompts.test.ts
  EXPECT: 1 passed

- [x] G65: the body shows your realm - every realm maps to a dantian stage that never goes
  EVIDENCE: automatic-evidence=v1; definition-sha256=9b61dc42e9787a7c91e2d490ea7efa64e01d549125477cdace931ccf53b80467; exit=0; EXPECT=matched; output-sha256=eb6d47b201a536d361d09a0b7f938892a8ff3b16621f56bbc98960170a4d4aa8; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        backwards (spark, mist, pool, golden core, Nascent Soul, severed spirit, soul and body as
        one, immortal light, the Dao within); the grade earned shows (a flawless core wears a ring,
        a ninth-grade one does not; a cracked foundation is cracked) and is named under the body
        and in the body map's label
        NOTE: proven to bite: with the ring switched off, the flawless-core test fails.
  CHECK: npx vitest run src/data/dantian.test.ts
  EXPECT: 5 passed

- [x] G66: the dantian is drawn on the body in the game, named, with its grade
  CHECK: npx playwright test e2e/dantian.spec.ts
  EXPECT: 6 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=3d43b7c0a8d8b53428248a975a7385c581f3fc58233f64cd386e0dbdcc5c6b97; exit=0; EXPECT=matched; output-sha256=b98ca26f866490ec5b41614652e085b9d95323faa8f493c1f7cfbc0f0d0a80ae; output-bytes=1188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G67: the tribulation is a full-screen scene that replays the engine's report bolt by bolt -
  EVIDENCE: automatic-evidence=v1; definition-sha256=c5be711245ff6646b3d124402859a5ad22d0552235f0558a5eda799d693b1b66; exit=0; EXPECT=matched; output-sha256=bda25542fddfc722deb3ce474784db3d37c5eda59b0679e6611a4a7753538809; output-bytes=1687; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        talisman, pill, companion, heart demon, verdict - covers the viewport, passes WCAG A/AA
        mid-storm, on victory and on defeat, can be skipped or escaped at any moment, hands focus to
        Continue, makes the game behind it inert, and draws no flash or lightning under reduced
        motion
  CHECK: npx playwright test e2e/tribulation.spec.ts
  EXPECT: 8 passed

- [x] G68: every tribulation's storm is watchable (5-22s) and never flashes the screen more
  EVIDENCE: automatic-evidence=v1; definition-sha256=4b66510ff505bf802fb7a93804fe7ee4bc7083ef670abd29b349b4830fce7718; exit=0; EXPECT=matched; output-sha256=32c41f50fbf3cf54c0091329cba969717cc71c2e5fec0f0b83b9c6ac69d8a880; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        than three times in a second (WCAG 2.3.1)
        NOTE: proven to bite: with the flash gap removed, Heaven Immortal's storm flashes 4 times
        in one second.
  CHECK: npx vitest run src/ui/tribulationTiming.test.ts
  EXPECT: 3 passed

- [x] G69: a fight reports every blow for the screen - your strikes and misses, the foe's blows,
  EVIDENCE: automatic-evidence=v1; definition-sha256=5987b8611dfbbda5653010345d6ac3a1f18a9bf289b66e5f0c71f04e36eb3845; exit=0; EXPECT=matched; output-sha256=8fb95032dad07cf4124b0a8d324a4f2e55800237b8007fc77d40e9b706e75ee5; output-bytes=189; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        the kill - and keeps only the last few however long it ran
        NOTE: proven to bite: with the foe's blows no longer reported, the first check fails.
  CHECK: npx vitest run src/engine/blows.test.ts
  EXPECT: 3 passed

- [x] G70: a fight you can see - numbers rise off whoever was hit on both sides, a fallen foe
  EVIDENCE: automatic-evidence=v1; definition-sha256=7ff9e2659d18baee35a11df7f699a51cc02475b21e0c4ef01ac3152988ad78f3; exit=0; EXPECT=matched; output-sha256=8c1ab2e660dafa78ed7ebfbfc0b08e522eb2961100793a69e87ec63f33c67e0a; output-bytes=1641; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        dissolves and the next arrives, the numbers clear rather than pile up, the fight passes
        WCAG A/AA mid-blow, and with effects off nothing moves
  CHECK: npx playwright test e2e/combat-feel.spec.ts
  EXPECT: 8 passed

- [x] G71: the next goal is honest - its estimate of the next stage is within a quarter of how
  EVIDENCE: automatic-evidence=v1; definition-sha256=13a453efdb555dcca6e690337e4f69514994682bb5666a4dbe7495883c2b1aee; exit=0; EXPECT=matched; output-sha256=ad9d150ab85c675a38f7451edefc10b5c5738addc3e204b66020702fa5214b7b; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        long meditation actually takes, it tells a player who is not meditating to meditate, it
        says to break through once the base is ready, and it names what opens next
        NOTE: proven to bite: the first estimate divided by the first lap's yield and said 484s
        for a stage that took 260s; the estimate now plays out the laps (seals opening as it goes)
        and lands at 232/260, 100/96, 108/104, 112/108.
  CHECK: npx vitest run src/engine/goals.test.ts
  EXPECT: 4 passed

- [x] G72: notifications go out once, on the change, only when switched on, allowed, and the game
  EVIDENCE: automatic-evidence=v1; definition-sha256=9c0ed13bdea1009bbb487fe41d2914ba75b1ac20e4a138491b49724b46bc3d6a; exit=0; EXPECT=matched; output-sha256=4cce03329e3cffc8c99c5db0bca2cb7085e82841f6fbe4633bfb7ae31ecd829a; output-bytes=1267; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        is out of sight
        NOTE: the first version of this test passed vacuously - an old save caught up on load, so
        the base was ready before the page existed and nothing could have been sent. The save is
        now stamped fresh so the change happens while the page is open.
  CHECK: npx playwright test e2e/notify.spec.ts
  EXPECT: 6 passed

- [x] G73: the player has a portrait slot of their own (player-male / player-female), and every
  EVIDENCE: automatic-evidence=v1; definition-sha256=2d84b75942eb31713a22b755823039c38d0ed8f5a23de4edd4ecfbc54cd4d063; exit=0; EXPECT=matched; output-sha256=a5b8339b9a30c1f562286edb74f3049156f1089b9114f2917dc687279b882b45; output-bytes=202; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        portrait file is named for someone in the game
        NOTE: checked with a stand-in file: the Character page showed the painted portrait while it
        existed and the drawn one once it was removed.
  CHECK: npx vitest run src/data/content.test.ts
  EXPECT: 12 passed

- [x] G74: time away is told as a story built only from what the catch-up measured - the world's
  EVIDENCE: automatic-evidence=v1; definition-sha256=b87bfa512244fecfbdc886800764ef802e8482d012330d1fe86f2603492c6dbc; exit=0; EXPECT=matched; output-sha256=6a6cb650fe2dc8a6c770c59cb1a1765f6c32c3f24f621ed27f28f30c19f75ed1; output-bytes=189; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        days, a stage that gave way only if one did, a hunt as a hunt, a defeat and the absence cap
        only when they happened - checked on a real catch-up of meditation and of a hunt
  CHECK: npx vitest run src/engine/away.test.ts
  EXPECT: 6 passed

- [x] G75: the day's fortune comes with each new day after the first, once, and is gone once
  EVIDENCE: automatic-evidence=v1; definition-sha256=b7213ec8631d0b80fd65962b545824f4810ef66267bb4e7fa7f0aecd2b0d59db; exit=0; EXPECT=matched; output-sha256=d6d0ade47d507053c15860ab683baf50a1f023bbe621676e2f0143319722b2bc; output-bytes=178; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        drawn; the streak counts days in a row and starts again after a gap
  CHECK: npx vitest run src/engine/daily.test.ts
  EXPECT: 3 passed

- [x] G76: the fortune card appears on a new day, the draw reads the day (stick, almanac, three
  EVIDENCE: automatic-evidence=v1; definition-sha256=e03ed9a29cf4885197dd4b9332df56e134684cccaace2ed4f65d9b654eb4876b; exit=0; EXPECT=matched; output-sha256=a17d2eb452769192365879c89e1daefb5179e3ee3ae005647bebbe2e1bd2e10f; output-bytes=995; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        tasks), it passes WCAG A/AA before and after the draw, stays gone after a reload, and "Not
        today" puts it away
        NOTE: its audit found the stability bar's label at under 2:1 on azure - a state (a full
        stage being steadied) the other audits never reached. The fill is now the qi bar's blue.
  CHECK: npx playwright test e2e/daily.spec.ts
  EXPECT: 4 passed

- [x] G77: every page whose requirement names a realm and level opens at exactly that level, and
  EVIDENCE: automatic-evidence=v1; definition-sha256=6c89a47ec6f64609f1c23f1cbb9a085b48e44fee61b46e127465511cc4863403; exit=0; EXPECT=matched; output-sha256=0b0adefb77a787a90691e06ec712edf26a92cdd38dd10b37ab2ae1d053ca4979; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        no requirement names a realm in a form the check cannot read
        NOTE: the pacing report found every stage requirement a stage behind its rule ("third
        stage" for Level 4). The text is now written from the stage names. Proven to bite both
        ways: the old wording fails the coverage check, a text one level off fails the level check.
  CHECK: npx vitest run src/data/unlocks.test.ts
  EXPECT: 39 passed

- [x] G78: the world's art is guarded like the cast's - every sect emblem is named for a sect, and
  EVIDENCE: automatic-evidence=v1; definition-sha256=64d63c766fd160bee3c4eb45f2fe44f23d3927578bdf132aaa587891ea849566; exit=0; EXPECT=matched; output-sha256=827cbe33fd0efff90212d118aa9a763987c38a75348b73d54507038b581c39c8; output-bytes=202; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        the world map shipped is the one its places were measured on (a new map is held back, and
        the game draws its own, until they are re-measured)
        NOTE: proven to bite: with the fingerprint changed, the build refused to ship the map and
        this check failed; restored, both pass.
  CHECK: npx vitest run src/data/content.test.ts
  EXPECT: 14 passed

- [x] G79: every region on the map and every sect has a written look, so each gets a prompt
  CHECK: npx vitest run scripts/art-prompts.test.ts
  EXPECT: 2 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=c9e878f3bb5b31b2db2f02ce01616098339c38ce49af6931a205f46f5f917e47; exit=0; EXPECT=matched; output-sha256=b6de966212420bd3b321b869ece46bdc112606ce54da50484c3ee55adf57f219; output-bytes=211; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G80: a stray mark on a portrait - a model's faint signature along an edge, or a speck far
  EVIDENCE: automatic-evidence=v1; definition-sha256=25c9d9a7f157917cc92e8b01d2738b70fc730b4cd73751b5f6f178af98c77f2b; exit=0; EXPECT=matched; output-sha256=0c78352106e9ce66223d37fc38b9a353104eecfeac6779e35a57bd80703996f4; output-bytes=176; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        from the figure - is taken off the shipped copy, and the creature and its own loose pieces
        (embers, wisps, flame and feather tips) never are; across all 59 real monsters only the
        kneeling statue's signature is found - including the rift serpent and severing wraith,
        painted cut through by bands of nothing, whose fin and robe tips must stay
        NOTE: measured, not assumed. The first rule missed most of the signature (it sits beside
        the statue's base); the second also took flame, wisp and feather tips off six monsters,
        seen by painting what it removed in magenta; a third caught dust flecks. The shipped rule
        clears 3,211 pixels of the statue, all of them the signature. One test was vacuous (it
        checked the gaps between the letters) and was fixed to check the letters. Then the second
        batch: the rule took 350 and 190 pixels of fin and robe tips off the rift serpent and the
        severing wraith (magenta again), because it measured "the creature" as its largest piece
        and both are painted in pieces. Writing must now lie outside every large piece together;
        the pieces test fails (6 marks taken) under the old rule.
  CHECK: npx vitest run scripts/clean-specks.test.ts
  EXPECT: 6 passed

- [x] G81: nobody new goes 45 minutes without something opening, or has more than four pages
  EVIDENCE: automatic-evidence=v1; definition-sha256=a5b4023d09e31dc91c05b75f476c18efa4f35f04e0bb676579c03d076cc43afb; exit=0; EXPECT=matched; output-sha256=223c0b210ac9efac8e7e03cee795ed0b6bac48dc7a3a00ec0519d1184071a533; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        dumped on them at once, in the first five hours
        NOTE: the pacing report showed 57 minutes of nothing from Qi Refining Level 6 to
        Foundation, then ten pages at once, then 84 minutes of nothing. Achievements and Codex now
        open at Qi Refining L7, Physique at L8, Cave Abode at L9; Foundation L1 brings three
        pages, L2 two, L3 one; Master & Disciples moved from L6 to L5. The guard plays one seed
        for five hours; with the old table put back it fails with 77 minutes of nothing.
  CHECK: npx vitest run scripts/pacing-report.test.ts
  EXPECT: 1 passed

- [x] G82: a blow in a fight is easy to see - the foe is drawn at 150px (190 for a boss), each hit
  EVIDENCE: automatic-evidence=v1; definition-sha256=180c78701c6c5f5895e2c96e490a3151cf06f4c44665a91bf1af3a50c8d594fd; exit=0; EXPECT=matched; output-sha256=c270c7a1fc25a42b6b48b503448ce3cd1ad7ca222e40b53c08fa8759e62f7b54; output-bytes=2219; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        leaves a stroke across it in the colour of what struck it, and every damage number stays
        inside the battle panel on the desktop and on a phone
        NOTE: the foe was 96px and its flinch 7px, so blows were easy to miss. Numbers are now 24px
        (crits 36), lunges and flinches about twice the size, milestone bursts larger and backed
        with shadow. Measured, not assumed: sampling every number's box each frame found one of
        yours landing on the page heading and, on a phone, the foe's flying 19px off the left edge;
        both fixed (a tighter spread on your side, the foe centred when the fight is one column),
        and the phone check fails with the centring taken out. The stroke was invisible on pale
        creatures until it was given an ink edge.
  CHECK: npx playwright test e2e/combat-feel.spec.ts
  EXPECT: 12 passed

- [x] G83: a portrait that came back as the wrong person - a woman drawn as a man - is kept but
  EVIDENCE: automatic-evidence=v1; definition-sha256=951c749687e8ea91bf981d413cc4d88d8f06c8b2f7a4fc93d0db0cceec9a1b1c; exit=0; EXPECT=matched; output-sha256=52754aa0f730fcaa69e54053083501217f4bc4cf3a910c72cabde67b780e8d36; output-bytes=213; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        never shipped: the game shows its drawn stand-in, and the prompts list it to redo
        NOTE: of the 30 portraits, four warrior women and the female player came back as men (the
        female player a near-copy of the male one, made just before it). They are held by exact
        fingerprint in scripts/held-art.json, so saving a new render over one ships it with no
        other step. Every portrait prompt now states the gender outright with the right pronouns.
        The check reads what `npm run art` actually wrote; with the hold emptied it fails on
        player-female.webp.
  CHECK: npx vitest run src/data/content.test.ts -t "held"
  EXPECT: 1 passed

- [x] G84: a town or sect opened from the map is a scene - its region's painting fills a wide frame
  EVIDENCE: automatic-evidence=v1; definition-sha256=66f5d7b86e93204b17471ee3db984110d603a08c5c4b1a9d70e249ddb6e61e44; exit=0; EXPECT=matched; output-sha256=34a46d10fd5ed90c4fe66686f628a8a8520cd1649beec5a789de3f27f10f2f9d; output-bytes=763; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        at full strength and the content is a card laid on it (a band above it on a phone)
        NOTE: it was a faint wash (a third of its strength, masked away down the page) behind a
        dialog as wide as the frame, so the panels hid most of it. The card sits on the left
        because the game's notices appear top right and covered its Close button there. The card
        is still the dialog and still what scrolls, so focus, Escape and the scroll guard are
        unchanged. Made full-width again, the test fails.
  CHECK: npx playwright test e2e/world.spec.ts -g "a place is a scene"
  EXPECT: 2 passed

- [x] G85: a town's doors (market, auction, restaurant, teahouse) sit on one row as equal tiles,
  EVIDENCE: automatic-evidence=v1; definition-sha256=88de6c84d5ae1be99b0f3a06399a57ed15d0b3bc9e601adbdd8a6d7ed54fb837; exit=0; EXPECT=matched; output-sha256=59263e6211d5fe8ae7852d1e10b4c13943a1e5db004b7fa571cb83256a98deb1; output-bytes=707; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        every name whole, on the desktop and on a phone
        NOTE: in the narrower card the Teahouse wrapped onto a line of its own; as tiles on a phone
        "Restaurant" broke into "Restaura / nt". The names are sized to the row (container units)
        and never wrap. The test fails on the old wrapping layout (both projects) and, on a phone,
        with the fixed text size put back.
  CHECK: npx playwright test e2e/world.spec.ts -g "doors sit on one row"
  EXPECT: 2 passed

- [x] G86: the map's marks look of a piece with the painted crests - studded gold medallions,
  EVIDENCE: automatic-evidence=v1; definition-sha256=770a3e460d1dc9c21896990493a52c1809988bffcff70fd173e32a215f3deb46; exit=0; EXPECT=matched; output-sha256=b408db0e2870379da475007a2fb545f496596f4e6f012dcff7659605d3b1c54b; output-bytes=706; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        plaques with gold ends, each sect's own crest on a seal in its road's colour - and no mark
        covers another or leaves the map, at every width from a phone to a wide monitor
        NOTE: gold studs on a gold ring vanished, so the ring is built like the crests: gold
        hairlines round a dark band that carries them. The crests, larger than the pennants they
        replaced, touched their towns and on a phone landed on names; the gates were raised,
        three moved, and the phone given smaller marks. Measured at six widths, every pair; with
        the old gate positions it fails at 375px.
        NOTE: once, under a full suite's load, the 375px check read the marks before the map had
        laid itself out at the new width; it now measures until the layout settles (a real overlap
        does not settle away: a crest moved onto its town still fails it).
  CHECK: npx playwright test e2e/world.spec.ts -g "covers another"
  EXPECT: 2 passed

- [x] G87: the day's fortune card gives its words a real line on a phone
  EVIDENCE: automatic-evidence=v1; definition-sha256=d9aa8919d6effa9a4a8e69f1230b00a747d274d0dcdf4a0e773d744852596bd9; exit=0; EXPECT=matched; output-sha256=044a5774ea7b404fd41571e7fd96675224aff68065594bc3f648c2180c349240; output-bytes=749; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        NOTE: with a flex basis of nothing the invitation was squeezed to one word a line beside
        its buttons, taller than the screen. Fails with the old basis put back.
  CHECK: npx playwright test e2e/daily.spec.ts -g "offers the sticks"
  EXPECT: 2 passed

- [x] G88: the land of every region, walking on it and the camera over it are rules with tests -
  EVIDENCE: automatic-evidence=v1; definition-sha256=adb9f0854909e1560028b56f0d250740de5acb597f3f946da2b02cbbd26d90a5; exit=0; EXPECT=matched; output-sha256=20e6f6b7d4e9726ada940e12ae13367dc86a1f42d76847c7740e64d97fb45df8; output-bytes=204; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        a flat clearing above the water at the centre, mountains past the edge, no tree in water
        or town, walking the way the camera looks, running, jumping and landing, feet never below
        the ground, no way out of the region, wading, lava as a wall, a camera never inside a hill,
        and the same ground covered at 15 frames a second as at 60
        NOTE: measured, not assumed. The first land had no water anywhere (noise bunches between
        0.3 and 0.7; stretched to fill the range). The lava test searched only one direction and
        skipped itself when it found none; it now searches all of them and fails if there is none.
        Clamping each frame's step made a slow machine walk in slow motion (seen on the phone run);
        long frames are now walked in short steps, and the test fails with the clamp put back.
  CHECK: npx vitest run src/world3d
  EXPECT: 292 passed

- [x] G89: walking a region opens from the World page and from the town you stand in, draws, is
  EVIDENCE: automatic-evidence=v1; definition-sha256=03e52216f5dbd278b364a8dc9b59020e4199b2bbb4ec144de8907ef5752c61d7; exit=0; EXPECT=matched; output-sha256=30228ebd77f2a078ea0da8f6afb6508ae353a7127654b587823d490de3f6b09d; output-bytes=3520; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        walked by the keyboard, is a dialog (audited, Escape back to the map, focus returned), and
        is its own download that nobody fetches until they walk
        NOTE: the download check fails when the walking mode is imported eagerly.
        NOTE: the one unexplained failure seen once before was found: the sect's hall test pressed
        Enter the instant it stood at the door, before a frame had found the door; it now waits for
        the prompt, as a player does.
  CHECK: npx playwright test e2e/walk.spec.ts
  EXPECT: 22 passed

- [x] G90: the offline cache does not fetch the walking mode for everybody who installs the game;
  EVIDENCE: automatic-evidence=v1; definition-sha256=503c5dc639d1fc9ae4abf23e94f9cfd92dcefe0a82f9d4f80a0d0d8d6415ddbd; exit=0; EXPECT=matched; output-sha256=e36363503135dca62e37648d06a0a74e15bff6f02e4992002c56677014e29399; output-bytes=7; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        it is cached the first time it is used
        NOTE: the precache took every script, so the 249 KB of three.js would have arrived in the
        background for every installed player, walker or not.
  CHECK: node -e "const s=require('fs').readFileSync('dist/sw.js','utf8');console.log((s.match(/assets\/WalkMode/g)||[]).length, s.includes('walking-mode'))"
  EXPECT: 0 true

- [x] G91: every region is built and can be walked through - its town to its tier with a building
  EVIDENCE: automatic-evidence=v1; definition-sha256=2d94d2f66d6eea178035e69105cd3093e9dbcbde75069d10fad186f01968ab76; exit=0; EXPECT=matched; output-sha256=98b5121728710fcdc97463b7784aa9496c4f013006b9ca95c1c51f15d006a122; output-bytes=202; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        for each venue, the sect that holds it on a plateau with a road up, the harbour's pier over
        open water, the battlefield's fallen god - with nothing built on anything else, every
        building on level ground, walls you cannot walk through, a camera that stays in front of
        them, and a walk from where you arrive through the town to the sect's courtyard
        NOTE: measured, not assumed. A road that doubled back tilted itself where its two halves ran
        close; the regions were too small for a city and a sect (widened to 130 m); you arrived on
        the slope at the town's edge; the pier ran out through the arrival point and then stood on a
        causeway, until decks gave it open water beneath. The walk-through fails in all eight
        regions with a house put across the street; the solid-wall e2e fails with collision off.
  CHECK: npx vitest run src/world3d/site.test.ts
  EXPECT: 85 passed

- [x] G92: every venue and every sect's hall has a door you can walk up to; F, Enter or the prompt
  EVIDENCE: automatic-evidence=v1; definition-sha256=0465814a8ce2477f95e713ad1c63a00456441f8f4f27924ce91a6052fb7ba8d3; exit=0; EXPECT=matched; output-sha256=67dc9ad841ef6303f0d2f9dc4ebb0084e800a3b095adf7f76b8d7bf2de742105; output-bytes=1343; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        opens the same screen as on the map, over the street; while it is open the figure stands
        still and the venue has the keyboard - Escape closes the venue and leaves you in the street,
        and typing in the market's search walks nobody anywhere; the sect's hall leads on to the
        Sects page
        NOTE: both keyboard rules fail when taken out (Escape then left the walk entirely; typing
        "w" in the search walked the figure). Where two places overlapped, the name at the bottom
        was the first listed rather than the one you stood in; it is now the one you are most
        nearly in the middle of.
  CHECK: npx playwright test e2e/walk.spec.ts -g "door|typing|hall opens"
  EXPECT: 6 passed

- [x] G93: every region has its people - the whole cast of twenty-eight placed once each (rivals in
  EVIDENCE: automatic-evidence=v1; definition-sha256=a24fc452f990ab7b9aae4fc5e710ad348e1e2d875a6516006da8749369da3565; exit=0; EXPECT=matched; output-sha256=b422b403594957f997e6ad6acbfcefe29f17aa6bb055c0ad6bf4125cb4504097; output-bytes=202; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        their sect's courtyard, each wanderer in their home region at the kind of spot their meeting
        hint describes, never at the arrival point), a keeper at every venue, townsfolk walking and
        standing, disciples drilling, a city's gate guards - all standing where they can be reached,
        none walking through a wall or standing in a door, and nobody walkable-through; walking up
        to a wanderer is how you meet them, and everybody has something to say in their own voice
        NOTE: measured, not assumed. Village stallholders and market-goers first stood inside the
        stalls; the ferryman and the laughing blade first waited within a few steps of where you
        arrive (the test for that fails with the old spots). You walked through people until the
        walker stepped round them (fails with that off). On a narrow screen the controls panel
        covered the "Talk to" prompt so it could not be pressed. Two older heavy tests timed out
        under the fuller suite and were given explicit time.
  CHECK: npx vitest run src/world3d/people.test.ts
  EXPECT: 62 passed

- [x] G94: what is found by walking is paid by the engine, like idle play - a gathering spot is the
  EVIDENCE: automatic-evidence=v1; definition-sha256=1f27fcd636da6ffd670497b799fcded6970978b9b7049d4b9496d22f5dda9b0c; exit=0; EXPECT=matched; output-sha256=2c0c1cccfe5e52fbecd9a7f00812a137996186a12dfc8836811b9e1900b4586d; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        idle action's own completions (its experience, comprehension, doubles and rare finds) worth
        a short spell of it, grows back after three days and asks the plant's own level; a landmark
        teaches a tenth of a Dao level once; a secret pays once; each only in the region you stand
        in and never on the road; a save from before walking loads with nothing found
        NOTE: both "where you stand" rules fail when taken out (a spot in the marsh could be picked
        from the foothills; a secret claimed from anywhere).
  CHECK: npx vitest run src/engine/explore.test.ts
  EXPECT: 15 passed

- [x] G95: the wilds of every region are laid out and can be reached - a waystone for each
  EVIDENCE: automatic-evidence=v1; definition-sha256=99e91de53b3cb3084ebb76df6ba2fa16d4aace052dfc4ae4c1e0124e96ff1f05; exit=0; EXPECT=matched; output-sha256=96933e502a9de45949712940af4e9967b7793804316a25c8ef0a9019b91fd2f7; output-bytes=202; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        neighbouring region on the bearing the world map gives, with a road out from the town that
        nothing stands in, never through lava, clear of the sect and of the other roads; three
        landmarks each on level ground, far apart and out of town; three secrets where their hints
        say (behind their landmark, on the heights, at the shore, at the far edge), off the roads;
        sixteen gathering spots spread over every quarter - every one of them reachable on foot from
        where you arrive, walked by a flood fill over the region
        NOTE: measured, not assumed. Roads that followed the hills climbed at 1.3 in the mountains
        (now graded at 0.28, cutting through); a road out of the walled city started inside its
        corner and ran through the houses (now starts past the walls; fails with the old start).
  CHECK: npx vitest run src/world3d/wilds.test.ts
  EXPECT: 88 passed

- [x] G96: exploring works from the keyboard and reads out properly - F gathers at a spot and the
  EVIDENCE: automatic-evidence=v1; definition-sha256=9d523d55602935aa98622a5fe17f84143ebf3e5563fd5485b60550f3d8ebc64b; exit=0; EXPECT=matched; output-sha256=ca91309efbf55906935a3de0ea0d57f5380ccc855fddd89530805975d4ed67fa; output-bytes=1915; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        prompt then says when it grows back; walking onto a landmark finds it and tells its story
        (once); a secret is searched and shows what was in it, then is gone; M and the Map button
        open the region's map, which writes out everything it shows beside the picture, and Escape
        goes back to walking; a waystone sets you on the road and ends the walk - on desktop and on
        a phone, with the sheets audited
        NOTE: nobody stands beside a cache - the hilltop wanderers first stood within three metres
        of two of them (people.test fails with the old placement).
  CHECK: npx playwright test e2e/explore.spec.ts
  EXPECT: 10 passed

- [x] G97: hunting by hand is the idle fight with your hands on it - every region's two grounds
  EVIDENCE: automatic-evidence=v1; definition-sha256=626d872081960db77aeb051bb836be0f308b8781cbdb8385690f162f9df61b8a; exit=0; EXPECT=matched; output-sha256=b6a6fb02dd7c4d736287c85de12d5c418aa55022ca9fbd76dcfaf8cce708d638; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        hold every monster it can be hunted for idle (the king in the far one); a strike is rolled by
        the idle formula at the share that makes it the same over a minute, a burst costs its qi and
        fails without it, and neither lands on anything that does not live where you stand or while
        you are on the road; a kill pays exactly what an idle kill pays; driven off, you stand on one
        point of health and whatever you were doing idle goes on; a king counts only when hunted by
        hand
        NOTE: the parity test fails with the strike's share taken out (each strike then hit as hard
        as a full idle strike, 0.6 s apart: several times the idle rate).
  CHECK: npx vitest run src/engine/hunt.test.ts
  EXPECT: 8 passed

- [x] G98: a herd behaves - full, seeded, roaming inside its ground; a hunter comes for you, winds
  EVIDENCE: automatic-evidence=v1; definition-sha256=ebb5578b149fc86559fe1a75ad305e2b3bc481cbb4c1a1d05635a8c2738e5378; exit=0; EXPECT=matched; output-sha256=e89f137e368652ead965adcfd2b464891bdf85812e7a0cbdd3aca8402860d694; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        up in reach and swings, and a swing that comes down after you step away misses (dodging);
        led too far it goes home and heals; a skittish creature runs until hit; the dead return,
        a king to its lair and later; nothing walks onto lava or through a wall
        NOTE: a lava ground was caught by its test (the Salamander Vents first had lava inside it;
        placement now samples three rings, not one). Nobody of the cast stands in a ground - that
        rule holds with or without its line for today's layout, so it is kept as a guard only.
  CHECK: npx vitest run src/world3d/herd.test.ts
  EXPECT: 11 passed

- [x] G99: the hunt works in the browser, on desktop and a phone - the grounds hold the region's
  EVIDENCE: automatic-evidence=v1; definition-sha256=3d85945d23f4728467ca53d01d4a392281804f02a66883b88467336af94af9d6; exit=0; EXPECT=matched; output-sha256=2ab334e18273d775b2332723e6699a56554d7b7b118a282c9cb54869f38da8ed; output-bytes=1558; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        own monsters and its king; what is in reach is named in a panel with its health, J strikes
        it down and the kill is announced with what it left; a click strikes and a drag only turns
        the camera; the map shows the grounds and what roams them; the scene passes its audit
  CHECK: npx playwright test e2e/hunt.spec.ts
  EXPECT: 8 passed

- [x] G100: the walk's light is the game clock's hour and its weather is the region's own - day from
  EVIDENCE: automatic-evidence=v1; definition-sha256=c07dd3cff2e6302c436936317a64c1e591f814f361a4fbead8f5501fccf9797c; exit=0; EXPECT=matched; output-sha256=931312e4495d20d31d740e112d98d2862ba118724892249f9d0276bf667414e3; output-bytes=201; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        six to six with a long twilight and gold either side, a moonlit night never too dark to walk
        by, everything distant turning blue at night and gold at dusk; mist, ash, snow, storms, rain,
        dust and the valley's rising motes as each region's data describes them, the same for the
        same day and hour; a player model's clips found by name whatever tool named them (a lone clip
        still walks), played by speed, and the model scaled to the figure's height
        NOTE: the first night was black under the jungle's canopy, and dusk fell in an instant; both
        seen in screenshots, both now measured (brightness never under 0.6, half light a quarter
        hour after sunset).
  CHECK: npx vitest run src/world3d/sky.test.ts src/world3d/playerModel.test.ts
  EXPECT: 12 passed

- [x] G101: the look draws in a real browser without a single WebGL or shader error, in four regions
  EVIDENCE: automatic-evidence=v1; definition-sha256=1fc11a461202864b0a391352f4a7f340972be811b94bd2b60ea0e5589ca7e406; exit=0; EXPECT=matched; output-sha256=5fd870741314e859481e531b5cd53b8912fa9b81ea2e0e4ff0acf102c1527e90; output-bytes=1993; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        (lava, storm, a fall that runs up, mist), on desktop and a phone, with the hour and weather
        said in words under the place's name
        NOTE: fails with one undeclared name put into the ink pass's shader.
        Since the redesign it also stands a jungle tree between the camera and the figure and
        watches it dissolve, then walks away and watches it come back (see G105).
  CHECK: npx playwright test e2e/look.spec.ts
  EXPECT: 10 passed

- [x] G102: a phone walks by thumb - the stick walks the way it is pushed (up is forward), runs only
  EVIDENCE: automatic-evidence=v1; definition-sha256=fcb75f0a4cfe947878f7f36f0291283964b6942cb9a903c1d98ad41968af7ec5; exit=0; EXPECT=matched; output-sha256=d4c5f154be65dd8d612f050486038d8964874abb44e4a06c914b1e26283dcc0e; output-bytes=1500; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        at its edge and never faster than the keys, does not creep under a resting thumb, and
        stops when let go; Jump and Strike work, Burst says its cost, the controls fold away and
        pass the audit; the drawing starts lighter on a phone (and not on a computer, which gets no
        stick) and the switch changes it; a pinch zooms a step at a time
        NOTE: fails with the stick's up and down swapped. The phone's header squeezed health and qi
        into an unreadable pill and dropped Leave to a line of its own; seen in screenshots, fixed.
  CHECK: npx vitest run src/world3d/touch.test.ts && npx playwright test e2e/phone.spec.ts
  EXPECT: 4 passed

- [x] G103: the redesign's faces are the game's own - Cinzel, Alegreya Sans and the brush face Ma Shan
  EVIDENCE: automatic-evidence=v1; definition-sha256=1e5ee85d8c1fbdd91f59a88df92c4ba3cfb93a6c0f9d958b101b0485576c5b3f; exit=0; EXPECT=matched; output-sha256=b83b3177a255ec568bd87e30c3623df1b44406747ef099d0650c92b082685493; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        Zheng served from its own origin (the security policy allows nothing else), the brush face
        cut to exactly the Chinese the source writes, and a seal added without re-cutting it fails
        NOTE: fails with a character added to src/ui/han.ts and `npm run fonts` not run.
  CHECK: npx vitest run scripts/build-fonts.test.ts
  EXPECT: 1 passed

- [x] G104: the redesign's small fixes - no right-click menu over the game (a text field keeps its
  EVIDENCE: automatic-evidence=v1; definition-sha256=b0c5b2638f4c89a4838b7d36098844a7e17f11f55c871b9433c19f05b1250d93; exit=0; EXPECT=matched; output-sha256=769cee55ad1cba248a83baeb053aa651d1ce41c83c4f0502376291041ca805fc; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        own), no blue selection or long-press menu (index.css), and walking is a setting that is on
        for a newcomer and for a settings file from before it, and stays off once turned off
  CHECK: npx vitest run src/ui/noContextMenu.test.ts src/platform/settings.test.ts
  EXPECT: 7 passed

- [x] G105: the camera sees past the trees - a tree between the camera and the figure, or round the
  EVIDENCE: automatic-evidence=v1; definition-sha256=62f28b408da5e65842cfcdc5d3d6343949984cc9771d8ab8d874ae96c4a19774; exit=0; EXPECT=matched; output-sha256=8cc1462de6ab35d0b988607375eadbae8a76578a391422898c75536ae165fcc0; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        camera, is in the way; one beside the figure, beyond it or off to the side is not, and a
        dead tree never is; in the browser it dissolves and comes back (G101)
        NOTE: the jungle's camera ended up inside crowns; the owner's report. The dissolve was first
        drawn on the whole forest, which slowed every walk test (a discarding shader loses early
        depth testing); it now runs only on the few trees fading, in a mesh of their own.
  CHECK: npx vitest run src/world3d/clearView.test.ts
  EXPECT: 7 passed


- [x] G106: Facing the Wall returns karma to nothing - a day for every five points either way, never
  EVIDENCE: automatic-evidence=v1; definition-sha256=8647f83230d0ff01342c46abda8ecc4e195bca0fbb891ab100173a2e182213d0; exit=0; EXPECT=matched; output-sha256=d413cce76fe749d89ab4ab5e6607a7ca50ed1c671ce7fa32ad0857c940e21f10; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        less than a day; refused with nothing to face or while sealed in; seals you in like any
        term; served in full it clears a demonic or a righteous ledger and reports it; turned from
        early it clears only the share served and costs Dao Heart; it never pushes karma past zero
        (docs/SPEC.md ("Many bodies, and Facing the Wall"))
  CHECK: npx vitest run src/engine/wall.test.ts
  EXPECT: 7 passed

- [x] G107: many forged bodies - a root knows the element body of every element it holds; Thunder,
  EVIDENCE: automatic-evidence=v1; definition-sha256=395e5c7d75ba9b2c6294c497cadec5cdf00fe2d8adbd21f4d5933f05a732e401; exit=0; EXPECT=matched; output-sha256=7062db6823b2f58bb8ae9b4dca9303fbeb75e5aec8528ebfef356b80fdd75ff5; output-bytes=190; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        Ice and Wind are full strength with their own root and 70% through their base element; the
        found methods are open to any root once found; slots grow one a major realm to five and the
        next is refused; every body past Unformed gives its bonus at once; tempering turns to the
        body named; no element body gives as much as the innate body of its element; an old save
        keeps its one body as the first and the one in focus
  CHECK: npx vitest run src/engine/bodies.test.ts
  EXPECT: 12 passed

- [x] G108: the account menu opens over the Chronicle, and every button in it can be pressed
  EVIDENCE: automatic-evidence=v1; definition-sha256=bbba0eff56fd751f48869346222d4f5f61e9562c25b89799abb152a3c2da7923; exit=0; EXPECT=matched; output-sha256=71974d088f0c37addfea846e7c679b18d2e65d37e33279aff0bc05c6f3eef6c3; output-bytes=734; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        NOTE: fails with the top bar as a bare isolated layer (the Sync button hidden under the
        Chronicle); the owner's report.
  CHECK: npx playwright test e2e/dialogs.spec.ts -g "account menu"
  EXPECT: 2 passed

- [x] G109: a cost in pills takes any grade alchemy made - tempering, recipes, opportunities, the
  EVIDENCE: automatic-evidence=v1; definition-sha256=9c6cafce5fb411bca3661942678aeffc3eeada0f981ff5f7c5c19706192e00cc; exit=0; EXPECT=matched; output-sha256=486f66cf0526a3b5e95d87be80d92aa8a5037bae3480e02b79dbec95fa33fc8e; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=21db29c369ee/48 entries
        cave abode, Gu, your own sect's halls and treasure refining count every grade of a pill and
        spend the lowest first; nothing is taken unless all of it can be paid; a cost that names a
        grade still asks for that grade; every recipe that takes a pill takes any grade of it
        NOTE: the owner's report: High-Grade pills from the furnace did not count toward tempering.
  CHECK: npx vitest run src/engine/pillCosts.test.ts
  EXPECT: 5 passed

- [x] G110: a prompt file lists only the art still to make - a piece whose file exists is left out, a
  EVIDENCE: automatic-evidence=v1; definition-sha256=c9fb193ccd757c296f56c842053a884de1d5cd6e54f25f862729d641a38ca2db; exit=0; EXPECT=matched; output-sha256=4e8747e5377d53e71e714e9ee435e18ef6dcb61d25665b250d21cdb63fbe65b8; output-bytes=199; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        part emptied by that goes with it, the style and instructions stay, and a file with nothing
        left is not written
  CHECK: npx vitest run scripts/prompt-files.test.ts
  EXPECT: 4 passed

- [x] G111: unique Daos - each is fused from two different Daos with no pair twice; it needs both at
  EVIDENCE: automatic-evidence=v1; definition-sha256=b44b5659c7619d7e162d5b68815a32a9d1540f95f53d97079ad4661100e8a5da; exit=0; EXPECT=matched; output-sha256=3a6b784270a460c8b5ef50d09da110053ca98f60f572e6769c223e1d8a1ac6ce; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        Unity with the Dao; one a life and no other after; insight a mastered Dao cannot hold flows
        into it; its levels open only at their realms and pay per level; comprehending it is an
        action that fills its bar; a new life chooses again
  CHECK: npx vitest run src/engine/uniqueDao.test.ts
  EXPECT: 7 passed

- [x] G112: fused bodies, graded bodies and profession titles - a forged body is graded 1 to 3; each
  EVIDENCE: automatic-evidence=v1; definition-sha256=70c7f1e1f9ed7a42472dddac6cd10349870824ac9d532f7ec31e44e87919532c; exit=0; EXPECT=matched; output-sha256=644bf5dc208a02f9fc5713703a9ddd76cd692d0af881319c0e9bb6bd2dd4d411; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        fused body joins two different element bodies with no pair twice; it needs both halves at
        Grade 3; the two become one, taking a single slot and giving its bonus; one a life; a
        profession has a title every ten levels and a last at 99
  CHECK: npx vitest run src/engine/fusedBodies.test.ts
  EXPECT: 6 passed

- [x] G113: the Martial Stage - the stele starts by strength and only duels move it; winning above
  EVIDENCE: automatic-evidence=v1; definition-sha256=e75ac9446dfec4c9a8e541baf6cb37dcd91f5ca0ff07c9dd33215c2e7a507d74; exit=0; EXPECT=matched; output-sha256=cafc43e36a12c52bee4fec7330b3396f2b10b03c037b209f6c8bdcd1e190598b; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        you takes their place; a rival cannot be challenged again for ten days; a stone wager comes
        from their purse; the broken fight nobody until they mend; the rivals duel each other;
        combat power is one number for you, rivals and monsters; a climb an earlier life made pays a
        quarter on rebirth
  CHECK: npx vitest run src/engine/martial.test.ts
  EXPECT: 8 passed

- [x] G114: no money for nothing - every market charges more than any route pays for the same item,
  EVIDENCE: automatic-evidence=v1; definition-sha256=f4669ea90abca69d5208ae4233fa05fe229ba13131c3277b313ad4f4d6e612ae; exit=0; EXPECT=matched; output-sha256=f4dc912dd4d619feaea42064fde03deb8a768f9a43ee5226a4e108eda9f659c2; output-bytes=200; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        no auction lot opens below what its goods fetch, and no opportunity sells goods for less
        NOTE: consignment paid 1.94x against a city's 1.9x: buy, consign, repeat.
  CHECK: npx vitest run src/engine/economy.test.ts
  EXPECT: 3 passed

- [x] G115: one root or many - a single root is the pace and each extra root adds half again; rivals
  EVIDENCE: automatic-evidence=v1; definition-sha256=0ebcd30c0ee74abd7bd99ed80174bb5ea1f94a1a5dd3f9d7b5d6013e2e9e986e; exit=0; EXPECT=matched; output-sha256=ac2751af65ee3530d598cf8f4e9e67bee502d18a2b7a92a6299d8ccc62edeccd; output-bytes=188; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=2889aa477424/46 entries
        obey the same rule; five roots have five gifts, each smaller than a single root's one; each
        extra root deepens the foundation and makes a breakthrough harder; mastery of a held element
        hits harder and hurts less, most for a single root; the sect war's disciples run on their
        own clock and pay for their own realm
  CHECK: npx vitest run src/engine/roots.test.ts
  EXPECT: 7 passed
