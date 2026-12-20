# CSS Floor

**[Open live app](https://xiaoyu7799.github.io/css-floor-genlayer/)** · GenLayer Studionet · Select **Public record** to read on-chain data without connecting a wallet.

**Projects · Developer Tools**

A release reviewer can check whether a fallback can be removed without relying on a developer's screenshot. GenLayer retrieves MDN support statements at review time and persists the matrix and exceptions for that signer and feature set.

![A completed browser review](preview.png)

## Review a change

Select gap in flex layout and enter Chrome 80, Firefox 90 and Safari 14. Run the audit, then change the floors to 110, 110 and 17 and submit again. The first review keeps fallbacks for Chrome and Safari. The second clears the floor and retains the previous exception set. **Public record** loads the second review for the default selection while disconnected.

## Contract

- Write `review("gap.flex_context", "[80,90,14]")`. The integers denote desktop major versions at minor zero, always in Chrome, Firefox, Safari order. Combine up to three distinct allowlisted keys separated by commas.
- Read `latest(owner, selection)`. Feature order is canonical. Revisions overwrite the latest report and retain one previous fallback map. A different selection starts a separate series.
- Validators retrieve one [MDN BCD](https://github.com/mdn/browser-compat-data/tree/main/css/properties) file per property and compare only normalized thresholds using strict equality. For gap the flex subfeature is essential. General grid support cannot clear this requirement.

The earliest exact unconditional version wins. Prefixed, removed, partial, flagged and alternative names are excluded. Unknowns retain the fallback. Safari 14.1 exceeds floor 14.0. This audit does not inspect your stylesheets, account for every MDN note or test rendering. The main branch can change between reviews. A network or schema failure aborts the review.

## Verify on Studionet

Chain 61999 · contract `0x417Da5944aF4C1628A063ef13502263bA5F9B102`

The [evidence file](evidence.json) contains 3 finalized transactions and the observed state. Its owner field is the example signer. It has no contract-wide authority. The read-only verifier checks finality, successful execution, sender, target, consensus mode and current state. A network reset or later state change can invalidate the snapshot.

Use Python 3.12 and Node 22 or newer from this directory.

```sh
python -B -m unittest -v
npm ci
node verify.mjs
npm run build
npm run dev
```

Offline tests replace the VM and web reads with fixtures. Live verification uses the public RPC without a signing key. To redeploy, open [GenLayer Studio](https://studio.genlayer.com/), paste contract.py unchanged, use an empty constructor and wait for finality. The bundled evidence refers to the original deployment.

For a new deployment set VITE_CONTRACT in .env.local and restart Vite. Open the local URL printed by Vite. Writes use MetaMask with GenLayer Snap. Review the network and fee prompt before signing. The app saves the pending transaction hash in browser storage. After a timeout or reload, resume the receipt before resubmitting.

Browser checks covered the public read, missing wallet and desktop/mobile layouts. Evidence writes used genlayer-js with an independent Studionet signer. The interactive MetaMask flow still needs an end-to-end check.
