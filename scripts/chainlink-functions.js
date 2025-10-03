// Chainlink Functions script for SoulSync credential minting

// This script is deployed to Chainlink Functions and is triggered by the Cloudflare worker
// It receives verification data and triggers the credential minting process on the Aptos blockchain

// Imports
const { AptosClient, AptosAccount, TxnBuilderTypes, BCS } = require("aptos");

// Aptos network configuration
const APTOS_NODE_URL = "https://fullnode.mainnet.aptoslabs.com/v1";
const APTOS_FAUCET_URL = "https://faucet.mainnet.aptoslabs.com";

// SoulSync module address
const SOUL_ADDR = "0x8308bf0b672923bc8f99fcf5f018002d2bcc72d24eec1326186d4dd109611c6b";

// Chainlink Functions handler
async function handler(request) {
  // Parse request data
  const { wallet_address, verification_status, metadata_cid, expires_in_days } = request;

  // Validate required parameters
  if (!wallet_address || !verification_status) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing required parameters" }),
    };
  }

  // Only proceed if verification status is approved
  if (verification_status !== "approved") {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Verification status is not approved" }),
    };
  }

  try {
    // Initialize Aptos client
    const client = new AptosClient(APTOS_NODE_URL);

    // Create Aptos account from private key (stored securely in Chainlink Functions secrets)
    const privateKeyBytes = Uint8Array.from(Buffer.from(secrets.APTOS_PRIVATE_KEY, "hex"));
    const account = new AptosAccount(privateKeyBytes);

    // Prepare transaction payload to call the chainlink_oracle::process_verification function
    const entryFunctionPayload = new TxnBuilderTypes.TransactionPayloadEntryFunction(
      TxnBuilderTypes.EntryFunction.natural(
        `${SOUL_ADDR}::chainlink_oracle`,
        "process_verification",
        [],
        [
          BCS.bcsToBytes(TxnBuilderTypes.AccountAddress.fromHex(wallet_address)),
          BCS.bcsSerializeStr(verification_status),
          BCS.bcsSerializeStr(metadata_cid || ""),
          BCS.bcsSerializeUint64(expires_in_days || 365),
        ]
      )
    );

    // Submit transaction
    const rawTxn = await client.generateTransaction(account.address(), entryFunctionPayload);
    const signedTxn = await client.signTransaction(account, rawTxn);
    const transactionRes = await client.submitTransaction(signedTxn);

    // Wait for transaction to complete
    const txnHash = transactionRes.hash;
    await client.waitForTransaction(txnHash);

    // Get transaction details
    const txnDetails = await client.getTransactionByHash(txnHash);

    // Return success response
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Credential minting transaction submitted successfully",
        transaction_hash: txnHash,
        transaction_details: {
          status: txnDetails.success ? "success" : "failed",
          version: txnDetails.version,
          gas_used: txnDetails.gas_used,
        },
      }),
    };
  } catch (error) {
    // Return error response
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: `Error minting credential: ${error.message}`,
      }),
    };
  }
}

// Export handler for Chainlink Functions
module.exports = handler;