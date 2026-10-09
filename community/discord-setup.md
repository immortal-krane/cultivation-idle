# Setting up the Ascendant Dao Discord

About 20 minutes. Everything below can be copied straight in.

## 1. Make the server

1. In Discord, press **+** (Add a Server) → **Create My Own** → **For a club or community**.
2. Name: **Ascendant Dao**. Icon: `public/pwa-512x512.png` from the game.
3. **Server Settings → Enable Community.** Choose **Medium** verification (members need a verified email). Use `#welcome-and-rules` as the rules channel and `#announcements` for community updates. This unlocks announcement channels, forum channels and the welcome screen.
4. **Server Settings → Safety Setup → AutoMod:** turn on *Block spam*, *Block mention spam* and *Block commonly flagged words*.

## 2. Channels

Delete the default channels, then make these. The 📌 ones are **read-only for everyone except you**: in the channel's settings, under Permissions, untick *Send Messages* for @everyone.

**INFORMATION**
- 📌 `#welcome-and-rules`: text channel. Post the welcome message and rules below.
- 📌 `#announcements`: announcement channel (choose *Announcement* when creating it). Updates and releases.
- 📌 `#dev-log`: text channel. Paste each dev log here when it goes up on itch.
- 📌 `#roadmap`: text channel. Pin the roadmap.

**THE SECT HALL**
- `#general`: general chat.
- `#show-your-cultivator`: screenshots, breakthroughs, lucky drops.
- `#cultivation-help`: questions and tips.
- `#off-topic`

**FEEDBACK** (make these **Forum** channels, so each report is its own thread)
- `#bug-reports`: tags `Website`, `itch`, `Phone`, `Saves`, `3D walk`, `Fixed`.
- `#suggestions`: tags `Combat`, `Cultivation`, `Sects`, `3D world`, `Story`, `Planned`, `Done`.

**VOICE**
- `🔊 Teahouse`

## 3. Roles

Server Settings → Roles. Top to bottom:

| Role | Colour | Who |
|---|---|---|
| **Sect Master** | gold | you |
| **Elder** | jade green | moderators you trust, later |
| **Tester** | violet | players who want to try things early (self-pick, below) |
| **Update Pings** | none | players who want a ping for every update (self-pick, below) |
| **Disciple** | none | everyone (give it automatically in Onboarding, below) |

In `#announcements`, ping `@Update Pings` rather than `@everyone`, so only the players who asked get a ping.

## 4. Onboarding

Server Settings → **Onboarding**. Default channels: `#welcome-and-rules`, `#announcements`, `#general`, `#show-your-cultivator`, `#bug-reports`, `#suggestions`. Then add two questions:

- **Where do you play?** Answers: *The website (ascendantdao.com)*, *itch.io*, *On my phone*. No role needed; it just helps you see who plays where.
- **What would you like?** (multiple answers allowed) Answers: *Ping me for every update* → gives `Update Pings`. *Let me test things early* → gives `Tester`.

Under *Default roles*, give everyone `Disciple`.

## 5. The invite link (send this to Claude)

Server Settings → **Invites** → Create invite → **Expire After: Never**, **Max Number of Uses: No limit** → copy the link (`https://discord.gg/…`). Send it to Claude: it goes into the game's buttons and the `ascendantdao.com/discord` short link.

## 6. Paste these in

### `#welcome-and-rules`

> **Welcome to the Ascendant Dao community, cultivator.**
>
> Ascendant Dao is a xianxia cultivation idle game: climb from Body Tempering to Dao Ancestor, walk the world in 3D, hunt its beasts, take disciples and found your own sect.
>
> 🎮 Play: https://ascendantdao.com (also on itch: https://kranerr.itch.io/ascendant-dao)
> 🗺️ Roadmap: see #roadmap
> 🐛 Found a bug? Post it in #bug-reports, one thread per bug.
> 💡 An idea? #suggestions. Many of the game's features started as a player's suggestion.
>
> **The rules of the sect**
> 1. Be kind. Disagree with ideas, never with people.
> 2. No spam, no advertising, no begging for roles.
> 3. Keep it safe for work.
> 4. Spoilers for the story go inside spoiler tags (`||like this||`).
> 5. Bug reports: say where you play (website, itch or phone) and what happened, and a screenshot helps.
> 6. The Sect Master's word is final. Elders keep the peace.

### First post in `#announcements`

> **The sect gates are open.** 🏯
>
> This is the home of Ascendant Dao: updates, dev logs, the roadmap, and the place to tell me what you think. Grab the **Update Pings** role in Channels & Roles if you'd like a ping when something new arrives.
>
> The latest update put every beast in the hunt in 3D, let your disciples grow close and fight beside you, added teleportation arrays, and made the world bigger. The full dev log is in #dev-log.
>
> Welcome, cultivators.

### Pinned post template for `#bug-reports`

> **How to report a bug**
> - **Where:** website / itch / phone (and which browser)
> - **What happened:**
> - **What you expected:**
> - **Your realm and page:** e.g. *Nascent Soul, Combat page*
> - A screenshot if you can. If your save is stuck, Settings → Export save and attach the text file.

## 7. On itch

1. **Edit game → Community:** set it to *Disabled* only if you'd rather all talk happens on Discord; otherwise leave comments on.
2. **Edit game → Description:** add the block from `community/itch-description.md`.
3. Optional: **Edit game → Links** (if your page theme shows it), add *Discord* with the short link `https://ascendantdao.com/discord`.
