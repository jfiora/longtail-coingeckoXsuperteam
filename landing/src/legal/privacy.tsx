import { mount } from "../mount";
import { A, type Clause, Contact, LegalPage, List } from "./LegalPage";

// Every statement here describes what the code does (landing/, mobile/, api-rs/src/social.rs). Keep them in step.
const clauses: Clause[] = [
  {
    id: "who",
    title: "Who this covers",
    body: (
      <p>MacroStrategy is a hackathon project by @fi0rdi and @enltddd, built for the Long Tail hackathon (CoinGecko API × Superteam). This policy covers this website, the Android app and the servers behind them. For anything about your data, write to <Contact /> on X.</p>
    ),
  },
  {
    id: "website",
    title: "This website",
    body: (
      <>
        <p>There are no accounts, forms, cookies, ads or analytics here. The fonts are served from this site.</p>
        <p>The scoreboard on the home page loads from our public API. As with any website, the servers that deliver the page and that API receive your IP address and basic browser details with each request.</p>
      </>
    ),
  },
  {
    id: "phone",
    title: "What stays on your phone",
    body: (
      <>
        <p>The app saves this on your device so it works between sessions:</p>
        <List items={["The assets you pinned.", "The ids of the calls you made, filed under your wallet address.", "Your wallet connection and network setting.", "A copy of recent market data, ignored after seven days."]} />
        <p>Clearing the app's data or uninstalling the app removes it.</p>
      </>
    ),
  },
  {
    id: "server",
    title: "What our server stores",
    body: (
      <>
        <p>You can look at the market without a wallet. If you connect one and use these features, our server stores:</p>
        <List
          items={[
            <><strong className="text-ink">When you make a call:</strong> your public wallet address, the asset, long, short or wait, the price, the times, the Solana transaction and the result. It also keeps the one-time code that stops a signature from being used twice.</>,
            <><strong className="text-ink">When you turn on alerts:</strong> your public wallet address, a push notification token for your device, and the assets you pinned.</>,
          ]}
        />
        <p>We use your IP address, held in memory, to limit how many requests one visitor can send. We do not save it with your calls.</p>
        <p>We never ask for your name, email, phone number, private key or seed phrase. Signing happens inside your wallet app.</p>
      </>
    ),
  },
  {
    id: "public",
    title: "What is public",
    body: (
      <>
        <p><strong className="text-ink">Your calls are public.</strong> Anyone who has your wallet address can look up your calls, open ones included. Resolved calls also appear, with that address, in the public feed and the leaderboard.</p>
        <p>Each call also writes a memo to Solana devnet, signed by your wallet. The memo holds a fingerprint (a hash) of the call, and the transaction shows your wallet address. If that address can be linked to you, so can your calls. Use a separate wallet if you do not want that.</p>
      </>
    ),
  },
  {
    id: "others",
    title: "Services we rely on",
    body: (
      <>
        <p>We do not sell your data. These services handle some of it so MacroStrategy can work, under their own policies:</p>
        <List
          items={[
            "Hosting providers run this website, our API and our database.",
            "Solana devnet nodes receive your transactions and lookups.",
            "Your wallet app signs messages and transactions.",
            "Expo and Google deliver push alerts, if you turn them on.",
          ]}
        />
        <p>Prices come from CoinGecko. Our servers ask for them, so CoinGecko does not receive your wallet address from us. Links to X and Solana Explorer open sites we do not run.</p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    body: (
      <List
        items={[
          "Use the app without connecting a wallet.",
          "Turn off notifications for the app in your Android settings.",
          "Unpin an asset to stop following it.",
          <>Ask <Contact /> what we hold about your wallet address, or ask us to delete it. We may ask you to show that the wallet is yours. Never send us your private key or seed phrase.</>,
        ]}
      />
    ),
  },
  {
    id: "retention",
    title: "How long data is kept",
    body: (
      <>
        <p>Calls and alert settings have no automatic expiry: they stay in our database until they are deleted or the project ends.</p>
        <p>What is written to Solana devnet is outside our control. We cannot edit or delete it.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes",
    body: <p>If what we do with data changes, we will update this page and the date at the top. See also the <A href="/terms">terms and conditions</A>.</p>,
  },
];

mount(
  <LegalPage
    title="Privacy Policy"
    updated={{ iso: "2026-12-10", label: "December 10, 2026" }}
    summary="No accounts, no ads, no tracking. If you connect a wallet and make a call, that call and your public wallet address are public."
    clauses={clauses}
  />,
);
