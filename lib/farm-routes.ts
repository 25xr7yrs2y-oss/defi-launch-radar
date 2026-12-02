export type Action = "curate" | "supply" | "vault" | "mint" | "swap" | "derivatives" | "stake" | "research";

export type Route = {
  action: Action;
  venue: string;
  check: string;
  reference: string;
  access?: "public" | "conditional" | "research";
  context?: "standalone" | "existing-ecosystem" | "infrastructure";
  setup?: string;
  budget?: string;
  cadence?: string;
  execute?: string;
  exit?: string;
};

const morpho = "app.morpho.org/vaults";
const curator = "data.morpho.org/curation";
const stellar = "developers.stellar.org/docs/learn/fundamentals/liquidity-on-stellar-sdex-liquidity-pools";

export const routes: Record<string, Route> = {
  "steakhouse-financial": {
    action: "curate", venue: "Steakhouse Prime USDC in Morpho Earn on Base",
    reference: "app.morpho.org/curator/steakhouse-financial",
    execute: "Compare the Base Prime vault’s available USDC with the same curator’s High Yield vault. For a test, supply 25–100 USDC to Prime, keep ETH on Base for gas and save the share receipt.",
    check: "Read the allocations to crypto and RWA-backed markets. Set a check on the largest collateral concentration and the vault’s USDC available to withdraw.",
    exit: "Run a 5 USDC withdrawal preview on the same Base vault. Compare fees and assets returned with the entry receipt while the market still has liquid USDC.",
  },
  "gauntlet": {
    action: "curate", venue: "Gauntlet USDC Prime in Morpho’s Base vault list",
    reference: "app.morpho.org/vaults",
    execute: "Compare Gauntlet Prime and its higher-risk USDC vault on Base. Confirm the exact curator and vault version, then test 25–100 USDC in Prime with Base ETH reserved for supply and exit.",
    check: "Track liquidity available now against the deposit and inspect the curator’s cap changes. Verify incentives in the relevant vault’s rewards panel.",
    exit: "Preview a 5 USDC redemption when liquidity is healthy. Record after-gas yield and claim only any rewards that appear for your wallet in Morpho.",
  },
  "veda": {
    action: "vault", venue: "ether.fi Liquid USD on Ethereum in the Veda Earn directory",
    reference: "app.veda.tech/",
    execute: "Preview 25–100 USDC for liquidUSD and hold separate ETH for approvals and exit. Verify the share quote, fee and vault contract against the official listing.",
    check: "Track the liquidUSD exchange rate and the vault’s underlying stablecoin exposures. Attribute any rewards to the program shown in the app.",
    exit: "Open Liquid USD’s withdrawal panel and check instant liquidity, fees and the queued alternative. If a request is needed, keep its receipt until it settles.",
  },
  "usdd": {
    action: "mint", context: "existing-ecosystem", venue: "the official USDD Savings page on Ethereum or BNB Chain",
    budget: "$25–100 USDD + gas", reference: "docs.usdd.io/user-guide/usdd-savings",
    execute: "Verify USDD’s contract for the chosen chain. With gas reserved, preview a 25–100 USDD deposit into savings and record the sUSDD units quoted as the receipt.",
    check: "Track the sUSDD-to-USDD exchange rate and USDD’s market peg independently. USDD already circulates as the stablecoin underlying this strategy.",
    exit: "Use the savings withdraw tab to burn a small portion of sUSDD for USDD, and compare the confirmed return with the preview after gas.",
  },
  "nonce-capital": {
    action: "vault", venue: "the ETH strategy in ether.fi Liquid using Veda’s Boring Vault and Nonce Capital curation",
    reference: "veda.tech/ecosystem/nonce-capital",
    execute: "Inspect the Ethereum ETH/eETH deposit asset list and fee preview. Price a $25–100 test and hold enough ETH outside the vault to cover a later redemption.",
    check: "Inspect the ETH strategy’s external exposures and queue. Attribute published rewards to their issuer and record the curator separately.",
    exit: "Quote redemption from the same Liquid vault and preserve any queue request ID. Compare the net redemption against the receipt token’s available secondary bid.",
  },
  "upshift": {
    action: "vault", venue: "the Ethereum Upshift USDC vault in Upshift’s deployed vault list",
    reference: "docs.upshift.finance/contracts/addresses",
    execute: "Check the named vault’s USDC deposit asset and upUSDC receipt. Size a 25–100 USDC preview and read the current withdrawal timing and fees before funding.",
    check: "Track upUSDC’s exchange rate and OTC lending exposure. Separate the withdrawal clock from the reviewing cadence and record any fee on early exit.",
    exit: "Use the vault’s own withdraw flow for a test amount and record its request ID if delayed. Wait for settlement and compare credited USDC with the preview.",
  },
  "bittensor-dtao": {
    action: "stake", context: "existing-ecosystem", venue: "a Bittensor subnet’s dTAO market in the official staking documentation",
    reference: "docs.learnbittensor.org/dynamic-tao",
    execute: "Use the staking quote to price a small TAO allocation into a chosen subnet’s alpha. Compare pool depth and reverse slippage before signing. Save the net alpha received and subnet ID.",
    check: "Compare subnet alpha in TAO terms, staking emissions and validator commission. Existing TAO and subnet alpha exposure are the position’s risk.",
    exit: "Quote unstaking alpha back into TAO and cap slippage explicitly. Compare the resulting TAO with original principal before weighting staking yield.",
  },
  "onre": {
    action: "mint", access: "conditional", venue: "OnRe’s Solana mint and redemption panel for ONyc",
    reference: "docs.onre.finance/technical-resources/frequently-asked-questions",
    execute: "Check eligibility, minimums and the current redemption window. If admitted at your size, quote a small USDC or USDG mint and record the pending order and eventual ONyc amount.",
    check: "Compare ONyc NAV and secondary liquidity and track reinsurance claims. ONyc represents exposure to underwriting outcomes.",
    exit: "Compare the available secondary bid against redemption terms for USDC or USDG. Where a holding period applies, keep the order record until settlement.",
  },
  "rockawayx": {
    action: "curate", venue: "RockawayX RWA USDC on Kamino Earn on Solana",
    reference: "rockawayx.com/vaults",
    check: "Inspect concentration in reinsurance, receivables and stablecoin strategies through the current allocations. Fund gas separately in SOL.",
    exit: "Price the test withdrawal against cash available in the same Kamino vault. Avoid a larger supply if the small release depends on unwinding positions.",
  },
  "symbiotic": {
    action: "stake", venue: "an open public Symbiotic Ethereum vault such as the listed Vesper wstETH option when you already hold that collateral",
    reference: "docs.symbiotic.fi/learn/core-concepts/vault",
    execute: "Record the vault’s allowed collateral, cap, operator and slashing module. Estimate gas for one deposit and the two exit transactions. Proceed only if the vault is open and the epoch length fits your schedule.",
    check: "Read the opt-in networks, operators and their reward rules. Verify the end of the next epoch, when a new withdrawal request becomes claimable.",
    exit: "Request withdrawal, wait until the next epoch has ended, and claim on the same vault. The requested amount can still be slashed during the waiting period.",
  },
  "opentrade": {
    action: "research", access: "conditional", venue: "OpenTrade’s documentation or an authorised distributor offering a named USDC vault",
    reference: "opentrade.io",
    check: "Compare the partner’s rate, eligible jurisdictions, fees and redemption schedule with the underlying product. Track the named distributor rather than assuming OpenTrade TVL is a retail deposit venue.",
    exit: "Follow the chosen distributor’s stated redemption process only once it publishes an eligible minimum and timing for your jurisdiction.",
  },
  "hyperithm": {
    action: "curate", venue: "Hyperithm USDC Apex in the Morpho list for Monad",
    reference: "app.morpho.org/curator/hyperithm",
    check: "Inspect each Apex lending market’s collateral, borrower utilization and price feed. Hold sufficient MON to exit the same deployment.",
  },
  "lightning-network": {
    action: "research", context: "infrastructure", venue: "Lightning Network channel documentation and a node with a clear fee policy on Bitcoin",
    reference: "docs.lightning.engineering/lightning-network-tools/lnd",
    budget: "$0 for review · sat fees for payment or channel",
    execute: "Use a testnet invoice to rehearse a payment and inspect routing fees. On mainnet use a small genuine invoice only when you already need to pay it. Keep its settlement receipt.",
    check: "Record routing cost, outbound and inbound capacity. Channel fees, reserves and closing time determine whether operating liquidity is economical.",
    exit: "If you operate a channel, quote its cooperative close fee before committing. Track the channel’s closing status and sweep funds according to your node’s documentation.",
  },
  "plume-vaults": {
    action: "vault", context: "existing-ecosystem", venue: "the nBASIS strategy in the Plume Vaults catalogue",
    reference: "app.plume.org/vaults/nest-basis-vault",
    execute: "Open the Plume deployment and review the available stablecoin choices and entry quote. Price $25–100, note the redemption window and retain the nBASIS receipt if you proceed.",
    check: "Track the nBASIS quote and disclosures for derivatives basis and fund exposure. Check product-specific rules for jurisdiction and incentives.",
    exit: "Request redemption through the same Nest vault and log the exit quote or queue. PLUME is the existing chain token and is separate from the vault share.",
  },
  "k3-capital": {
    action: "curate", venue: "the Ethereum K3 Neutrl NUSD vault in Upshift’s list",
    reference: "docs.upshift.finance/contracts/addresses",
    check: "Check NUSD liquidity, where the vault allocates it and how the upNUSD share rate has moved. Keep any issuer and curator terms separately.",
  },
  "hive-protocol": {
    action: "research", context: "existing-ecosystem", venue: "the HIVE staking section of B² Network’s official tokenomics page",
    reference: "docs.bsquared.network/b2_tokenomics",
    check: "Verify whether the published BTC stake intake is open and identify the exact Bitcoin lock terms. B2 is already documented as the ecosystem token.",
    exit: "If the HIVE interface offers deposits, read the recovery and unlock instructions before transferring BTC. Record the maturity and receiving wallet before considering a test.",
  },
  "r25": {
    action: "research", access: "conditional", venue: "R25’s rcUSD and rcUSDp listing on Sui",
    reference: "sui.io/blog/r25-rwa-assets-rcusd-rcusdp",
    check: "Confirm whether the route is for rcUSD settlement or rcUSDp yield exposure. Check issuer terms, eligibility, liquidity and redemption notice before entry.",
  },
  "b14g": {
    action: "research", venue: "b14g’s WBTC vault described by Core DAO and the current matching deployment",
    reference: "coredao.org/blog/core-insider-issue-9",
    check: "Check how the WBTC vault uses Colend and CORE staking. Record its borrow risk, vault cap and current redemption terms separately from native BTC staking.",
  },
  "clearstar": {
    action: "curate", venue: "a Clearstar-curated market in Morpho, filtered to Base",
    reference: curator,
    check: "Record the collateral, risk curator and fee split from the vault card. Compare available cash with changes in collateral caps before repeating the deposit.",
  },
  "saturn": {
    action: "mint", venue: "Saturn’s Ethereum USDat and sUSDat interface",
    reference: "app.saturn.credit",
    check: "Read the issuer disclosures on USDat backing and sUSDat’s exposure. Price a Curve exit after fees and compare it with the product’s direct route.",
  },
  "lagoon": {
    action: "vault", venue: "a public vault in Lagoon’s Explorer with a named curator and a disclosed settlement process",
    reference: "docs.lagoon.finance",
    execute: "Choose an entry asset already on the selected chain. Preview a $25–100 request, check who finalizes NAV and whether deposit settlement is delayed, then keep the order receipt.",
    check: "Reconcile requested and settled amounts with the curator’s NAV update. Check whether the vault has a separate claim step when a request becomes ready.",
    exit: "Inspect pending redemptions and the last settlement before asking for a small withdrawal. Keep the request receipt and claim on settlement if the vault requires it.",
  },
  "curvance": {
    action: "supply", venue: "an open Curvance lending market on Monad with a stablecoin supply asset",
    reference: "docs.curvance.com",
    execute: "With MON reserved for gas, preview a $20–75 deposit in the market’s listed stablecoin. Record fees, utilization and supply cap, then use the supply side without opening debt.",
    check: "Read changes in utilization and underlying collateral for the exact market and confirm the wallet can still preview withdrawing the supplied asset.",
  },
  "galaxy-curation": {
    action: "curate", venue: "Galaxy USDC Quality in the official Galaxy Curation catalogue on Ethereum",
    reference: "curation.galaxy.com",
    check: "Inspect the current USDC allocation to each BTC- or ETH-backed market. Compare collateral concentration and cash available with Galaxy’s other vaults of the same denomination.",
  },
  "tydro": {
    action: "supply", venue: "the USDC reserve on Tydro’s Aave-based Ink market",
    reference: "tydro.com/faq",
    execute: "On Ink, use Tydro’s Supply panel for the verified USDC reserve and preview $20–75. Reserve ETH for a withdrawal and record supply APR apart from any points.",
    check: "Review the reserve cap, utilization and cash available to unwind. Compare any points shown with the current Tydro/Ink campaign terms.",
  },
  "valos": {
    action: "research", access: "conditional", venue: "Valos’s Monad AUSD credit vault materials and its published Accountable reporting",
    reference: "Valos institutional credit vault announcement · February 2026",
    check: "Distinguish direct vUSD ownership from supplying AUSD in a Morpho market that lends against vUSD. Check issuer eligibility and how quickly credit cash flows can satisfy redemptions.",
  },
  "armitage-by-wintermute": {
    action: "curate", venue: "an open Ethereum Morpho vault explicitly tagged Armitage by Wintermute",
    reference: curator,
    check: "Track the share of assets in each Armitage collateral market and note any changes to allocator fees or concentrated market limits. Compare the displayed yield with available liquidity.",
  },
  "lofty": {
    action: "research", access: "conditional", venue: "a named property offer in Lofty with published disclosures and Algorand asset identity",
    reference: "lofty.ai",
    check: "Read property ownership terms, operating costs and your region’s requirements. Compare net rents only after reserves and costs, then inspect actual secondary bids.",
    exit: "Check minimum order size and which buyer or redemption channel is available. A thin resale book can extend the time to exit even when the app displays an indicative value.",
  },
  "doppler-finance": {
    action: "research", access: "conditional", venue: "Doppler Finance’s official XRPL yield product with currently open deposit terms",
    reference: "doppler.finance",
    check: "Record the named custodian, XRP deployer, reserve disclosures and who processes withdrawals. Check whether cleared deposits and redemptions use the same chain.",
    exit: "Confirm the account’s destination-tag handling and the app’s exit turn-around before sending anything. Keep the capital watch-only if those terms are missing.",
  },
  "ember": {
    action: "vault", venue: "a Sui strategy that is open in Ember’s official vault catalogue",
    reference: "learn.ember.so",
    check: "Review the named manager, fee split and NAV update interval. Record whether the position is a claim on underlying assets or a managed off-chain strategy.",
    exit: "Quote the smallest withdrawal supported by the named Ember vault. If it settles in batches, preserve the request ID and track NAV between the request and claim.",
  },
  "keyrock": {
    action: "curate", venue: "a Morpho vault identified as Keyrock in the Ethereum curator listing",
    reference: curator,
    check: "Review which market receives the most deployment and which assets support collateral. Record net yield separately from any incentive shown by the host.",
  },
  "noble": {
    action: "research", context: "infrastructure", venue: "Noble’s native issuance and transfer documentation for the matching asset and deployment",
    reference: "docs.noble.xyz",
    check: "Map the exact asset denom, destination chain and approved route into a wallet that displays the received balance. Check issuer, relay and bridge dependencies.",
    exit: "Dry-run the reverse transfer in the frontend before funding. If using IBC, match the correct channel and denom trace. Withhold transfer while the path is uncertain.",
  },
  "tori-finance": {
    action: "mint", access: "conditional", venue: "Tori Finance’s trUSD and strUSD interface on Ethereum",
    reference: "app.tori.finance/transparency",
    execute: "Verify trUSD deposit eligibility and what asset the app takes. Compare the trUSD mint quote with the separate strUSD receipt before sizing a $25–100 preview.",
    check: "Read Tori’s reserves and net trading carry, and compare strUSD net asset value with the actual exit bid. Record hedge counterparties and terms.",
    exit: "Preview unstaking strUSD to trUSD and unwind trUSD to a supported reserve asset. Check min size and processing windows in both legs.",
  },
  "infinifi": {
    action: "mint", venue: "infiniFi’s Ethereum app for iUSD and the unlocked siUSD savings route",
    reference: "docs.infinifi.xyz",
    check: "Compare unlocked siUSD with fixed-duration liUSD terms. Read liquid reserves against the longer-duration assets and check the displayed redemption quote.",
    exit: "Test the unlocked withdrawal back to iUSD before considering a duration position. Then preview the route back to the original stablecoin and account for exit fees.",
  },
  "axis": {
    action: "research", access: "conditional", venue: "Axis’s Ethereum USDx and sUSDx issuer interface",
    reference: "Axis USDx issuer materials · verify current roles",
    check: "Distinguish the USDx backing claim from the sUSDx return stream. Inspect hedge venue concentration, attestations, net carry and redemption eligibility.",
    exit: "Compare an sUSDx exit to USDx and the following USDx redemption. Await a published minimum, settlement schedule and eligible wallet flow.",
  },
  "reti-pooling": {
    action: "stake", context: "infrastructure", venue: "a Reti pool meeting the user’s stake size in the Algorand staking interface",
    reference: "txnlab.gitbook.io/reti-open-pooling",
    check: "Compare the validator’s fee, reward history and minimum stake. Keep ALGO available for transaction fees and Algorand minimum balance requirements.",
    exit: "Use the Reti withdrawal route for stake and earned rewards, then verify the net ALGO balance. Review minimum balance costs before entering multiple pools.",
  },
  "gami-labs": {
    action: "research", access: "conditional", venue: "a Gami Labs vault listing for Stellar with a named issuer and depositing interface",
    reference: "gamilabs.io",
    check: "Identify the Soroban vault and the stablecoin issuer, then confirm whether wallet access goes through an institution or direct deposit route. Save the queue terms.",
  },
  "yuzu-money": {
    action: "research", access: "conditional", venue: "Yuzu Alpha’s official yzUSD and syzUSD terms on Plasma",
    reference: "app.yuzu.money/docs",
    check: "Check accredited or institutional eligibility for issuer minting and redemption. Compare senior syzUSD exposure with junior yzPP and review liquidity buffer disclosures.",
    exit: "Verify the permissioned yzUSD redemption route or price both legs of a secondary exit. Record quotes and leave capital uncommitted without a viable route.",
  },
  "mezo-earn": {
    action: "stake", context: "existing-ecosystem", venue: "Mezo Earn’s veBTC locking screen on Mezo",
    reference: "mezo.org/docs/users/mezo-earn/overview/",
    execute: "Preview a BTC lock and its duration, gas and voting choices. Participate only with BTC you can leave committed for the entire displayed term. Save the veBTC position ID.",
    check: "Review epoch votes and reward attribution before locking more BTC. Mezo’s MEZO and MUSD products already exist alongside the veBTC position.",
    exit: "Record the lock’s expiry and follow the position’s unlock flow at maturity. Reconcile BTC and any eligible rewards as separate receipts.",
  },
  "tulipa-capital": {
    action: "research", venue: "a listed Tulipa Capital strategy for the exact chain and host platform it names",
    reference: "tulipa.capital",
    check: "Verify curator identity, leverage policy and whether the strategy rate includes temporary incentives. Check whether the host displays a permissionless withdrawal or manager queue.",
  },
  "firelight": {
    action: "stake", venue: "Firelight’s FXRP vault on Flare",
    reference: "xrpfi.flare.network/stxrp",
    execute: "Keep FLR for gas and verify the displayed FXRP contract, open cap and cooldown. Preview a small FXRP deposit for stXRP and save the receipt if you proceed.",
    check: "Check stXRP’s share price, backing and potential cover-related exposure. Review the current redemption cooldown before reserving any more FXRP.",
    exit: "Start a tested unstake in Firelight, wait the displayed cooldown, and claim FXRP. Compare that route with the secondary stXRP bid after slippage.",
  },
  "sentora-curator": {
    action: "curate", venue: "Sentora PRIME Main in Morpho for Ethereum",
    reference: morpho,
    check: "Check the vault’s PYUSD denomination and where it lends. Compare withdrawal cash with demand for the allocated collateral and screen for any expiry of bonus rates.",
  },
  "re7-labs": {
    action: "curate", venue: "a RE7 Labs vault in Morpho’s Ethereum directory with an available deposit preview",
    reference: curator,
    check: "Inspect each market’s risk cap and collateral oracle. Note any collateral allocation shared with a vault you already hold before increasing exposure.",
  },
  "ultrayield-curator": {
    action: "curate", venue: "the UltraYield curator profile and a public Ethereum Morpho vault it currently manages",
    reference: curator,
    check: "Check the management stack for external adapters and account for their fees and withdrawal liquidity separately from Morpho market utilization.",
  },
  "y10k-capital": {
    action: "curate", venue: "Y10k AUSD Vault in the Monad Morpho directory",
    reference: "app.morpho.org/vaults?chains=143",
    check: "Check AUSD liquidity on Monad and verify the vault’s Tori or other collateral exposure from the market list. Reserve MON for exit.",
  },
  "flowdesk": {
    action: "curate", venue: "the Flowdesk entry in Morpho’s curator directory and its open Ethereum strategy",
    reference: curator,
    check: "Save a dated view of the market’s allocations, curator fee and exit cash. Separate returns from lending interest and any independently offered rewards.",
  },
  "waterline": {
    action: "curate", venue: "a Morpho Ethereum vault with Waterline named in the current curation metadata",
    reference: curator,
    check: "Identify any co-curator and verify the relevant withdrawal liquidity and collateral cap without assuming all Waterline vaults have identical controls.",
  },
  "august-digital": {
    action: "curate", venue: "August USDC V2 in the Monad Morpho vault directory",
    reference: "app.morpho.org/vaults?chains=143",
    check: "Review USDC cash and the types of collateral in its allocations. Reserve MON and check whether a concentrated borrower exit is distorting weekly rates.",
  },
  "gamma-research": {
    action: "vault", venue: "the Gamma Research USDC Vault in the official Upshift deployment list",
    reference: "docs.upshift.finance/contracts/addresses",
    check: "Confirm the exact chain and vault manager on the card. Inspect the matching share token and current available liquidity before relying on the withdrawal quote.",
  },
  "hakutora": {
    action: "curate", venue: "a public Ethereum vault showing Hakutora as curator in Morpho",
    reference: curator,
    check: "Read guardian and allocator permissions. Track the largest market’s available liquidity because the same deposit asset may be spread across several exposures.",
  },
  "9summits": {
    action: "curate", venue: "an open Ethereum vault in the 9Summits Morpho profile",
    reference: "app.morpho.org/curator/9summits",
    check: "Read the named strategy’s allocation destinations and asset commitment. Compare the displayed withdrawal quote with the underlying market’s cash.",
  },
  "sharpbyte-capital": {
    action: "curate", venue: "SharpByte AUSD Tori Ecosystem in the Monad Morpho directory",
    reference: "app.morpho.org/vaults?chains=143",
    check: "Inspect the concentration of AUSD lending against Tori collateral and its quoted recovery liquidity. Save the corresponding price and caps.",
  },
  "mev-capital": {
    action: "curate", venue: "an open Ethereum vault in the MEV Capital Morpho profile",
    reference: "app.morpho.org/curator/mev-capital",
    check: "Check whether the position uses liquid-staking or wrapped collateral. Review oracle and collateral recovery terms before using the higher-yield alternative.",
  },
  "pangolins": {
    action: "curate", venue: "the Pangolins curator listing in Morpho and a public vault on Base",
    reference: curator,
    check: "Review the specific allocator and market caps, then note whether the withdrawal route requires any exposure unwind. Keep Base ETH set aside.",
  },
  "block-analitica": {
    action: "research", venue: "Block Analitica’s public curation disclosures and the matching Base lending vault",
    reference: "blockanalitica.com",
    check: "Confirm that the vault is still listed under this curator, names a deposit asset and has public market limits. Record the host’s token rewards separately.",
  },
  "anthias-labs": {
    action: "curate", venue: "the Anthias Labs vault listing in Morpho filtered to Base",
    reference: curator,
    check: "Check live cap notifications and which collateral accounts account for most utilization. Price a partial redemption before adding to a concentrated vault.",
  },
  "loopscale-lending": {
    action: "supply", venue: "an open USDC lending vault in Loopscale’s Solana Earn interface",
    reference: "docs.loopscale.com",
    check: "Inspect both lending deployment and liquid USDC. Match the quoted return with the vault’s current allocations and keep SOL in the wallet for account and network costs.",
  },
  "project-0": {
    action: "supply", venue: "Project 0’s Solana supply page for a supported asset such as hyloSOL",
    reference: "hylo.so/ecosystem",
    check: "Check the matched lending venue and verify how the position is represented in unified margin. Keep other borrow exposure out of the test wallet.",
  },
  "flux-finance": {
    action: "supply", venue: "the USDC market in Flux Finance on Ethereum",
    reference: "docs.fluxfinance.com",
    check: "Track available USDC and the supplied balance represented by the Flux receipt. Separate unrestricted lending from the eligibility rules for tokenized Treasury collateral.",
  },
  "marginfi-lending": {
    action: "supply", venue: "the USDC bank in marginfi’s Solana lend interface",
    reference: "docs.marginfi.com",
    check: "Inspect the bank’s utilization, cap and borrow terms. Keep a separate SOL fee balance and avoid enabling cross-position lending risk by borrowing in the test account.",
  },
  "vesu": {
    action: "supply", venue: "a liquid Starknet Vesu pool with the chosen stablecoin asset",
    reference: "docs.vesu.xyz",
    check: "Compare rates and collateral configurations pool by pool. Confirm that the pool receiving the deposit is the one whose utilization and withdrawal cash you recorded.",
  },
  "granite": {
    action: "supply", venue: "Granite’s USDCx market on Stacks",
    reference: "docs.granite.world",
    check: "Inspect loan demand from sBTC-backed positions and quote withdrawal in USDCx. Keep STX for fees and check the correct bridge route if moving funds off Stacks.",
  },
  "3jane-lending": {
    action: "research", access: "conditional", venue: "3Jane’s Ethereum lending documentation and its currently open products",
    reference: "3jane.xyz/pdf/whitepaper.pdf",
    check: "Check how the credit process uses borrower identity and scores. Read default and liquidity terms, and distinguish the USDC supplier route via USD3 from sUSD3 staking.",
  },
  "current": {
    action: "research", venue: "Current’s available Sui lending markets in its official interface",
    reference: "Current Sui market listing · verify venue",
    check: "Verify the package ID, custody model, published supply and withdraw pair and the underlying stablecoin type. Keep the route in research until both directions are visible.",
  },
  "native-credit-pool": {
    action: "research", access: "conditional", venue: "Native’s Credit Pool documentation and its current integration on Morph",
    reference: "native.org",
    check: "Read borrower mandate, accepted collateral and redemption rights in the exact pool. Compare a public deposit screen against any access restriction in the product terms.",
  },
  "fira": {
    action: "supply", venue: "the Ethereum lending view on Fira for the chosen loan denomination",
    reference: "docs.fira.money/getting-started/faq",
    check: "Compare floating vault APR with the yield and maturity of a fixed-rate position. Verify whether an early exit is a direct redemption or a secondary sale.",
  },
  "cian-yield-layer": {
    action: "vault", venue: "a listed CIAN Yield Layer vault on Ethereum for an asset already held",
    reference: "docs.cian.app/yieldlayer",
    check: "Read the looping and collateral policies in the selected strategy. Compare receipt NAV and queued liquidity when its lending spread contracts.",
  },
  "mellow-core": {
    action: "vault", venue: "an open Mellow Core Ethereum vault in the official vault directory",
    reference: "docs.mellow.finance",
    check: "Read the allocator, underlying adapters and withdrawal processed versus pending totals. Match asset and strategy versions before relying on older withdrawal instructions.",
  },
  "bitfi-basis": {
    action: "research", access: "conditional", venue: "BitFi’s bfBTC basis strategy and its current deployment listing",
    reference: "bitfi.one",
    check: "Verify the current BTC matching asset and check both custody and derivatives counterparties. Read mint and redemption times even if there is a faster quoted secondary exit.",
  },
  "arrakis-modular": {
    action: "research", venue: "the Arrakis Modular documentation and a matching public vault deployment on Ethereum",
    reference: "docs.arrakis.finance",
    check: "Check whether the vault is private or public, which LP module it uses and who manages range updates. Quote both entry assets and inspect total exit slippage.",
  },
  "ipor-fusion": {
    action: "vault", context: "existing-ecosystem", venue: "a public Fusion deposit vault from the IPOR Earn list on Base",
    reference: "ipor.io/docs/build-on-fusion",
    check: "Read the deployed vault’s fuses and linked protocols. Compare the allocator’s current limits with cash available for redemptions and reserve Base ETH.",
  },
  "avant-avusd": {
    action: "mint", venue: "Avant’s Avalanche avUSD and savUSD interface",
    reference: "docs.avantprotocol.com",
    check: "Read issuer mint rules and compare an avUSD exit with unwrapping savUSD first. Review the live liquidity of both tokens independently.",
  },
  "makina": {
    action: "vault", venue: "an open Makina machine for the desired loan asset on Ethereum",
    reference: "docs.makina.finance",
    check: "Check who manages the machine, how positions are accounted and whether redemptions settle asynchronously. Inspect the share price against per-strategy exposure.",
  },
  "noon": {
    action: "mint", venue: "Noon’s Ethereum USN and sUSN routes in the issuer interface",
    reference: "docs.noon.capital",
    check: "Verify the current collateral and return source. Compare the direct sUSN unstake quote with the liquidity of USN in the withdrawal asset you actually need.",
  },
  "aegis-yusd": {
    action: "mint", access: "conditional", venue: "Aegis’s YUSD and sYUSD issuer terms on Ethereum",
    reference: "docs.aegis.im",
    check: "Check mint access, the delta-neutral backing disclosures and current redemption terms, including the difference between unstaking sYUSD and exiting YUSD.",
  },
  "lulo": {
    action: "vault", venue: "the Protected stablecoin vault in Lulo’s Solana app",
    reference: "lulo.fi/protection",
    check: "Compare Protected and Boost pricing and the protection layer’s balance. Confirm the strategy can withdraw the supplied asset and keep SOL for fees.",
  },
  "hyperbeat-earn": {
    action: "vault", venue: "an open Hyperbeat Earn vault on HyperEVM for a supported asset",
    reference: "docs.hyperbeat.org",
    check: "Check whether withdrawal requires a message across Hyperliquid environments or a queue within the vault. Review native HYPE fee availability.",
  },
  "neutral-trade": {
    action: "research", access: "conditional", venue: "the named Neutral Trade strategy on Solana and its product factsheet",
    reference: "neutral.trade",
    check: "Identify the vault’s manager and hedging venues. Inspect return attribution, permissioning and the earliest payable redemption before considering a test.",
  },
  "hylo-protocol": {
    action: "mint", venue: "the hyUSD route in Hylo’s Solana app",
    reference: "docs.hylo.so/protocol-overview/hyUSD-%26-xSOL",
    check: "Review the protocol collateral ratio and the component liquid staking tokens. Keep the leveraged xSOL exposure separate from a hyUSD test.",
  },
  "boros": {
    action: "derivatives", context: "existing-ecosystem", venue: "the Pendle Boros interface on Arbitrum and a relevant funding-rate maturity",
    reference: "docs.pendle.finance/boros-dev",
    check: "Compare fixed versus realized funding in the reference market. Inspect collateral settlement and liquidation sensitivity and attribute Pendle exposure to its existing ecosystem.",
  },
  "exponent-yield-exchange": {
    action: "vault", venue: "an open Exponent fixed-rate principal token market on Solana",
    reference: "docs.exponent.finance",
    execute: "Compare the principal token and underlying asset using cash required per unit at maturity. Preview $25–100 and note expiry, exchange rate and fee. Choose a position independently of speculative yield tokens.",
    check: "Price exit at maturity versus a spot sale now and monitor underlying protocol exposure. Reserve SOL to sign the eventual redemption.",
    exit: "At maturity, preview principal token redemption to the stated underlying. Before maturity, check the executable bid and discount to your original entry.",
  },
  "d2-finance": {
    action: "research", access: "conditional", venue: "a D2 Finance vault factsheet for the live deployment on HyperEVM or Arbitrum",
    reference: "d2.finance",
    check: "Record mandate, dealer or venue scope and epoch cutoff. Check whether settlement follows NAV at the cutoff instead of the headline APY.",
  },
  "bitlayer-ybtc-family": {
    action: "research", context: "existing-ecosystem", venue: "Bitlayer’s official YBTC documentation and the exact chain version",
    reference: "docs.bitlayer.org",
    check: "Verify the BTC custody or settlement path, current token version and exit SLA. Check whether the quote is for YBTC or another distribution route.",
  },
  "nado-spot": {
    action: "swap", venue: "an available spot orderbook in Nado’s Ink app",
    reference: "docs.nado.xyz",
    check: "Compare quote spread and maker versus taker costs for the same pair. Verify deposits and withdrawals are credited on Ink and keep ETH available.",
    exit: "Cancel any open orders, preview a small withdrawal from the app and confirm the credited balance in the Ink wallet before using additional collateral.",
  },
  "extended-perps": {
    action: "derivatives", venue: "Extended’s supported Starknet account and a major perpetual orderbook",
    reference: "docs.extended.exchange",
    check: "Record maker and taker fees, venue funding and the maintenance margin for your paper position. Verify the actual collateral settlement chain.",
  },
  "decibel": {
    action: "derivatives", venue: "Decibel’s Aptos orderbook and its supported collateral deposit documentation",
    reference: "docs.decibel.trade",
    check: "Compare funding and price spread with expected trading fees. Keep Aptos fee assets separate from collateral and check current market rules before placing orders.",
  },
  "phoenix-perp": {
    action: "derivatives", venue: "the Phoenix perpetual screen on Solana, matched to the app’s program ID",
    reference: "phoenix.trade",
    check: "Check margin mode, order limits and funding in the perp product. Keep a separate record from trades in the Phoenix spot orderbook.",
  },
  "reya-perps": {
    action: "derivatives", venue: "Reya’s perp interface and Reya Network’s listed collateral entry route",
    reference: "docs.reya.xyz",
    check: "Review account-level margin, funding and balance available to withdraw. Price the bridge return route before opening any position.",
  },
  "byreal": {
    action: "swap", venue: "the Byreal spot swap interface on Solana",
    reference: "docs.byreal.io",
    check: "Check routes against a comparable Solana quote and record fee tier if considering CLMM liquidity. Price how much range movement would leave a test LP single-sided.",
  },
  "project-x": {
    action: "swap", venue: "Project X’s HyperEVM spot or pool interface for a supported pair",
    reference: "prjx.com",
    check: "Check pair addresses and fee tier. If inspecting an LP, locate the position range and test the net withdrawal quote in both assets.",
  },
  "manifest-trade": {
    action: "swap", venue: "a Manifest central limit orderbook market on Solana",
    reference: "docs.manifest.trade",
    check: "Compare spread and price depth for the pair you need. Read the balance location before and after a fill because venue funds and wallet funds differ.",
    exit: "Cancel any outstanding limit orders, withdraw the tested market balances and confirm the tokens landed in your Solana wallet.",
  },
  "xrpl-dex": {
    action: "swap", context: "infrastructure", venue: "a verified XRP Ledger orderbook for an asset with a trusted issuer",
    reference: "xrpl.org/docs/concepts/tokens/decentralized-exchange",
    check: "Check issuer and currency code, trading fees and XRP owner reserve. Account for limits on order execution and trust-line balance.",
    exit: "Cancel stale offers and price the return trade using the same issuer pair. Verify any remaining trust line before trying to release reserve XRP.",
  },
  "stellar-dex": {
    action: "swap", context: "infrastructure", venue: "a supported SDEX market in your Stellar wallet",
    reference: stellar,
    check: "Check issuer IDs, trust lines and orderbook depth. Leave XLM for operating fees and minimum balance, and track filled versus resting offers.",
    exit: "Cancel resting orders before checking settled balances. Quote the reverse route with the same Stellar asset codes and issuer accounts.",
  },
  "tempo-stablecoin-dex": {
    action: "swap", context: "infrastructure", venue: "a quoted stablecoin pair in Tempo’s native stablecoin DEX documentation",
    reference: "docs.tempo.xyz/protocol/exchange",
    check: "Compare fee assets, executable depth and stablecoin issuer identity. Record path and quote when testing a chain route without maintaining a live position.",
  },
  "syncswap": {
    action: "swap", venue: "a liquid SyncSwap spot route on zkSync Era",
    reference: "docs.syncswap.xyz",
    check: "Compare stable versus volatile pools for the same pair if available. Keep ETH on Era to exit and record the vault address if adding liquidity.",
  },
  "bulbaswap-v3": {
    action: "swap", venue: "an active BulbaSwap V3 pool or quote on Morph",
    reference: "bulbaswap.io",
    check: "Check the token origin, pool fee and whether a position would fall outside its tick range. Verify that the V3 deployment matches the current interface.",
  },
  "agni-finance": {
    action: "swap", venue: "Agni’s Mantle spot interface and its matching pool fee tier",
    reference: "docs.agni.finance",
    check: "Compare token routes and account for MNT network fees. For LP research, price the effect of reduced volume or a move out of range.",
  },
  "katana-dex": {
    action: "swap", context: "existing-ecosystem", venue: "the Katana DEX on Ronin, verified in the official Ronin wallet ecosystem",
    reference: "docs.roninchain.com/apps/katana",
    check: "Keep RON for gas and verify which chain assets the pair contains. Distinguish the Ronin DEX from products on other networks branded Katana.",
  },
  "felix-cdp": {
    action: "mint", venue: "the Felix feUSD CDP interface on HyperEVM",
    reference: "docs.usefelix.xyz",
    execute: "Preview a small feUSD position using an already-held supported collateral. Price the actual minimum debt, upfront fee, interest and liquidation buffer without signing until the position matches your budget.",
    check: "Watch collateral health, feUSD peg and redemption exposure. Keep HYPE for repayment and any withdrawal on HyperEVM.",
    exit: "Quote buying enough feUSD to repay debt and interest, then use the close-position flow to withdraw the collateral. Check the balance is settled before spending it.",
  },
  "bucket-protocol-v2": {
    action: "mint", venue: "Bucket’s current USDB mint interface on Sui",
    reference: "docs.bucketprotocol.io/introduction/what-is-usdb",
    execute: "Compare the PSM stablecoin mint with the overcollateralized CDP route. Price a small PSM mint only if the minimum, expected fee and reverse quote are visible.",
    check: "Track USDB peg, collateral backing and current PSM limits. Confirm the V2 deployment and treat legacy BUCK terms as a separate product.",
    exit: "Price returning USDB via the supported PSM or, for a live CDP, repay outstanding debt first. Reserve SUI fees for the entire settlement path.",
  },
  "bima-cdp": {
    action: "mint", access: "conditional", venue: "BIMA’s active USBD collateral and chain documentation",
    reference: "docs.bima.money",
    check: "Check accepted BTC representations, current minimum debt and collateral buffer. Track USBD exit liquidity separately from the return on staked sUSBD.",
    exit: "If you opened a CDP, source enough USBD to repay debt plus fees and confirm release of the original collateral before bridging out.",
  },
  "predict-fun": {
    action: "research", access: "conditional", venue: "a Predict.fun prediction market with published eligibility, rules and resolution source on BNB Chain",
    reference: "docs.predict.fun",
    check: "Read source, cutoff and dispute policy before using a paper quote. Separate the price paid, trading fees and resulting contingent payout when keeping records.",
    exit: "Compare the live exit bid with the final settlement path and wait for verified resolution to redeem any held winning shares.",
  },
  "polymarket-international": {
    action: "research", access: "conditional", venue: "Polymarket International’s official geographic rules and a Polygon market",
    reference: "help.polymarket.com/en/articles/13364250-does-polymarket-have-a-token",
    check: "Record its condition ID, official resolution source and challenge window with a paper quote. Check geographic eligibility and the distinction between pUSD collateral and launch speculation.",
    exit: "If already eligible and holding shares, compare a matched sale with waiting for resolution and settlement. Track any intermediary conversion back to the original funds.",
  },
  "rysk-v12": {
    action: "research", access: "conditional", venue: "Rysk’s current option product interface for the named HyperEVM deployment",
    reference: "docs.rysk.finance",
    check: "Record expiry, option direction, collateral and maximum loss. Compare the order quote with settlement scenarios before sizing and keep the live version distinct.",
  },
  "origami-finance": {
    action: "research", venue: "the specific Origami strategy factsheet for an Ethereum deployment",
    reference: "docs.origami.finance",
    check: "Document the lending facility and effective leverage. Stress the position using higher borrow rates and lower collateral before deciding whether the exit route fits.",
  },
  "privacy-pools-v1": {
    action: "research", access: "conditional", venue: "the Ethereum Privacy Pools deployment with current eligibility and separation rules",
    reference: "docs.privacypools.com",
    check: "Check the official association set and supported asset and read the published withdrawal timing. Use testnet examples for the workflow unless you have an eligible purpose.",
    exit: "Review the documented exit mechanism and applicable rules before committing capital. Store any needed withdrawal material securely and outside shared logs.",
  },
  "vfat.io": {
    action: "research", venue: "a pool in vfat’s Base interface with a documented underlying DEX and farm",
    reference: "docs.vfat.io",
    check: "Separate expected swap fee share from incentive emissions and custody in the underlying pool. Inspect tick range, harvest fees and the cost to rebalance.",
  },
  "defindex": {
    action: "vault", venue: "a publicly documented DeFindex vault for a verified Stellar asset",
    reference: "docs.defindex.io",
    check: "Read the Soroban strategy allocations and check the asset issuer, resource fees and amount available to withdraw. Keep XLM for fees and account reserves.",
  },
  "strata-markets": {
    action: "vault", venue: "the named Strata market and its senior and junior tranche terms on Ethereum",
    reference: "docs.strata.money",
    check: "Match the chosen receipt with its correct risk tranche. Compare available redemption liquidity under the junior loss waterfall and account for queue conditions.",
  },
  "anemoy-capital": {
    action: "research", access: "conditional", venue: "the Anemoy fund listing for the exact Ethereum class and share token",
    reference: "anemoy.io",
    check: "Check onboarding minimum, transfer permissions and redemption cutoffs. Compare NAV and administrator reporting dates so a stale mark does not look like smooth liquidity.",
  },
  "perena-vaults": {
    action: "vault", venue: "the official Perena Solana Vaults listing for a named stablecoin strategy",
    reference: "docs.perena.org",
    check: "Track strategy yield net of fees and distinguish a vault receipt from a Numéraire LP position. Check SOL fee reserves and expected withdrawal liquidity.",
  },
  "templar-lending": {
    action: "research", venue: "a Templar cross-chain lending market with a listed offer for the asset you hold",
    reference: "docs.templarfi.org",
    check: "Check where collateral and the borrowing asset settle separately and which wallet can withdraw on each side. Record the execution and liquidation conditions.",
  },
  "shift-defi": {
    action: "research", venue: "a Shift strategy with its Ethereum deployment and public vault terms",
    reference: "Shift DeFi strategy listing · verify deployment",
    check: "Track leverage and competing yield sources disclosed for the vault. Save the entry asset, share denomination and earliest exit before recording a candidate position.",
  },
  "stellar-amm": {
    action: "research", context: "infrastructure", venue: "a Stellar protocol liquidity pool for two issuer-verified assets",
    reference: stellar,
    budget: "$0 review · $25–100 + fees if funded",
    execute: "Preview a balanced two-asset deposit and the liquidity share received. Confirm the relevant trust lines, pool ID and XLM reserve before using any funds.",
    check: "Compare LP fees earned with inventory price change and test quoted depth for each withdrawal leg. Keep asset issuer identities in the record.",
    exit: "Preview a small liquidity removal, confirm both returned balances and compare the after-fee amounts with a simple hold.",
  },
};
