# Contributing to GATE Helper

Read [README.md](README.md) for current features and routes and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community expectations. The rights holder still needs to select the project licence. Review [third-party notices](THIRD_PARTY_NOTICES.md) before preparing a public release.

## Run locally

Use Node.js 24 with npm. Open a terminal in the extracted project folder containing package.json. No npm installation step is needed.

```sh
npm start
```

Open [Coding Studio](http://127.0.0.1:8080/#studio). Stop the server with Ctrl+C. For a different port run `npm start -- 8181`. Browser storage is origin-specific, so changing the host or port opens a separate set of drafts and progress. Python users can also follow the local server instructions in the README. Opening index.html directly prevents normal worker operation.

## Check a change

1. Reproduce the issue first. For an unverified report, describe the verification steps before editing and record whether they reproduced it.
2. Keep each patch focused. Use static files and relative asset paths so subdirectory deployments work. Leave vendor code intact unless deliberately upgrading a dependency. Include new offline assets in the service worker and update the cache version for changed releases.
3. Add a regression check. Use Node 24 and Python 3.10+ on PATH for the core suites. If your interpreter is named python3, set the environment variable PYTHON to python3.
4. Run the following from the project root.

```sh
npm test
```

This runs integration, runtime, lessons, simulated offline, study and question checks. Check browser behavior separately. Use an isolated browser profile for backup and restore tests. Keep personal notes and backups out of screenshots.

5. Verify the affected route at desktop and 390 px widths. Try keyboard navigation, refresh, and offline reload where relevant. For a coding change test both languages and check Stop with a long-running program.
6. Open a pull request with the GD issue, root cause, test evidence, limitations and cache or storage impact. Include sources and an independent solution for question corrections. Never identify a reviewer without their actual review.

## Publish the static site on GitHub Pages

Deployment is a separate manual action. Nothing is published by npm start, npm test or a push alone.

1. Before publication, complete the release review in THIRD_PARTY_NOTICES.md. Add the owner's approved root LICENSE, update package.json licence metadata, and make the matching third-party source available as determined in review. The workflow copies the notices and any root LICENSE into the deployed site. It does not validate the licence or grant permission to publish.
2. Merge reviewed changes to the default branch and confirm tests pass. In the repository settings select **Pages** and choose **GitHub Actions** as the source. Confirm environment protection rules and remove anything private from dist.
3. Under **Actions**, open **Publish static site**, select the default branch and choose **Run workflow**. The workflow uploads the contents of dist directly. No compilation or dependency installation is involved.
4. Open the resulting Pages URL and append `#studio`. Verify that the C lesson runs, the worker files load, and the notices and licence are accessible. Check that the service worker is scoped to this project. Repeat the manual run after each approved release.

See GitHub’s [Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). The workflow has not been run against a live GitHub repository.
