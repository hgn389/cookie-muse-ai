# Privacy Policy — M.AI.S Cookie Exporter

Effective date: December 23, 2026
Applies to M.AI.S Cookie Exporter for Microsoft Edge, version 1.0.2.

## Purpose and developer

M.AI.S Cookie Exporter is maintained by hgn389 as part of Multi AI Studio. It exports your own signed-in Muse (muse.ai) session as JSON for manual import into the Multi AI Studio desktop application. This policy covers the extension, not the separate practices of Muse, Microsoft Edge, GitHub, or the desktop application.

## Information accessed

Only after you click the button to read cookies, the extension requests cookies associated with muse.ai from the current browser cookie store. It filters them locally and exports only four supported session cookies with the root path for muse.ai or .muse.ai:

- hatch_gw
- hatch_native_auth_device
- hatch_sess
- hatch_vml

The JSON contains cookie names, values, domains, paths, security attributes, SameSite settings, and expiration information. Cookie values are authentication information and may grant access to your Muse session. The extension does not ask for or read your Muse password.

The extension uses the active tab identifier, window, available URL, and cookie-store information to identify the browser context and preserve it when opening its expanded view or the Muse login page. It does not collect browsing history or monitor browsing activity. An optional account label is used locally to generate the export filename and is not included in the cookie JSON.

## How information is used

Processing occurs locally to validate cookies, display results, and let you review the JSON. Only when you click the corresponding button does the extension copy the JSON to the clipboard or ask Microsoft Edge to save a local JSON file. Local diagnostics contain cookie counts and recognized cookie names, without cookie values.

## Transmission and sharing

The extension does not send cookie data, account labels, or diagnostics to the developer or any remote server. It contains no advertising or analytics services. It does not sell or rent your information or use it for advertising, creditworthiness, or lending decisions. You decide whether to manually import the export into Multi AI Studio or share it elsewhere. Opening the Muse login page is an ordinary website visit governed by Muse's policies.

## Storage and retention

The export is held in memory while the popup or expanded page is open. The extension does not save cookies or labels in extension storage. Clear removes the displayed export, and closing the popup or page ends that in-memory session. These actions do not delete browser cookies, saved files, or clipboard contents.

Saved JSON files remain where you choose until you delete them. Clipboard contents are subject to your operating system, clipboard history, synchronization settings, and other applications. Labels in saved filenames remain until you rename or delete the file. The developer has no server-side copy to retrieve or delete.

## Permissions

- cookies: Read Muse cookies after your explicit action for session export. The extension does not modify or delete browser cookies.
- Host access to https://muse.ai/*: Access Muse cookies required for the export feature.
- downloads: Save locally generated JSON only when you click Save JSON and choose a destination.
- clipboardWrite: Copy the export only when you click Copy JSON. The extension does not read your clipboard.

All executable extension code is packaged with the extension. It does not load or execute remote code.

## Your choices and security

You can choose not to read cookies, clear the displayed export, delete saved files, clear or overwrite your clipboard and clipboard history, manage Muse cookies through Microsoft Edge settings, or disable or uninstall the extension. Uninstalling does not remove exported files or clear your clipboard.

Use the extension only for accounts you own or are authorized to manage. Treat exported JSON as a sensitive sign-in credential. Exports are plain JSON and are not encrypted by the extension. Do not post cookie values, exported JSON, or screenshots containing credentials in public issues. If an export is exposed, use Muse's available session-management and account-security controls to end affected sessions.

## Policy changes

This policy will be updated when the extension's data practices change. The effective date above identifies this version.

## Contact

For privacy questions, contact the maintainer through [the project's GitHub Issues page](https://github.com/hgn389/cookie-muse-ai/issues). Issues are public. Never include cookie values, exported files, passwords, or private account details.
