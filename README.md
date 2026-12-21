# CSS Floor v2

**[Open the review desk](https://xiaoyu7799.github.io/css-floor-genlayer/) · Projects · Developer Tools**

A release reviewer needs to know if a CSS change leaves missing or doubled spacing on supported browsers. Version tables alone cannot tell whether a snippet applies two spacing strategies at once. CSS Floor combines two external support sources with consensus on the supplied code.

![Browser review](preview.png)

## Reproduce the review

Select **Public record** without a wallet. Enter a revision number to inspect an earlier result. Sign your own reviews with a wallet. Submit public snippets only.

| Revision | CSS and desktop floors in Chrome / Firefox / Safari order | Recorded decision |
|---|---|---|
| 1 | Default flex row, 80 / 90 / 14 | FALLBACK_REQUIRED for unsupported targets |
| 2 | Try doubled spacing, 110 / 110 / 17 | FALLBACK_REQUIRED because both gap and margin apply |
| 3 | Reset to native gap, 110 / 110 / 17 | APPROVED |

Revisions 2 and 3 use identical browser floors. Changing the code changes the result. The previous reviews return SUPERSEDED with their original decisions preserved. Each signer has a single revision stream. Only the latest APPROVED record for the exact submitted code and targets should pass an integration gate.

## How a decision is made

1. Validators read the flex-specific [MDN support record](https://github.com/mdn/browser-compat-data/blob/main/css/properties/gap.json) and [Can I Use](https://github.com/Fyrd/caniuse/blob/main/features-json/flexbox-gap.json). Floors are integer major versions at minor zero. Both 17 and 17.0 keys are recognized. Prefixed, flagged, removed and partial MDN implementations do not establish full support.
2. Validators independently classify the fragment as NATIVE_ONLY, SAFE, BROKEN or UNCLEAR. Rationales may differ. The normalized category must agree. A gap feature query alone cannot establish flex support when grid support came earlier.
3. Conflicting support yields DISPUTED. Missing support or unclear code yields INSUFFICIENT_EVIDENCE. Broken spacing or native-only spacing on unsupported floors requires a fallback. A sound fallback or fully supported native rule can pass.

Without distributed interpretation, a reviewer would have to trust another party's code analysis and support snapshot. The contract stores both source projections and the semantic category. A failed fetch or unresolved validator disagreement can abort the transaction. That differs from a recorded conflict between the two data sources.

## Interface and scope

Write `review(css, "[80,90,14]")` and read `latest(owner, "")` or `latest(owner, "1")`. Results are JSON strings. Each snippet must be 10–1500 characters. This version deliberately specializes in one horizontal, nonwrapping, left-to-right flex row. V1's broader property lookup is retired. The model assumes matching markup and cannot inspect the surrounding cascade, run a browser matrix or exclude prompt manipulation. Use a rendering test before release.

## Deployment and verification

- Studionet 61999 · `0xe96Bb5124Dfbab1A92CadA537EC486fdA4629c84`
- Example signer · `0xBa0C2b6A8c54B16B8fCe5c893B7C8CBb155fdb04`
- [Transaction hashes, inputs and state snapshots](evidence.json) · [Contract](contract.py) · [Offline tests](test_contract.py)

Run in this directory with Python 3.12 and Node 22 or newer.

```sh
python -B -m unittest -v
npm ci
node verify.mjs
npm run build
npm run dev
```

Tests emulate storage and two independent executions with fixtures. The read-only verifier checks chain ID, finality, execution, signer, destination, multi-validator mode and current state against the saved example. Later writes or a Studionet reset can change snapshots. Inspect hashes separately if a snapshot has changed.

To deploy a fresh instance, paste contract.py into [GenLayer Studio](https://studio.genlayer.com/) and deploy without constructor arguments. V2 starts with empty state. The prior version remains available in Git history.

The default frontend uses the address above. To target a fresh deployment, set VITE_CONTRACT in .env.local and rebuild. The public example belongs to the original deployment. Use MetaMask with GenLayer Snap for writes. Review permissions, network and estimated deposit. The app records the hash locally so a pending receipt can be resumed. An execution failure is distinct from a negative application verdict. No private key is needed for public reads.
