#!/usr/bin/env node
import { execSync } from 'child_process';
import path from 'path';

async function main() {
  const cmd = process.argv[2] || 'help';
  if (cmd === 'prove') {
    const prover = await import('./zk/prover');
    await prover.main();
  } else if (cmd === 'verify') {
    const verifier = await import('./zk/verifier');
    await verifier.main();
  } else if (cmd === 'tx') {
    const tx = await import('./cardano/txBuilder');
    console.log('Example cardano-cli sequence (dry):');
    console.log(tx.exampleCardanoCli());
  } else {
    console.log('Usage: yarn cardano-zk:dev [prove|verify|tx]');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
