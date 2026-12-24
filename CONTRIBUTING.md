# Contributing

Thank you for your help. Small, clear changes are the easiest to accept.

## Report a wrong result

Open an issue with the network, the token address, what the check showed and what is true. A link to the contract code helps.

A security problem goes to the [private report](SECURITY.md), not to a public issue.

## Change the code

1. Fork the repository and make a branch.
2. Run `npm install` and `npm start`. The site opens on `localhost:8080`.
3. Make the change and add a test for new logic.
4. Run `npm test`. For a change in the check, also run `npm run test:live`.
5. Open a pull request. Say what changed and how you tested it.

## Rules that we do not break

- When data cannot be read, the result is an open question. It is never a good sign.
- The check treats every token the same. There is no exception for ODDEYE.
- The site never connects a wallet and never asks for a signature or a secret phrase.
- No trackers, no analytics, no scripts from other sites.
- No price promises.
- Do not use `innerHTML`. The security policy of the page blocks it.

## Translations

The texts are in `site/locales/`, one file for each of the 45 languages. Nobody whose first language is one of the others has reviewed all of them yet, so a correction from you is welcome. A new text needs the same key in every file. `npm test` finds a missing key.

## Payment

There is no payment and no token reward for contributions. Anyone who offers you one in our name is not us.
