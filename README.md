<img align="right" width="256px" height="256px" alt="Hop logo" src="https://user-images.githubusercontent.com/52104630/138492652-531cc551-f07c-4e63-9146-3c9352d34847.png" />

# Hop

[link-chrome]: https://chrome.google.com/webstore/detail/hop/djdlkcbfbdebfaoakhnoienanaakgccd "Version published on Chrome Web Store"
[link-firefox]: https://addons.mozilla.org/en-US/firefox/addon/hop/ "Version published on Mozilla Add-ons"

[<img src="https://raw.githubusercontent.com/alrra/browser-logos/90fdf03c/src/chrome/chrome.svg" width="48" alt="Chrome" valign="middle">][link-chrome] [<img valign="middle" src="https://img.shields.io/chrome-web-store/v/djdlkcbfbdebfaoakhnoienanaakgccd.svg?label=%20">][link-chrome]
[<img src="https://raw.githubusercontent.com/alrra/browser-logos/90fdf03c/src/firefox/firefox.svg" width="48" alt="Firefox" valign="middle">][link-firefox] [<img valign="middle" src="https://img.shields.io/amo/v/hop.svg?label=%20">][link-firefox]

Hop is a browser extension that stores links to your favorite sites in a more visually pleasing way than traditional bookmarks. Hop will try to find an icon for each link automatically, but you can use your own image if you prefer.

It's available for use on the [Chrome Web Store](https://chrome.google.com/webstore/detail/hop/djdlkcbfbdebfaoakhnoienanaakgccd) and as a [Firefox Add-on](https://addons.mozilla.org/en-US/firefox/addon/hop/).

## Opening Issues 🥕

[![Playwright Tests](https://github.com/masonmcelvain/hop/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/masonmcelvain/hop/actions/workflows/playwright.yml)
[![Type Check](https://github.com/masonmcelvain/hop/actions/workflows/tsc.yml/badge.svg)](https://github.com/masonmcelvain/hop/actions/workflows/tsc.yml)
[![Lint](https://github.com/masonmcelvain/hop/actions/workflows/lint.yml/badge.svg)](https://github.com/masonmcelvain/hop/actions/workflows/lint.yml)
[![Style](https://github.com/masonmcelvain/hop/actions/workflows/style.yml/badge.svg)](https://github.com/masonmcelvain/hop/actions/workflows/style.yml)

If you'd like to see a new feature or you've spotted a bug, please check to see if there are any [closed issues](https://github.com/masonmcelvain/hop/issues?q=is%3Aissue+is%3Aclosed) that might address your concern before opening a new issue on this repository.

## Contributing 🐰

If there's an issue you'd like to tackle, please fork this repository, make your changes in a series of well documented commits, and open a pull request. I appreciate your interest in contributing to this project.

### Installation

- Clone the repository and navigate to it's root directory with `git clone https://github.com/masonmcelvain/hop.git && cd hop`
- Install dependencies with `pnpm install`
   - You'll need [Node.js](https://nodejs.org/en/download/) installed and `pnpm` enabled, see `package.json` for the specific versions.
   - `nvm use` for [Node Version Manager](https://github.com/nvm-sh/nvm) is supported.

### Running a dev server

- Start a development server with `pnpm dev:chrome` or `pnpm dev:firefox`.
- Special Chrome instructions:
   - Navigate to `chrome://extensions` in your browser. You can also access this page by clicking on the Chrome menu on the top right side of the Omnibox, hovering over More Tools and selecting Extensions.
   - Check the box next to Developer Mode.
   - Click Load Unpacked Extension and select the `dist/chrome` directory in the top level directory of this repository.
- Special Firefox instructions:
   - You can preview the extension with `pnpm preview:firefox`.
   - To install the extension manually:
      - Visit `about:debugging#/runtime/this-firefox`.
      - Click "Load Temporary Add-on..."
      - Select the generated `firefox.zip` file. The extension should now be installed.
- Open the extension in your browser to see the app.
   - Note: When you make code changes, you most close the extension popup (i.e. click anything but the extension window) and re-open it to see those changes reflected.

### Environment Variables

- No environment variables are needed to develop or build the app.
- `pnpm preview:firefox` runs [web-ext](https://extensionworkshop.com/documentation/develop/web-ext-command-reference/), configured by the `webExt` key in `package.json`. It reads `WEB_EXT_*` variables, for example `WEB_EXT_FIREFOX=nightly pnpm preview:firefox`.

### Project structure

- The popup is built with [Preact](https://preactjs.com) and plain CSS, bundled by [esbuild](https://esbuild.github.io) from `build.mts`.
- `src/manifest.json` is shared by both browsers; `build.mts` adds the browser-specific keys and the version from `package.json`.
- All state is stored under one `HOP_STATE` key in `storage.local`. See `src/lib/storage.ts` for the format and the migration from the previous one.

### Running tests

- Run [Playwright tests](https://playwright.dev/docs/intro) with `pnpm test`.

### Building for production

- Run `pnpm build`, which will output minified projects in `dist/chrome`, `dist/firefox`, and zipped projects in `dist/chrome.zip` and `dist/firefox.zip`.
