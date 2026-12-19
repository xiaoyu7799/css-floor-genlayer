import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
const proof = JSON.parse(
  readFileSync(new URL("./evidence.json", import.meta.url)),
);
const rpc = createClient({ chain: studionet });
assert.equal(await rpc.getChainId(), proof.chainId);
for (const tx of proof.transactions) {
  const r = await rpc.waitForTransactionReceipt({
    hash: tx.hash,
    waitUntil: "finalized",
    retries: 10,
  });
  assert.equal(r.status_name, "FINALIZED");
  assert.equal(r.txExecutionResultName, "FINISHED_WITH_RETURN");
  assert.equal(r.from_address.toLowerCase(), proof.owner.toLowerCase());
  assert.equal(r.to_address.toLowerCase(), proof.address.toLowerCase());
  assert.equal(r.leader_only, false);
  console.log(tx.hash, r.status_name);
}
for (const { functionName, args, result } of proof.reads) {
  const current = await rpc.readContract({
    address: proof.address,
    functionName,
    args,
  });
  assert.deepEqual(JSON.parse(current), result);
  console.log(functionName, "snapshot matches");
}
