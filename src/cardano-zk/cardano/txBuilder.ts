export function exampleCardanoCli() {
  return `# Example cardano-cli steps (fill in values):
# 1. Build raw transaction
cardano-cli transaction build-raw \
  --tx-in <TX_IN> \
  --tx-out '<ADDR> + <LOVELACE>' \
  --ttl <TTL> \
  --fee <FEE> \
  --out-file tx.raw

# 2. Calculate fee (or use build with --alonzo-era and protocol params)

# 3. Sign transaction
cardano-cli transaction sign \
  --tx-body-file tx.raw \
  --signing-key-file payment.skey \
  --testnet-magic <MAGIC> \
  --out-file tx.signed

# 4. Submit
cardano-cli transaction submit --tx-file tx.signed --testnet-magic <MAGIC>
`;
}

export default { exampleCardanoCli };
