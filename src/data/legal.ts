// Legal text as published on velnoradex.io (Terms and Privacy, last updated 5 December 2026).
export interface LegalDoc { updated: string; intro: string[]; sections: { title: string; items: string[] }[] }
export const LEGAL: Record<'terms' | 'privacy', LegalDoc> = {
  "terms": {
    "updated": "Last updated 5 December 2026",
    "intro": [
      "These terms are an agreement between you and VelnoraDex (\"we\", \"us\") for using velnoradex.io, its apps and the sites of our partners that run on VelnoraDex (together, the \"Service\"). By creating an account or using the Service you agree to them and to our Privacy Policy. If you don't agree, please don't use the Service."
    ],
    "sections": [
      {
        "title": "Who can use VelnoraDex",
        "items": [
          "You must be at least 18 years old, and of legal age where you live.",
          "You must not live in, or use the Service from, a country or region where it is restricted. We block restricted locations and may ask where you are. Using a VPN or other tools to get around these limits is not allowed.",
          "You are responsible for checking that prediction markets, leveraged trading and fantasy contests are legal for you where you live.",
          "You must not be on a sanctions list or acting for someone who is, and you must not use the Service for money laundering, fraud or any other unlawful purpose."
        ]
      },
      {
        "title": "Your account",
        "items": [
          "One account per person. You sign in with your wallet, which also confirms every withdrawal; accounts are never merged.",
          "Keep your sign-in methods safe. You are responsible for what happens in your account. Tell us at once if you think someone else has used it.",
          "Information you give us (such as your date of birth and country) must be true.",
          "We may ask you to verify your identity before deposits, withdrawals or prizes, and may limit your account until you do."
        ]
      },
      {
        "title": "Your VelnoraDex wallet and money",
        "items": [
          "Your account comes with a VelnoraDex wallet on the Polygon network. Balances are held in digital dollars (USDC and Polymarket USD). We run the secure service that signs transactions for your wallet when you ask it to.",
          "Deposit holds money you add and everything you win; you can withdraw it to your own wallet. Bonus money is promotional: it can be used only as shown in the app (for example, fantasy entry fees), cannot be withdrawn and may expire.",
          "Withdrawals are reviewed before they are sent and can take time. We may hold or refuse a withdrawal while we check for fraud, abuse or a legal requirement.",
          "Blockchain transactions cannot be reversed. Sending funds to a wrong address or network can mean losing them. Check addresses carefully."
        ]
      },
      {
        "title": "Prediction markets",
        "items": [
          "Prediction market orders are placed on Polymarket, an independent marketplace, through your VelnoraDex wallet. Prices are set by buyers and sellers, not by us. Markets settle by the rules and resolution sources shown on each market; we don't decide outcomes and are not responsible for how a market resolves. A position can lose its full cost."
        ]
      },
      {
        "title": "Perps (leveraged trading)",
        "items": [
          "Perps are leveraged contracts on the price of crypto, stocks, indices and commodities, traded on Polymarket Perps. Leverage multiplies gains and losses: prices can move fast and positions can be liquidated, losing the margin you put in. Only trade if you understand these risks."
        ]
      },
      {
        "title": "Fantasy contests",
        "items": [
          "Contests are won by skill in picking a team. Points come from players' real performances, from our sports data provider, as shown in each contest.",
          "Teams lock when the match starts. Entry fees, prize tables and rules are shown before you join. If a match is abandoned or a contest doesn't fill, entry fees are refunded as shown in the contest.",
          "Using several accounts, colluding or automating entries is not allowed."
        ]
      },
      {
        "title": "The VLX token, staking and rewards",
        "items": [
          "VLX is a token on Polygon. You buy it from your Deposit balance, from $1, at the market price shown; you can sell it on the market, where a 5% sale tax applies. Its price can fall as well as rise, and it may be hard to sell.",
          "Staking plans show a daily reward rate. That rate is a target, not a promise: rewards, referral income and pool shares are paid only from the rewards reserve, and never more than it holds. When the reserve is short, everyone is paid the same smaller share that day. Referral and level income need your own stake to be at least $100.",
          "Locked stakes can't be taken out before their lock ends. Everything leaving the token system is paid out over the period you choose, with a deduction of 20% (instant), 15% (10 days), 10% (20 days), 5% (30 days) or 0% (40 days); the rest is paid in equal daily parts over that period. A withdrawal request must be worth at least $10. A Pool 1 seat locks its VLX for 360 days; its Pool 1 reward can be withdrawn at any time.",
          "VLX is not a share, a deposit or an investment, and nothing on the Service is investment advice. Only buy what you can afford to lose."
        ]
      },
      {
        "title": "Referrals, rewards and partners",
        "items": [
          "Referral bonuses, commissions and ranks are paid by the rules shown in the app, which we may change for the future. Self-referrals, fake or duplicate accounts and other abuse make rewards void, and we may reverse them."
        ]
      },
      {
        "title": "Fees",
        "items": [
          "Fees for trades, perps and contests are shown before you confirm and explained on How it works. Network fees for your transactions are paid by VelnoraDex unless shown otherwise."
        ]
      },
      {
        "title": "Things you must not do",
        "items": [
          "Break the law, manipulate markets or contests, or exploit errors or bugs.",
          "Attack, overload, scrape or reverse-engineer the Service.",
          "Use another person's account, identity or payment method.",
          "We may suspend or close accounts that break these terms, and keep or reverse amounts gained through abuse, where the law allows."
        ]
      },
      {
        "title": "Risks and no advice",
        "items": [
          "Prices and odds are what the market is paying, not a forecast or a guarantee. Digital assets and smart contracts carry risks, including bugs, network outages and changes in law. Nothing on the Service is financial, investment, legal or tax advice. Only use money you can afford to lose."
        ]
      },
      {
        "title": "The Service is provided as is",
        "items": [
          "We work to keep the Service available and correct, but we provide it \"as is\" and can't promise it will always be available or free of errors. Some features rely on third parties (such as Polymarket, blockchain networks and data providers) that we don't control."
        ]
      },
      {
        "title": "Limits on our liability",
        "items": [
          "To the extent the law allows, we are not liable for indirect or consequential losses, lost profits, or losses caused by market movements, third-party services, blockchain networks or your own actions. Nothing in these terms limits liability that cannot be limited by law."
        ]
      },
      {
        "title": "Changes and ending",
        "items": [
          "We may update these terms. If a change matters, we will tell you in the app and may ask you to accept it again before you continue. You can stop using the Service at any time and withdraw your Deposit balance, subject to the checks above."
        ]
      },
      {
        "title": "Contact",
        "items": [
          "Questions about these terms: support@velnoradex.io."
        ]
      }
    ]
  },
  "privacy": {
    "updated": "Last updated 5 December 2026",
    "intro": [
      "This policy explains what information VelnoraDex (\"we\", \"us\") collects when you use velnoradex.io, its apps and partner sites, why we use it, and the choices you have. Read it with our Terms of Service."
    ],
    "sections": [
      {
        "title": "What we collect",
        "items": [
          "Account details: your display name, team name and referral code, and who referred you.",
          "Sign-in methods: your email address; wallet addresses you sign in with; your Google account ID and email if you use Google; your Telegram ID, name and username if you use Telegram.",
          "Optional details: date of birth and country of residence, used for age and country checks.",
          "Activity: deposits, withdrawals, trades, perps positions, fantasy teams and contests, DAO activity, bonuses and commissions.",
          "Device and usage: IP address, approximate location from it, browser and device type, and pages visited, used for security, restricted-country checks and improving the Service.",
          "Verification: if we must verify your identity, the documents and details you give for that check."
        ]
      },
      {
        "title": "Information on the blockchain",
        "items": [
          "Your VelnoraDex wallet and its transactions are on the Polygon network, which is public. Anyone can see wallet addresses, balances and transactions there, and we can't change or delete them. We don't publish your name or email on the blockchain."
        ]
      },
      {
        "title": "How we use it",
        "items": [
          "To create and run your account, wallet, trades, contests and DAO membership.",
          "To pay prizes, bonuses, commissions and withdrawals.",
          "To keep the Service safe: preventing fraud, abuse and duplicate accounts, and blocking restricted countries.",
          "To meet legal duties, such as verification, record-keeping and lawful requests.",
          "To send messages about your account (such as sign-in codes and alerts) and, where you allow it, news and offers.",
          "To understand how the Service is used and make it better."
        ]
      },
      {
        "title": "Who we share it with",
        "items": [
          "Polymarket, to place your prediction and perps orders from your wallet.",
          "Service providers who run parts of the Service for us: hosting, email delivery, sign-in (Google, Telegram, WalletConnect), analytics and identity checks. They may use your information only to provide their service.",
          "Your team: people in your referral team see your display name and a partly hidden email, and their teams' activity totals.",
          "Partner sites: if you join through a partner's site, that partner sees your account's activity on its site.",
          "Authorities, when the law requires it, or to protect people and the Service.",
          "We don't sell your personal information."
        ]
      },
      {
        "title": "Cookies and analytics",
        "items": [
          "We use cookies and similar storage to keep you signed in and remember your settings. With your permission where the law requires it, we also use Google Analytics and the Meta Pixel to measure visits and the results of our ads. You can change your choice at any time with Cookie settings at the bottom of every page."
        ]
      },
      {
        "title": "How long we keep it",
        "items": [
          "We keep your information while your account is open, and afterwards as long as needed for legal, tax, anti-fraud and dispute reasons. Blockchain records can't be deleted."
        ]
      },
      {
        "title": "Your choices and rights",
        "items": [
          "You can update your name and personal details on your Profile page.",
          "Depending on where you live, you may have the right to see, correct, delete or move your information, or to object to some uses. Contact us to ask; we may need to check it's you, and some information must be kept by law.",
          "You can opt out of marketing messages at any time."
        ]
      },
      {
        "title": "Security",
        "items": [
          "We protect your information with encryption, access controls and a separate secure service for wallet signing. No system is perfectly secure, so keep your sign-in methods safe and tell us if you see anything unusual."
        ]
      },
      {
        "title": "Transfers between countries",
        "items": [
          "Our servers and service providers may be in other countries than yours. Where we move information between countries, we take steps to protect it as this policy describes."
        ]
      },
      {
        "title": "Children",
        "items": [
          "The Service is only for people aged 18 or over. We don't knowingly collect information from anyone younger, and we close such accounts when we find them."
        ]
      },
      {
        "title": "Changes",
        "items": [
          "We may update this policy. If a change matters, we will tell you in the app before it takes effect."
        ]
      },
      {
        "title": "Contact",
        "items": [
          "Questions or requests about your information: support@velnoradex.io."
        ]
      }
    ]
  }
};
