#[test_only]
module Soul_addr::soul_nft_tests {
    use std::signer;
    use std::string;
    use aptos_framework::account;
    use aptos_framework::timestamp;
    use Soul_addr::soul_nft;

    // Test addresses
    const ADMIN: address = @0x123;
    const USER1: address = @0x456;
    const USER2: address = @0x789;

    // Test setup
    fun setup(aptos_framework: &signer) {
        // Set up timestamp for testing
        timestamp::set_time_has_started_for_testing(aptos_framework);
    }

    #[test(aptos_framework = @aptos_framework, soul_addr = @Soul_addr)]
    public fun test_mint_soul_nft(aptos_framework: &signer, soul_addr: &signer) {
        // Setup test environment
        setup(aptos_framework);

        // Initialize global store
        soul_nft::init_global_store(soul_addr);

        // Create test accounts
        let user1 = account::create_account_for_test(USER1);

        // Mint a soul NFT
        soul_nft::mint_soul_nft(
            &user1,
            string::utf8(b"user_token_1"),
            string::utf8(b"ipfs://QmAvatar"),
            string::utf8(b"ipfs://QmKyc"),
        );

        // Check that the user has a valid NFT
        assert!(soul_nft::has_valid_nft(USER1), 0);
        assert!(soul_nft::get_nft_count(USER1) == 1, 1);

        // Get NFT details
        let (uri, minted_at, expires_at, is_valid) =
            soul_nft::get_nft_details(USER1, 0);

        assert!(uri == string::utf8(b"ipfs://QmAvatar,ipfs://QmKyc"), 2);
        assert!(minted_at >= 0, 3);
        assert!(expires_at > minted_at, 4);
        assert!(is_valid, 5);
    }

    #[test(aptos_framework = @aptos_framework, soul_addr = @Soul_addr)]
    public fun test_multiple_addresses_same_user_token(aptos_framework: &signer, soul_addr: &signer) {
        // Setup test environment
        setup(aptos_framework);

        // Initialize global store
        soul_nft::init_global_store(soul_addr);

        // Create test accounts
        let user1 = account::create_account_for_test(USER1);
        let user2 = account::create_account_for_test(USER2);

        // Mint NFT for user1 with user_token
        soul_nft::mint_soul_nft(
            &user1,
            string::utf8(b"user_token_1"),
            string::utf8(b"ipfs://QmAvatar1"),
            string::utf8(b"ipfs://QmKyc1"),
        );

        // Mint NFT for user2 with same user_token
        soul_nft::mint_soul_nft(
            &user2,
            string::utf8(b"user_token_1"),
            string::utf8(b"ipfs://QmAvatar2"),
            string::utf8(b"ipfs://QmKyc2"),
        );

        // Check that both users have valid NFTs
        assert!(soul_nft::has_valid_nft(USER1), 0);
        assert!(soul_nft::has_valid_nft(USER2), 1);
        assert!(soul_nft::get_nft_count(USER1) == 2, 2); // Both NFTs under the same user_token
        assert!(soul_nft::get_nft_count(USER2) == 2, 3);
    }

    #[test(aptos_framework = @aptos_framework, soul_addr = @Soul_addr)]
    #[expected_failure(abort_code = 7)] // E_USER_TOKEN_MISMATCH
    public fun test_user_token_mismatch(aptos_framework: &signer, soul_addr: &signer) {
        // Setup test environment
        setup(aptos_framework);

        // Initialize global store
        soul_nft::init_global_store(soul_addr);

        // Create test accounts
        let user1 = account::create_account_for_test(USER1);

        // Mint NFT with user_token
        soul_nft::mint_soul_nft(
            &user1,
            string::utf8(b"user_token_1"),
            string::utf8(b"ipfs://QmAvatar"),
            string::utf8(b"ipfs://QmKyc"),
        );

        // Try to mint again with different user_token (should fail)
        soul_nft::mint_soul_nft(
            &user1,
            string::utf8(b"user_token_2"),
            string::utf8(b"ipfs://QmAvatar2"),
            string::utf8(b"ipfs://QmKyc2"),
        );
    }

    #[test(aptos_framework = @aptos_framework, soul_addr = @Soul_addr)]
    #[expected_failure(abort_code = 327686)] // permission_denied
    public fun test_transfer_not_allowed(aptos_framework: &signer, soul_addr: &signer) {
        // Setup test environment
        setup(aptos_framework);

        // Initialize global store
        soul_nft::init_global_store(soul_addr);

        // Create test accounts
        let user1 = account::create_account_for_test(USER1);
        // Mint NFT
        soul_nft::mint_soul_nft(
            &user1,
            string::utf8(b"user_token_1"),
            string::utf8(b"ipfs://QmAvatar"),
            string::utf8(b"ipfs://QmKyc"),
        );

        // Try to transfer (should fail)
        soul_nft::transfer_nft(&user1, 0);
    }
}
