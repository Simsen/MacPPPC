# MacPPPC

**Build. Preview. Deploy.**

**MacPPPC** is a free, open-source browser app that builds macOS **Privacy Preferences Policy Control (PPPC)** profiles, and on macOS 27 the declarative **App Privacy** and **Safari Privacy** settings that replace part of PPPC, and deploys them straight to **Microsoft Intune**.

**No Jamf. No hand-written XML. No backend.** Pick your apps, toggle the permissions, sign in and deploy, or just download the profile.

### [🚀 Launch MacPPPC](https://macpppc.com/) · [📖 Read the write-up](https://rksolutions.nl/posts/macpppc-deploy-macos-pppc-profiles-to-intune/) · [🐛 Report an issue](https://github.com/Simsen/MacPPPC/issues)

> [!NOTE]
> **MacPPPC 3 is largely the work of [Roy Klooster](https://linktr.ee/royklo).** Roy rebuilt the original tool as a React app with direct Intune deployment, and added all 24 PPPC services, the Settings Catalog format, the known-apps library and macOS 27 support for App Privacy and Safari Privacy. Read his [write-up on rksolutions.nl](https://rksolutions.nl/posts/macpppc-deploy-macos-pppc-profiles-to-intune/).

> [!IMPORTANT]
> **Test in a pilot group first.** PPPC and privacy profiles change what apps may do on your Macs. Deploy to a small test group, check the result on a real Mac, then widen the assignment.

## How it works

**Pick target → Add apps → Set permissions → Preview → Deploy or download**

1. **Pick the target**: *macOS 26 and earlier* (PPPC only) or *macOS 27* (PPPC plus DDM App Privacy and Safari Privacy).
2. **Add apps** from the built-in list of known apps, or drop in an `Info.plist` or a zipped `.app` bundle.
3. **Set permissions** for each app. The dropdown only offers what Apple allows for that service.
4. **Choose the output**: one bundle or a profile per app, as *Templates › Custom* or *Settings Catalog*.
5. **Check the live preview** (XML or JSON) in the right-hand panel.
6. **Sign in and deploy**: name each policy, pick device or user channel, scope tags and assignments, and click **Deploy**. Or click **Download** and upload it to Intune yourself, with no sign-in at all.

## Why MacPPPC?

| Feature | What it means |
| --- | --- |
| **All 24 PPPC services** | Accessibility, Full Disk Access (and its folder variants), Camera, Microphone, Screen Recording, Input Monitoring, Apple Events with receiver-app pairing, and every other [service Apple exposes to MDM](https://developer.apple.com/documentation/devicemanagement/privacypreferencespolicycontrol/services-data.dictionary). |
| **Code requirements filled in** | A curated list of known apps comes with designated code requirements. For anything else, drop in an `Info.plist` or a zipped `.app`. |
| **Apple's rules built in** | Camera and Microphone only allow *Deny*. Screen Recording and Input Monitoring only allow *Deny* or *Allow standard user to enable*. MacPPPC won't let you build a profile macOS will ignore. |
| **macOS 27 ready** | Builds DDM App Privacy and Safari website privacy, and converts existing permissions when you switch target. |
| **Deploys to Intune** | Creates and assigns the policies via Microsoft Graph, with scope tags, groups, filters and deep links to the result. |
| **No backend** | Profiles are generated in your browser, and Graph calls go straight from your browser to Microsoft. Only anonymous page visits are counted. |

## Deployment options

### Two formats

| Format | Intune surface | Why pick it |
| --- | --- | --- |
| **Templates › Custom** | `macOSCustomConfiguration`, a raw `.mobileconfig` | The classic format. Works everywhere. Editing means uploading the file again. |
| **Settings Catalog** | `configurationPolicies`, Microsoft's JSON format | Edit each setting in the Intune portal after deployment. Can be imported again with Intune's *Import policy*. |

Both produce **identical behaviour on the Mac**. The choice only affects how the policy looks and edits in Intune.

### One bundle or separate profiles

- **Single bundle**: every app in one policy. Easy to deploy and scope.
- **Separate profiles**: one policy per app, for per-app assignments. Downloads as a ZIP, or deploys as one Intune policy per app. Bulk-rename with `{appName}` and `{bundleId}`.

## macOS 27: PPPC + DDM

Pick **macOS 27** in the *Target macOS* switch.

- **App Privacy** (`com.apple.configuration.app.settings` → `Privacy.PermissionDefaults`) replaces the PPPC services Apple deprecated in macOS 27: Accessibility, Camera, Microphone, Speech Recognition (now *Dictation*) and Bluetooth. It also adds **Local Network** and **Location**. Each app gets an organization justification shown in the consent prompt.
- **Safari website privacy** (`com.apple.configuration.safari.settings`) suggests camera and microphone access per website. `example.com` matches that site only; `*example.com` also matches its subdomains.
- Services that are still PPPC-only (Full Disk Access, Screen Recording, Input Monitoring…) stay in the PPPC profile, so one app can use both.
- **Switching target converts** existing permissions and tells you what moved and what was dropped (DDM has no *Deny*; PPPC can't *Allow* Camera or Microphone). *Undo* restores the previous state.

> [!NOTE]
> DDM privacy defaults are **suggestions**: the user sees one consent prompt on first launch and can choose *Not Now*. They always deploy as Settings Catalog policies; there is no `.mobileconfig` form.

## Requirements

- A Microsoft Intune tenant with **macOS devices enrolled**.
- An admin account with an Intune role that can create device configuration profiles.
- Consent for the delegated Microsoft Graph permissions below. Not needed if you only download.
- For macOS 27 App Privacy and Safari Privacy: **supervised** Macs (Automated Device Enrollment), enrolled with user affinity.

## Permissions and privacy

MacPPPC requests these **delegated Microsoft Graph permissions** at sign-in:

| Permission | Why it is needed |
| --- | --- |
| `DeviceManagementConfiguration.ReadWrite.All` | Create device configuration profiles and assign them. |
| `DeviceManagementRBAC.Read.All` | Read the list of scope tags. |
| `Group.Read.All` | Search groups for assignments. |
| `User.Read` | Show your name in the top bar. |

All four need admin consent the first time in a tenant.

- **No client secret.** Sign-in uses MSAL.js with authorization code + PKCE.
- **Tokens** are kept in the browser tab's `sessionStorage`: they survive the Microsoft redirect, but are gone when you close the tab or sign out. They are only ever sent to Microsoft.
- **Nothing passes through a server we run**, because there isn't one.
- **Page visits** on macpppc.com are counted with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/): no cookies, no stored IP addresses, and nothing about your apps, profiles or tenant. The snippet is only added when GitHub Actions builds `Simsen/MacPPPC`, so forks and local builds don't report to it.

> [!NOTE]
> Delegated consent doesn't replace Intune RBAC. Every action runs as the signed-in admin and is limited by their Intune role and scope tags.

## Caveats

- **macOS 27 DDM privacy** applies in **user scope** only, so it reaches Macs enrolled with user affinity: prefer user groups when assigning. App Privacy only works for AppKit apps, and the consent prompt only lists permissions the user hasn't seen before.
- **Some permissions can't be force-granted** by MDM. This is an Apple limitation: Camera and Microphone honour only *Deny*; Screen Recording and Input Monitoring honour *Deny* or *Allow standard user to enable*.
- **Profiles are unsigned.** Intune doesn't require signing for custom configuration profiles.
- **Intune deep links** sometimes don't show assignment filters on first load. Refresh once and they appear.

## Self-hosting

You can run MacPPPC with your **own Entra app registration**.

1. **Microsoft Entra admin center → App registrations → New registration.** A public copy must be **multi-tenant**.
2. Add the platform **Single-page application** with your exact URL as redirect URI, including the trailing slash, plus `http://localhost:5173/` for development.
3. Add the four delegated permissions above and grant admin consent.
4. Set `VITE_AZURE_CLIENT_ID` (and optionally `VITE_AZURE_TENANT_ID`) when building.

### Run locally

```bash
git clone https://github.com/Simsen/MacPPPC.git
cd MacPPPC
npm install
VITE_AZURE_CLIENT_ID=<your-client-id> npx vite   # http://localhost:5173
npm run build                                    # output in dist/
```

### GitHub Pages

1. In your fork: **Settings → Pages → Source: GitHub Actions**.
2. Add the repository **secrets** `AZURE_CLIENT_ID` (and optionally `AZURE_TENANT_ID`). For a custom domain, set the **variable** `BASE_PATH` to `/` and put your domain in `public/CNAME`.
3. Every push to `main` deploys.

### Updating the known-apps list

`scripts/harvest-known-apps.sh` reads designated code requirements from the apps installed on your Mac and prints entries for `public/library/known-apps.json`. The script header shows how to diff them against the current list.

## Contributing and feedback

MacPPPC is a community project. Reports from real Macs are the most useful: which profile you deployed, what you expected, and what macOS did.

- [Report a bug or request an improvement](https://github.com/Simsen/MacPPPC/issues)
- Missing an app in the known-apps list? Open an issue with its bundle ID, or a pull request with the entry.

When reporting a problem, include the macOS version, the deployment format and a sanitized error. **Never include tenant IDs, tokens or customer names.**

## Credits

MacPPPC is owned and maintained by [Roy Klooster](https://linktr.ee/royklo) and [Simon Eriksen](https://www.linkedin.com/in/simoneriksendk/).

Simon started the original PPPC builder. **Roy built most of what MacPPPC is today:**

- the rewrite to React + Vite with sign-in and direct deployment to Intune;
- support for all 24 PPPC services, including Apple Events receiver pairing;
- the Settings Catalog output format;
- the known-apps library (87 apps with code requirements) and the harvest script;
- macOS 27 support with DDM App Privacy and Safari Privacy;
- the current design.

Thanks also to everyone else who has contributed.

## Disclaimer

Provided as-is. Test in a pilot group before broad deployment.

MacPPPC is an **independent community project**, not an official Microsoft or Apple product, and not affiliated with, endorsed by or supported by Microsoft or Apple. Microsoft, Intune and Entra are trademarks of the Microsoft group of companies. Apple, macOS and Safari are trademarks of Apple Inc.
