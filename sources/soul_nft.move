module Soul_addr::soul_nft {
    use std::error;
    use std::signer;
    use std::string::{Self, String};
    use std::vector;
    use aptos_std::table::{Self, Table};
    use aptos_framework::timestamp;

    /// Error codes
    const E_NOT_AUTHORIZED: u64 = 1;
    const E_NFT_ALREADY_EXISTS: u64 = 2;
    const E_NFT_DOES_NOT_EXIST: u64 = 3;
    const E_NFT_EXPIRED: u64 = 4;
    const E_INVALID_EXPIRY: u64 = 5;
    const E_NOT_TRANSFERABLE: u64 = 6;
    const E_USER_TOKEN_MISMATCH: u64 = 7;

    /// Represents a SoulSync NFT
    struct SoulNFT has store {
        /// The NFT ID
        id: u64,
        /// The URI containing avatar_cid and kyc_cid
        uri: String,
        /// The timestamp when the NFT was minted
        minted_at: u64,
        /// The expiry timestamp of the NFT
        expires_at: u64,
    }

    /// NFT store for a user token
    struct UserNFTStore has store {
        /// The next NFT ID to be assigned
        next_nft_id: u64,
        /// The NFTs owned by this user token
        nfts: vector<SoulNFT>,
        /// Associated wallet addresses
        addresses: vector<address>,
    }

    /// Global store for all user tokens and mappings
    struct GlobalStore has key {
        /// User stores keyed by user token
        user_stores: Table<String, UserNFTStore>,
        /// Mapping from address to user token
        address_to_token: Table<address, String>,
    }

    /// Event emitted when an NFT is minted
    struct MintEvent has drop, store {
        nft_id: u64,
        user_token: String,
        uri: String,
        minted_at: u64,
        expires_at: u64,
    }

    /// Initialize the global store
    public entry fun init_global_store(account: &signer) {
        if (!exists<GlobalStore>(@Soul_addr)) {
            move_to(account, GlobalStore {
                user_stores: table::new(),
                address_to_token: table::new(),
            });
        };
    }

    /// Mint a new SoulSync NFT for a user token
    public entry fun mint_soul_nft(
        account: &signer,
        user_token: String,
        avatar_cid: String,
        kyc_cid: String,
    ) acquires GlobalStore {
        let account_addr = signer::address_of(account);

        let global_store = borrow_global_mut<GlobalStore>(@Soul_addr);

        // Check or set user token for this address
        if (table::contains(&global_store.address_to_token, account_addr)) {
            let existing_token = table::borrow(&global_store.address_to_token, account_addr);
            if (*existing_token != user_token) {
                abort E_USER_TOKEN_MISMATCH
            };
        } else {
            table::add(&mut global_store.address_to_token, account_addr, user_token);
        };

        // Get or create user store
        if (!table::contains(&global_store.user_stores, user_token)) {
            table::add(&mut global_store.user_stores, user_token, UserNFTStore {
                next_nft_id: 0,
                nfts: vector::empty(),
                addresses: vector::empty(),
            });
        };

        let user_store = table::borrow_mut(&mut global_store.user_stores, user_token);

        // Add address to addresses if not present
        if (!vector::contains(&user_store.addresses, &account_addr)) {
            vector::push_back(&mut user_store.addresses, account_addr);
        };

        // Calculate expiry timestamp (10 years)
        let now = timestamp::now_seconds();
        let expires_at = now + (365 * 10 * 86400); // 10 years in seconds

        // Construct URI
        let uri = avatar_cid;
        string::append(&mut uri, string::utf8(b","));
        string::append(&mut uri, kyc_cid);

        // Create the NFT
        let nft_id = user_store.next_nft_id;
        let nft = SoulNFT {
            id: nft_id,
            uri,
            minted_at: now,
            expires_at,
        };

        // Add the NFT to the store
        vector::push_back(&mut user_store.nfts, nft);

        // Increment the next NFT ID
        user_store.next_nft_id = nft_id + 1;

        // Note: Events removed for simplicity in global store
    }

    /// Transfer is not allowed for soulbound NFTs
    public entry fun transfer_nft(
        _account: &signer,
        _nft_id: u64,
    ) {
        abort error::permission_denied(E_NOT_TRANSFERABLE);
    }

    /// Check if an address has a valid NFT
    public fun has_valid_nft(owner: address): bool acquires GlobalStore {
        let module_addr = @Soul_addr;
        if (!exists<GlobalStore>(module_addr)) {
            return false
        };

        let global_store = borrow_global<GlobalStore>(module_addr);

        if (!table::contains(&global_store.address_to_token, owner)) {
            return false
        };

        let user_token = table::borrow(&global_store.address_to_token, owner);

        if (!table::contains(&global_store.user_stores, *user_token)) {
            return false
        };

        let user_store = table::borrow(&global_store.user_stores, *user_token);
        let nfts_len = vector::length(&user_store.nfts);

        if (nfts_len == 0) {
            return false
        };

        let now = timestamp::now_seconds();
        let i = 0;

        while (i < nfts_len) {
            let nft = vector::borrow(&user_store.nfts, i);
            if (nft.expires_at > now) {
                return true
            };
            i = i + 1;
        };

        return false
    }

    /// Get the number of NFTs for a user token associated with an address
    public fun get_nft_count(owner: address): u64 acquires GlobalStore {
        let module_addr = @Soul_addr;
        if (!exists<GlobalStore>(module_addr)) {
            return 0
        };

        let global_store = borrow_global<GlobalStore>(module_addr);

        if (!table::contains(&global_store.address_to_token, owner)) {
            return 0
        };

        let user_token = table::borrow(&global_store.address_to_token, owner);

        if (!table::contains(&global_store.user_stores, *user_token)) {
            return 0
        };

        let user_store = table::borrow(&global_store.user_stores, *user_token);
        vector::length(&user_store.nfts)
    }

    /// Get NFT details by ID for a user token associated with an address
    public fun get_nft_details(
        owner: address,
        nft_id: u64
    ): (String, u64, u64, bool) acquires GlobalStore {
        let module_addr = @Soul_addr;
        assert!(exists<GlobalStore>(module_addr), error::not_found(E_NFT_DOES_NOT_EXIST));

        let global_store = borrow_global<GlobalStore>(module_addr);

        assert!(table::contains(&global_store.address_to_token, owner), error::not_found(E_NFT_DOES_NOT_EXIST));

        let user_token = table::borrow(&global_store.address_to_token, owner);

        assert!(table::contains(&global_store.user_stores, *user_token), error::not_found(E_NFT_DOES_NOT_EXIST));

        let user_store = table::borrow(&global_store.user_stores, *user_token);
        let nfts_len = vector::length(&user_store.nfts);
        let i = 0;

        while (i < nfts_len) {
            let nft = vector::borrow(&user_store.nfts, i);
            if (nft.id == nft_id) {
                let now = timestamp::now_seconds();
                let is_valid = nft.expires_at > now;
                return (
                    nft.uri,
                    nft.minted_at,
                    nft.expires_at,
                    is_valid
                )
            };
            i = i + 1;
        };

        abort error::not_found(E_NFT_DOES_NOT_EXIST)
    }
}