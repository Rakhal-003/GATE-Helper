# GATE Helper third-party notices

**Release review pending.** This inventory identifies the direct components in the supplied app and its browser test suite. It does not certify distribution rights or cover every embedded component. The app owner has not yet supplied a licence for the original project. The private npm package marker grants no rights to third-party code.

## Runtime components

| Component | Version | Licence and evidence | Source and delivery |
| --- | --- | --- | --- |
| tinyc-web | 0.5.25 | LGPL-2.1-or-later in [bundled metadata](dist/tcc/package.json). The [bundled licence](dist/tcc/LICENSE) contains LGPL 2.1. | [Upstream repository](https://github.com/xnetsc/tinyc-in-one), packages/browser. JavaScript and a wasm32-wasi compiler asset ship in dist/tcc. |
| Pyodide | 0.27.7 | MPL-2.0 for the [Pyodide project](https://github.com/pyodide/pyodide/blob/main/LICENSE). [MPL text](https://www.mozilla.org/en-US/MPL/2.0/). Verify the licence files in the exact release before redistribution. | [Release source](https://github.com/pyodide/pyodide/tree/0.27.7) and [versioned deployment guide](https://pyodide.org/en/0.27.7/usage/downloading-and-deploying.html). The Python worker requests [jsDelivr files](https://cdn.jsdelivr.net/pyodide/v0.27.7/full/) and the service worker may cache responses in the browser. |

The versioned links in the table identify upstream projects. The precise source used to build the bundled TinyC asset has not been independently matched to a commit. The Pyodide project licence does not determine the licences of CPython or all packages in its distribution.

### Replacing the C compiler in a local copy

The C worker imports dist/tcc/index.mjs. Keep the current directory as a backup. Replace the directory with a compatible tinyc-web browser package that provides the loader, the target asset and the supporting files under the same paths. Update the precache list if files have changed, bump the app cache version, run the runtime and lesson suites, then test a C lesson after activating the new service worker. Retain upstream notices. This explains how the files are arranged and is not a finding that any particular LGPL distribution option has been met.

The supplied dist/tcc/tcc-wasm32-wasi.tinyc.js has SHA-256 `326a3d2f5bd04e5372396a267d83b6357828217a290781125a9f35774d4953cf`. Use this identifier when matching the compiled file to the producer's build records.

## Test tooling

These tools are for browser checks and are excluded from the static application.

| Tool | Version | Upstream licence | Source |
| --- | --- | --- | --- |
| Playwright for Python | 1.56.0 | Apache-2.0 | [Microsoft](https://github.com/microsoft/playwright-python/tree/v1.56.0) |
| axe-core | 4.10.3 | MPL-2.0 | [Deque Systems](https://github.com/dequelabs/axe-core/tree/v4.10.3) |

## External resources

The resource directory includes links to the [official GATE archive](https://gate2027.iitm.ac.in/download) and other learning sites. A link gives no permission to copy papers, solutions, branding or videos. Keep attribution and verify permissions before including any third-party material in the distribution.

## Checks before first public release

- [ ] Obtain the exact TinyC source, local patches, build scripts and embedded dependency notices for the compiled asset. Compare them to the supplied package. Review LGPL 2.1 sections 1–2, 4 and 6 for the intended distribution, including source access and any applicable modification or relinking conditions. A generic repository URL alone does not establish matching source.
- [ ] Check the pinned Pyodide release, CPython and accompanying packages. Review MPL 2.0 sections 3.1–3.4 for any covered files distributed by the release. Confirm how recipients will obtain matching sources and notices. Repeat if hosting files locally.
- [ ] Confirm the selected project licence with the rights holder and check it against the actual component boundaries, deployment method and content permissions. Preserve each third-party licence.
- [ ] Check both the downloadable archive and the hosted site for working source and licence links. In the hosted artifact, bundled TinyC files are under tcc/ relative to the site root.
- [ ] Record the reviewer, date, release identifier, evidence links and any remaining exceptions before publication.
