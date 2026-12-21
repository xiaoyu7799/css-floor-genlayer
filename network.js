import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { ExecutionResult } from "genlayer-js/types";
const rpc = createClient({ chain: studionet });
export const $ = (id) => document.getElementById(id);
const address =
  import.meta.env.VITE_CONTRACT || "0xe96Bb5124Dfbab1A92CadA537EC486fdA4629c84";
const namespace = document.title + address;
let user = "",
  busy = false;
function note(text) {
  $("status").textContent = text;
}
function pending() {
  return JSON.parse(localStorage.getItem(namespace) || "null");
}
function display() {
  const p = pending();
  $("resume").hidden = !p;
  $("hash").textContent = p?.hash || "";
  $("send").disabled = busy || !!p;
  $("connect").disabled = $("resume").disabled = $("read").disabled = busy;
}
async function task(fn) {
  if (busy) return;
  busy = true;
  display();
  try {
    await fn();
  } catch (e) {
    note(
      (e.code === 4001 ? "Signature declined. " : "") +
        (e.shortMessage || e.message || String(e)).slice(0, 350),
    );
  } finally {
    busy = false;
    display();
  }
}
function configured() {
  if (!/^0x[0-9a-f]{40}$/i.test(address) || /^0x0+$/i.test(address))
    throw Error(
      "Set VITE_CONTRACT to a deployed Studionet address and restart.",
    );
}
async function connect() {
  if (!window.ethereum)
    throw Error("Open in a MetaMask wallet browser with Snaps support.");
  const [account] = await ethereum.request({ method: "eth_requestAccounts" });
  if (!account) throw Error("No account selected");
  user = account;
  $("read").textContent = "Load my record";
  $("connect").textContent = account.slice(0, 6) + "…" + account.slice(-4);
  note("Writes require MetaMask + GenLayer Snap · " + account);
}
export function wire(method, inputs, view, query, render, preflight = null) {
  async function read(args) {
    configured();
    const data = JSON.parse(
      await rpc.readContract({ address, functionName: view, args }),
    );
    render(data, args[0].toLowerCase() === user.toLowerCase());
    return data;
  }
  async function settle() {
    const p = pending();
    note("Awaiting finality · safe to return later");
    const receipt = await rpc.waitForTransactionReceipt({
      hash: p.hash,
      waitUntil: "finalized",
      interval: 3000,
      retries: 100,
    });
    if (
      receipt.txExecutionResultName !== ExecutionResult.FINISHED_WITH_RETURN
    ) {
      if (receipt.txExecutionResultName) localStorage.removeItem(namespace);
      throw Error(
        "Execution: " +
          (receipt.txExecutionResultName || "unknown") +
          " · " +
          p.hash,
      );
    }
    localStorage.removeItem(namespace);
    note("Finalized · " + p.hash);
    try {
      await read(p.query);
    } catch (e) {
      note("Finalized · " + p.hash + " · refresh failed: " + e.message);
    }
  }
  $("connect").onclick = () =>
    task(async () => {
      await connect();
      if (preflight) await read(query(user));
    });
  $("read").onclick = () =>
    task(async () => {
      configured();
      const owner = user || "0xBa0C2b6A8c54B16B8fCe5c893B7C8CBb155fdb04";
      await read(query(owner));
      note("Record for " + owner);
    });
  $("resume").onclick = () => task(settle);
  $("send").onclick = () =>
    task(async () => {
      configured();
      const args = inputs();
      if (!user) await connect();
      const account = user,
        lookup = query(account, true);
      if (preflight) {
        const latest = JSON.parse(
          await rpc.readContract({ address, functionName: view, args: lookup }),
        );
        preflight(latest);
      }
      const signer = createClient({
        chain: studionet,
        account,
        provider: window.ethereum,
      });
      await signer.connect("studionet");
      note("Estimating consensus fees…");
      const { distribution, feeValue } = await rpc.estimateTransactionFees({
        leaderTimeunitsAllocation: 240n,
        validatorTimeunitsAllocation: 240n,
      });
      if (user !== account) throw Error("Reconnect after wallet change");
      note("Review signature · deposit " + feeValue + " base units");
      const hash = await signer.writeContract({
        address,
        functionName: method,
        args,
        value: 0n,
        fees: { distribution, feeValue },
      });
      $("hash").textContent = hash;
      localStorage.setItem(namespace, JSON.stringify({ hash, query: lookup }));
      display();
      await settle();
    });
  window.ethereum?.on?.("accountsChanged", () => {
    user = "";
    $("read").textContent = "Public record";
    $("connect").textContent = "Connect wallet";
    render({});
    note("Wallet changed · reconnect");
  });
  note(
    address
      ? "Studionet · " + address
      : "Local preview · deployment address required for chain actions",
  );
  display();
}
