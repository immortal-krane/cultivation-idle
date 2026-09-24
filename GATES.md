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
  EXPECT: 458 passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=79ed02d833b749f21b76f4c557a47e3dcb9349b1547b2d92be37f11e2031f37a; exit=0; EXPECT=matched; output-sha256=7b91997ccf061cea48962e48ebd0170ab10b44d45d4584a67c79bc8f4e382736; output-bytes=531; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G4: every colour pair meets WCAG AA
  CHECK: npm run contrast
  EXPECT: All pairs meet WCAG AA
  EVIDENCE: automatic-evidence=v1; definition-sha256=71f4aab23e5602dae81e39270c5f9bc3a90957d5fe7b90166f8ca43d187a5b23; exit=0; EXPECT=matched; output-sha256=63883e4aa8553eef46bfcd7e6936e9cc78a9e58f0908ad9ee3669cb8612b51a1; output-bytes=2033; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries

- [x] G5: every screen in the sidebar passes axe on desktop and on a phone
  EVIDENCE: automatic-evidence=v1; definition-sha256=2868d52d869490b71e0e2631eec2708096acf3925c67f15f2a94e046c5c8c246; exit=0; EXPECT=matched; output-sha256=697bbd23225693d6258ec762f8434368a1e854ec8f1776578788797a77c5fdef; output-bytes=20054; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        NOTE: this gate used to walk a hand-written list of eleven pages while calling itself
        "every main screen". Enumerating the sidebar instead took it to twenty-five and immediately
        found two real failures: acupoint cards dimmed with `opacity` (46 nodes below AA on a page
        nothing had ever audited) and the Demonic alignment red at 4.15:1.
  CHECK: npm run a11y
  EXPECT: 124 passed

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
  EVIDENCE: automatic-evidence=v1; definition-sha256=022adceed5238654f31bfee9e65b3124c6e6a4912010ec0dd6d7dbd2a979ab3a; exit=0; EXPECT=matched; output-sha256=54995e7b00b8991012240a1e0b47da66a541c811b3803be0dae319d379afdae7; output-bytes=2659; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        eight entries rather than thirty-one, the opening plays once and does not come back, each
        page says what it is the first time you stand on it and then never again, and an existing
        save keeps every page it earned and is told nothing at all
        NOTE: "there is too much information" was the first thing people said about this game. The
        risk running the other way is worse than the problem: get a condition wrong and a player is
        locked out of part of the game with nothing on screen to say why. So a reveal is permanent
        (`announced` is a record, not a derived value, and it survives rebirth), and a save that has
        already been played is reconciled silently on its first load.
  CHECK: npx playwright test e2e/progression.spec.ts
  EXPECT: 14 passed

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
  EVIDENCE: automatic-evidence=v1; definition-sha256=022adceed5238654f31bfee9e65b3124c6e6a4912010ec0dd6d7dbd2a979ab3a; exit=0; EXPECT=matched; output-sha256=aec9e84376726743d1efd8f8b3da4f197855e53cf1c6687322a5d9d97c52e020; output-bytes=2659; shell=C:\Windows\system32\cmd.exe; cwd=C:\Users\keife\Project\cultivation-idle; path=207c699cbdd8/70 entries
        first, the spotlight dims everything but one control, the control it highlights is still
        live and pressing it advances the walk, and the whole thing can be left at any point and
        does not come back
        NOTE: the highlight is one element with a 9999px spread shadow and pointer-events: none, so
        the hole in the dim is a real hole. A tour where you press a picture of a button and the
        real one does nothing teaches nothing. Both the question and the walk are audited by the
        a11y suite, on a phone as well as a desktop.
  CHECK: npx playwright test e2e/progression.spec.ts
  EXPECT: 14 passed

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
