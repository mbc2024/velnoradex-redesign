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
     "Using se"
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
     "Depending on where you live, you may have the right to see, correct, delete or move your information, or to object to some uses. Contact us to ask; we may need to ch"
    ]
   }
  ]
 }
};
