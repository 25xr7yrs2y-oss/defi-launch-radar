import { routes, type Route, type Action } from "./farm-routes.ts";

export type FarmProtocol = {
  slug: string;
  name: string;
  category: string | null;
  chains: readonly string[];
  tvl_usd: number;
  gecko_id: string | null;
  symbol: string | null;
};

export type FarmPlan = {
  farm_steps: string[];
  mode: string;
  access: string;
  budget: string;
  cadence: string;
  reference: string;
  context: "standalone" | "existing-ecosystem" | "infrastructure";
};

export function selectProtocols<T extends FarmProtocol>(
  protocols: readonly T[], watchlist: readonly string[],
): T[] {
  const required = new Set(watchlist);
  return protocols.filter(protocol => required.has(protocol.slug) ||
    (Object.hasOwn(routes, protocol.slug) && protocol.gecko_id === null && protocol.symbol === null));
}

const labels: Record<Action, {
  mode: string; budget: string; cadence: string; action: string; review: string; exit: string
}> = {
  curate: {
    mode: "Curated vault", budget: "$25–100 + network fees", cadence: "10 min setup · 7 day review",
    action: "Preview a $25–100 deposit in the displayed underlying asset. Continue only if the cap is open, your wallet is eligible and the redeem quote covers a test exit. Record the shares minted and transaction hash.",
    review: "Review allocations after seven days.",
    exit: "Requote a small redemption from the same vault. Use its published queue if applicable and compare returned assets with the entry receipt, net of fees.",
  },
  supply: {
    mode: "Supply only", budget: "$20–75 + network fees", cadence: "10 min setup · 7 day review",
    action: "Preview $20–75 of the chosen market’s supply asset. Check available borrow liquidity and expected interest separately from incentive APR. If you proceed, keep the position unlevered and record the supply receipt.",
    review: "Review the supply position after seven days.",
    exit: "Preview a partial withdrawal before adding size. When utilization leaves insufficient cash, monitor available liquidity and keep the fee asset until the withdrawal clears.",
  },
  vault: {
    mode: "Vault allocation", budget: "$25–100 + network fees", cadence: "15 min setup · 7 day review",
    action: "Simulate a $25–100 deposit in the app’s required asset. Read the share quote, platform fees and minimum, then size only against the displayed withdrawal terms. Keep the receipt and share count.",
    review: "Check the next reported NAV and again after seven days.",
    exit: "Test the smallest permitted redemption and record the actual net output. When the product queues exits, keep the receipt until the claim settles.",
  },
  mint: {
    mode: "Mint & redeem", budget: "$25–100 + network fees", cadence: "15 min setup · 7 day review",
    action: "Estimate mint and reverse quotes for $25–100 face value. Check asset addresses and the wallet’s eligibility before signing any mint or acquisition. Save the quote and entry transaction.",
    review: "Check the receipt at settlement and revisit the product after seven days.",
    exit: "Test the supported redemption route or price a small secondary-market exit. Record fees, quote impact and any queued claim before increasing exposure.",
  },
  swap: {
    mode: "Spot route", budget: "$10–40 + network fees", cadence: "10 min setup · 7 day review",
    action: "Quote a $10–40 swap you already need. Display the minimum received and compare it with an alternative route after gas. Proceed only if price impact is acceptable and save the confirmed fill.",
    review: "Compare the confirmed fill with your quote immediately after trading.",
    exit: "Price the reverse route without signing. If the market also offers liquidity provision, audit its fee tier and liquidity distribution before considering any LP position.",
  },
  derivatives: {
    mode: "Execution review", budget: "$0 quote · fees if traded", cadence: "15 min review · monitor each funding interval",
    action: "Use the order preview to compare spread, funding and fees at the smallest allowed size. Prefer a paper quote. Proceed only if eligible and the hedge has a purpose beyond collecting volume.",
    review: "Reprice the paper trade at the next funding interval.",
    exit: "For a live position, price a reduce-only exit and withdraw spare collateral through the venue’s supported route. Verify open orders are cleared and keep the execution receipt.",
  },
  stake: {
    mode: "Stake or delegate", budget: "$0 review · gas if staked", cadence: "15 min review · exit may queue",
    action: "Read the validator or vault’s cap and unstake policy. Check the minimum and its value in dollars. If eligible, cap the test at an amount you can leave locked and retain the staking receipt.",
    review: "Set a reminder for the next epoch or lock milestone.",
    exit: "Record the first possible exit date. Submit the documented unstake request, then claim after the applicable epoch, maturity or timelock and confirm the final amount.",
  },
  research: {
    mode: "Research only", budget: "$0 · no transaction", cadence: "10 min review · weekly check",
    action: "Read the current eligibility and withdrawal terms without connecting a funded wallet. Save the dated product notice, eligible asset and earliest exit date or record access as unavailable.",
    review: "Use the initial review to record the following.",
    exit: "Revisit the same official listing in one week. Keep a zero-capital watch entry unless the exact venue publishes an eligible route, fee schedule and exit procedure.",
  },
};

const accessLabels: Record<NonNullable<Route["access"]>, string> = {
  public: "Public route",
  conditional: "Check eligibility",
  research: "Research only",
};

export function buildFarmPlan(protocol: FarmProtocol): FarmPlan {
  const route: Route = Object.hasOwn(routes, protocol.slug) ? routes[protocol.slug]! : {
    action: "research",
    venue: `the official ${protocol.name} listing on ${protocol.chains.join(" or ") || "the documented chain"}`,
    check: "Confirm the product identity, supported wallet and a published route back to your funding asset.",
    reference: "Snapshot identity only",
  };
  const { mode, budget, cadence, action, review, exit } = labels[route.action];
  return {
    mode,
    access: accessLabels[route.access ?? (route.action === "research" ? "research" : "public")],
    budget: route.budget ?? budget,
    cadence: route.cadence ?? cadence,
    reference: route.reference,
    context: route.context ?? "standalone",
    farm_steps: [
      `Find ${route.venue}. Allow ${route.setup ?? "5–10 min"} for contract, network and asset checks before approving anything.`,
      route.execute ?? action,
      `${review} ${route.check}`,
      route.exit ?? exit,
    ],
  };
}
