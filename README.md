<p align="center">
  <a href="https://gokhanatar.github.io/oddeye/"><img src="site/img/banner.png" alt="ODDEYE, a white cat with one blue eye and one amber eye" width="100%"></a>
</p>

<h1 align="center">ODDEYE</h1>

<p align="center">
  <strong>Look at a token with both eyes.</strong><br>
  A free token check for people and AI agents. No wallet, no account, no API key.
</p>

<p align="center">
  <a href="https://github.com/gokhanatar/oddeye/actions/workflows/test.yml"><img src="https://github.com/gokhanatar/oddeye/actions/workflows/test.yml/badge.svg" alt="Test status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0b5b8c" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://gokhanatar.github.io/oddeye/"><strong>Open the check</strong></a> |
  <a href="https://gokhanatar.github.io/oddeye/game.html">Play Van Voyage</a> |
  <a href="https://gokhanatar.github.io/oddeye/whitepaper.html">Read the whitepaper</a>
</p>

> <!--status-->The ODDEYE token is **not launched yet**. Any token with this name today is not ours.<!--/status-->

## What it does

Paste a token address from Base, Ethereum or BNB Chain. You get three lists:

| List | What it tells you |
|---|---|
| **Blue eye** | Good signs: a test sale works, the tax is low, the pool has money and history |
| **Amber eye** | Risks: someone can print coins, stop trading, block a wallet or change the code |
| **Open questions** | What the check could not read. It never counts as a good sign |

This is a real result for USDC on Base, from December 24, 2026:

<img src="brand/check-usdc.png" alt="Result for USDC. Good signs: test buy and sell worked, no tax, large pool, 1,205 days old. Risks: the code can be replaced, new tokens can be created, transfers can be stopped, single wallets can be blocked." width="760">

A risk on the list is not an accusation. The company behind USDC uses these powers to follow the law. The check shows you who holds the keys, and you decide.

## Don't trust us. Check us.

| We say | Test it yourself |
|---|---|
| The check runs in your browser | Open the network tab of your browser. You see each request that the page sends |
| This site cannot touch your wallet | Search [`site/`](site) for a wallet connection. There is none, and no page asks for a signature or a secret phrase |
| We do not track you | There are no cookies, no analytics and no ads. The page loads no script from another site. Your browser remembers only your language and your game |
| The check does not favor our coin | The rules are in [`assess.js`](site/js/assess.js). They contain no exception for ODDEYE |
| The code works | [Every test run is public](https://github.com/gokhanatar/oddeye/actions) |

### The rules of the coin

ODDEYE will launch on Base through Clanker v5, a public launch platform.

**What nobody can do, not even the builder:** create more coins, pause sales, block your wallet, raise the tax, take out the launch liquidity, or replace the code of the coin.

**What the builder can do:** change the name, ticker, image and links, post announcements, choose who receives the project share, and trade in public like anyone else.

| Rule | Value |
|---|---|
| Supply | 1,000,000,000, fixed |
| Where it goes | All of it into the trading pool. No team coins, no presale |
| Tax | 1% to buy, 1% to sell. In the first 20 seconds it is higher, up to 99%, to stop bots |
| Where the 1% goes | 0.50% Clanker, 0.25% set aside to burn, 0.25% project |

Read the [launch rules in code](https://repo.sourcify.dev/8453/0x5e320ea6278107968c119942e57d876c5f922acc) and the [outside reviews of the launch contracts](https://github.com/clanker-devco/DOCS/blob/main/references/audits.md). Those reviews also list open findings. ODDEYE has no review of its own. The site lists [all risks, and what we did about each one](https://gokhanatar.github.io/oddeye/#roadmap).

We never send the first private message, and we never ask for a secret phrase. There is no presale and no private sale.

## For AI agents (MCP)

An agent can check a token before it acts. You need Node.js 20 or newer.

```sh
git clone https://github.com/gokhanatar/oddeye
cd oddeye && npm install
```

Then add this to the settings of an app that supports MCP servers:

```json
{ "mcpServers": { "oddeye": { "command": "node", "args": ["/full/path/to/oddeye/mcp/server.mjs"] } } }
```

The server has one read-only tool, `check_token`, with `chain` (`base`, `ethereum`, `bnb`) and `address`.

## Command line

```sh
node cli/scan.mjs base 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
```

The output is JSON. Exit code: `0` no risk found, `1` risk found, `2` the check failed.

## Van Voyage, the game

<a href="https://gokhanatar.github.io/oddeye/game.html"><img src="site/img/game.jpg" alt="Van Voyage: a cat flies over the roofs of a city" width="560"></a>

Pull the cat back with one finger, let go and watch. The game has no build step and no library. The same throw always gives the same flight, so a server can fly it again ([`sim.js`](site/js/game/sim.js)).

[`rewards/`](rewards) is an optional prize server for Cloudflare Workers. **It is off.** When it is on, the browser sends only the pull. The server draws the street and the coins, limits the throws and holds no wallet key. A person checks each claim before it is paid.

## How it is built

| Folder | Content |
|---|---|
| [`site/`](site) | The website in 45 languages. Plain HTML, CSS and JavaScript, no build step |
| [`site/js/scan.js`](site/js/scan.js) | The check. `sources.js` reads the data, `assess.js` decides |
| [`mcp/`](mcp), [`cli/`](cli) | The same check for agents and for the terminal |
| [`rewards/`](rewards) | The prize server of the game, off |
| [`test/`](test) | Tests for the check, the languages, the launch, the game and the prize server |

```sh
npm start          # site on localhost:8080
npm test           # all tests that work without internet
npm run test:live  # real tokens, needs internet
```

## Limits

- The check reads public data from network nodes, DexScreener, honeypot.is and GoPlus. Those services see the token address that you enter.
- It can miss new tricks. A clean result is not proof of safety, and nothing here is financial advice.
- No token on Base can be quantum-proof before the wallets and the network change. The site explains this, with a link to the plan of Base.

## Take part

- Found a token that the check reads wrong? [Tell us](https://github.com/gokhanatar/oddeye/issues/new/choose). This is the most useful report of all.
- Found a security problem? Use the [private report](SECURITY.md).
- Want to change the code or a translation? Read [CONTRIBUTING.md](CONTRIBUTING.md).

Built by one person at [Denix Studio](https://denix.studio). The code is open, so others can continue it.

Code: [MIT](LICENSE). Fonts: SIL Open Font License, see [`site/fonts/`](site/fonts). Changes: [CHANGELOG.md](CHANGELOG.md).
