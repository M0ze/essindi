// Essindi pattern registry — the inventory.
// These are script SHAPES, not accusations. Real messages vary; the flags are what matter.

export const REGISTRY = [
  {
    id: "otp-request",
    name: "The code we just sent you",
    vector: "SMS / WhatsApp / phone call",
    severity: "high",
    example:
      "Hello, this is MTN. We detected a login from a new phone. Reply with the 6-digit code we just sent you to keep your line active.",
    flags: [
      "Asks for an OTP or PIN in the message, a reply, or a call-back",
      "Uses a real brand name to borrow trust",
      "Frames it as protecting your account or line",
      "Arrives out of nowhere — you did not ask to log in",
    ],
    action:
      "Never share a code. A real telco or bank already knows your identity; it does not need the code from you. Log in through the official app or dial the official code, and call the number on your SIM if you are worried.",
  },
  {
    id: "sim-swap-urgent",
    name: "Your SIM will be deactivated",
    vector: "SMS / WhatsApp",
    severity: "high",
    example:
      "URGENT: Your SIM will be deactivated in 2 hours. Verify your line here: http://mtn-verify.example.com or call 0770 000 000.",
    flags: [
      "Short deadline plus fear of losing the line",
      "Link with a lookalike brand name",
      "Phone number given inside the message (never verify via that number)",
      "You did not request any SIM change",
    ],
    action:
      "Do not tap the link and do not call the number in the message. Dial your official USSD code, open the official app, or visit a service point. If you think your line is really at risk, your provider will tell you through your app or a verified channel.",
  },
  {
    id: "wrong-transfer",
    name: "Wrong transfer — send it back",
    vector: "SMS / WhatsApp / mobile money",
    severity: "high",
    example:
      "You received UGX 500,000 from a customer by mistake. Please send it back to 0770 000 000 before the transfer is reversed and you are held liable.",
    flags: [
      "Money arrived that you did not expect",
      "Tells you to forward it to a different number",
      "Threatens that you will be liable for a reversal",
      "Asks you to move money before confirming with the sender",
    ],
    action:
      "Do not send anything back. Contact the sender directly on a number you already had, and tell your mobile money provider. This is a known scam: people are made to send their own money and then the first transfer is reversed, leaving them out of pocket.",
  },
  {
    id: "guaranteed-return",
    name: "Double your money",
    vector: "WhatsApp / social media",
    severity: "high",
    example:
      "I can double your money in 24 hours. Send UGX 20,000 and I will return double. Only 3 spots left, act now.",
    flags: [
      "Guaranteed return with no real risk",
      "Short, unverifiable timeline",
      "Asks you to send money to a person or number",
      "Artificial scarcity and urgency",
      "You were not looking for an investment",
    ],
    action:
      "Walk away. No legitimate investment guarantees a double or fixed high return. Block the number, report the account, and warn the groups you are in. If you already sent money, report it and try to trace the number immediately.",
  },
  {
    id: "loan-app-contacts",
    name: "Loan app that will contact your family",
    vector: "App / WhatsApp",
    severity: "high",
    example:
      "Your loan application is approved. Send your ID, a selfie and the numbers of your references. Late payment means we will call your employer and family.",
    flags: [
      "Asks for your contacts or references",
      "Threatens to contact family, employer or friends",
      "Pressure to complete fast",
      "Often asks for an upfront fee before 'disbursing'",
    ],
    action:
      "Check that a lender is licensed and registered in Uganda before sending ID or contacts. Do not hand over your contact list — that is the lever they use to harass you. If an app already has your contacts, uninstall it and tell your contacts to expect suspicious messages from them.",
  },
  {
    id: "job-fee",
    name: "You got the job — pay the fee",
    vector: "WhatsApp / email / SMS",
    severity: "high",
    example:
      "Congratulations, you have been selected for a position. Pay a UGX 50,000 activation/training fee to this number to confirm your placement.",
    flags: [
      "Unsolicited job offer",
      "You must pay to start or to activate the job",
      "Payment to a personal mobile money number",
      "Urgency and a fake offer of employment",
    ],
    action:
      "Legitimate employers do not charge you to start work. Verify the company independently using a contact from its official website, not the message. Never pay to receive a job.",
  },
  {
    id: "police-fine",
    name: "Fake police or security fine",
    vector: "Phone call / SMS / WhatsApp",
    severity: "high",
    example:
      "This is the police. Your phone number was used in a fraud. Pay the fine immediately to this number to avoid arrest.",
    flags: [
      "Impersonates an authority",
      "Threatens arrest or legal action",
      "Demands payment to a mobile money number",
      "Creates panic so you do not verify",
    ],
    action:
      "Hang up. Call the police on an official number from a directory or your own search, not the one you were given. No real officer will demand an immediate fine by mobile money on an unsolicited call.",
  },
  {
    id: "prize-release-fee",
    name: "You won — pay the release fee",
    vector: "SMS / WhatsApp / call",
    severity: "high",
    example:
      "Congratulations! You have won UGX 2,000,000 in our promotion. To release your prize, pay a small clearance fee of UGX 20,000.",
    flags: [
      "A prize you do not remember entering",
      "You must pay before receiving",
      "Vague sender and sponsor",
      "Urgency to act before the prize is given to someone else",
    ],
    action:
      "If you did not enter, it is a scam. No legitimate prize requires you to pay first, and real lotteries do not ask for personal money to release a win. Ignore and report.",
  },
  {
    id: "family-emergency",
    name: "Relative in trouble, new number",
    vector: "WhatsApp",
    severity: "mid",
    example:
      "It is me, my phone broke, I lost my mother's number. Please send UGX 150,000 urgently to this number. Do not tell mum and dad yet.",
    flags: [
      "New or changed number",
      "Emergency plus secrecy",
      "Asks for money quickly",
      "Asks you not to tell other family members",
    ],
    action:
      "Call the person on the number you already have and confirm. Agree a family code word for money requests. Scammers guess relationships and rush you so you do not verify.",
  },
  {
    id: "marketplace-agent",
    name: "The agent will hold your goods",
    vector: "WhatsApp / marketplace chat",
    severity: "mid",
    example:
      "I got your message about the phone. I have accepted your payment. Send the release fee to this agent and I will ship it today.",
    flags: [
      "A third party claims to control the delivery",
      "Extra fee to release goods or complete the order",
      "Pressure to move off the platform",
      "Links to a lookalike site",
    ],
    action:
      "Use the platform's official checkout and the seller's account on that platform. Do not pay an 'agent' outside it, and do not click links from the chat. If the platform has a buyer protection, use it.",
  },
  {
    id: "premium-subscription",
    name: "You have been subscribed",
    vector: "SMS / USSD",
    severity: "low",
    example:
      "You have been subscribed to a weekly service. UGX 1,000 will be deducted. Reply STOP to cancel.",
    flags: [
      "Charge you did not agree to",
      "Asks you to reply",
      "No clear service name",
    ],
    action:
      "Check the charge with your telco and ask for the itemised record. Reply STOP if that is the stated mechanism, then dispute the charge if you did not subscribe.",
  },
  {
    id: "recovery-scam",
    name: "We can get your money back",
    vector: "WhatsApp / call / social media",
    severity: "high",
    example:
      "We can recover the money they took from you. Pay a small fee upfront and we will send it back. We have done this before for people in your area.",
    flags: [
      "Targets people who already lost money",
      "Upfront fee before any recovery",
      "Claims special ability or insider access",
      "Creates false hope and urgency",
    ],
    action:
      "No legitimate service charges upfront to recover funds. Report the original loss to your provider and the police, and block the recovery 'offers'. The recovery scam usually targets the same victims twice.",
  },
];

export const EXAMPLES = [
  {
    label: "SIM deactivated",
    text:
      "URGENT: Your SIM will be deactivated in 2 hours. Verify your line here: http://mtn-verify.example.com or call 0770 000 000.",
  },
  {
    label: "OTP request",
    text:
      "Hello, this is MTN. We detected a login from a new phone. Reply with the 6-digit code we just sent you to keep your line active.",
  },
  {
    label: "Wrong transfer",
    text:
      "You received UGX 500,000 from a customer by mistake. Please send it back to 0770 000 000 before the transfer is reversed and you are held liable.",
  },
  {
    label: "Prize fee",
    text:
      "Congratulations! You have won UGX 2,000,000 in our promotion. To release your prize, pay a small clearance fee of UGX 20,000.",
  },
  {
    label: "Doubling offer",
    text:
      "I can double your money in 24 hours. Send UGX 20,000 and I will return double. Only 3 spots left, act now.",
  },
  {
    label: "Fairly normal",
    text:
      "Meeting moved to 4pm at the shop. I will bring the stock list. See you there.",
  },
];