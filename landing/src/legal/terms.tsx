import { mount } from "../mount";
import { A, type Clause, Contact, LegalPage, List } from "./LegalPage";

const clauses: Clause[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>MacroStrategy is a hackathon project by @fi0rdi and @enltddd, built for the Long Tail hackathon (CoinGecko API × Superteam). These terms cover this website, the Android app and the servers behind them.</p>
        <p>By using MacroStrategy you accept these terms. If you do not agree, please do not use it.</p>
      </>
    ),
  },
  {
    id: "paper",
    title: "Paper trading only",
    body: (
      <>
        <p>A call is a prediction: long, short or wait. It does not buy, sell or hold anything. MacroStrategy never takes deposits, never holds your funds and pays no winnings or prizes for calls.</p>
        <p>Calls are sealed on Solana devnet, a test network. Devnet SOL, used for the network fee, has no monetary value. Do not send real funds to any address you see in MacroStrategy.</p>
        <p>The perps announced on the home page are not available. They are not part of these terms.</p>
      </>
    ),
  },
  {
    id: "advice",
    title: "Not financial advice",
    body: (
      <p>Nothing here is financial, investment, legal or tax advice, or an offer to buy or sell anything. That includes verdicts, scores, Weekend Oracle predictions, leaderboards and other people's calls. Past results do not predict future ones. What you do with real money is your own decision and your own risk.</p>
    ),
  },
  {
    id: "prices",
    title: "Prices and results",
    body: (
      <>
        <p>Prices come from the CoinGecko API. They can be late, wrong or missing, and tokenized stocks often trade in thin markets.</p>
        <List
          items={[
            "A call made in the app resolves one hour later, against the CoinGecko price point closest to that time.",
            "While the NYSE is closed, the price of a tokenized stock is a proxy. It is not the official price of the share.",
            "If no price is available, a call can resolve late or stay unresolved.",
          ]}
        />
        <p>Tokenized stocks are issued by third parties. MacroStrategy does not issue, sell or endorse them, and is not affiliated with the companies whose tickers it shows.</p>
      </>
    ),
  },
  {
    id: "wallet",
    title: "Your wallet",
    body: (
      <p>You connect your own wallet and you alone control it. Read what you sign, and keep your keys safe. We will never ask for your private key or seed phrase, and we cannot recover a lost wallet.</p>
    ),
  },
  {
    id: "public",
    title: "Calls are public and final",
    body: (
      <p>Once sealed, a call cannot be edited or withdrawn, and its devnet record cannot be deleted. Calls are shown publicly with your wallet address. The <A href="/privacy">privacy policy</A> explains what is stored.</p>
    ),
  },
  {
    id: "use",
    title: "Fair use",
    body: (
      <>
        <p>Please do not:</p>
        <List
          items={[
            "Break, overload or get around the limits of the app, the API or the website.",
            "Use a wallet that is not yours, or pretend to be someone else.",
            "Use MacroStrategy to mislead people or to break the law.",
          ]}
        />
        <p>We may block access that does any of this.</p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Other services",
    body: (
      <p>MacroStrategy depends on services we do not run, such as CoinGecko, Solana devnet, your wallet app and X. Their own terms apply, and we are not responsible for them.</p>
    ),
  },
  {
    id: "as-is",
    title: "No warranty",
    body: (
      <>
        <p>MacroStrategy is experimental and provided as is, with no warranty of any kind. It can have bugs, go offline, lose data or shut down at any time, and devnet itself can be reset.</p>
        <p>As far as the law allows, the people who build MacroStrategy are not liable for losses that come from using it or from relying on what it shows. Nothing here limits rights that the law does not let you give up.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: <p>We may update these terms. The date at the top shows the latest version, and using MacroStrategy after a change means you accept it. Questions? Write to <Contact /> on X.</p>,
  },
];

mount(
  <LegalPage
    title="Terms and Conditions"
    updated={{ iso: "2026-12-10", label: "December 10, 2026" }}
    summary="MacroStrategy is a paper trading game on Solana devnet. No real funds, no financial advice, no guarantees."
    clauses={clauses}
  />,
);
