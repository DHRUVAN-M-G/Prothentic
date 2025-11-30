Cardano + ZK scaffold

This folder contains a minimal scaffold for integrating a zero-knowledge proof flow and Cardano CLI actions.

Commands (from project root):

- Run the scaffold CLI (via package.json script):
  - `yarn cardano-zk:dev prove` — runs the mock prover and emits `zk-proof.json`
  - `yarn cardano-zk:dev verify` — runs the mock verifier against `zk-proof.json`
  - `yarn cardano-zk:dev tx` — prints example `cardano-cli` commands

Notes:
- Replace the mock prover/verifier with your real Circom/snarkjs or Midnight toolchain.
- To use `cardano-cli` you must have it installed and configured for testnet/mainnet.
- After editing, run `npm install` or `yarn` to pick up `ts-node` and `snarkjs`.
