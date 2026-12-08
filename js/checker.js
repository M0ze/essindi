// Rule-based red flag detection. Deliberate, explainable and testable.
// It is a helper that points at the tells. It is not a verdict from a bank.

const RULES = [
  {
    id: "otp-request",
    label: "Asks you to send a code, PIN or password",
    weight: 4,
    test: (t) =>
      /\b(otp|one[\s-]?time\s?(code|password)|verification\s?code|security\s?code|passcode|\bcode\b|\bpin\b|\bpassword\b)\b/.test(t) &&
      /\b(send|share|reply|give|type|copy|pass\s+it|send\s+it|tell\s+us)\b/.test(t),
  },
  {
    id: "account-threat",
    label: "Threatens to close, block or freeze your account or line",
    weight: 3,
    test: (t) =>
      /(account\s+(will\s+be\s+)?(closed|blocked|suspended|deactivated)|deactivate\s+your\s+(line|account)|close\s+your\s+account|freeze\s+your\s+(account|line)|your\s+line\s+will\s+be\s+)?/.test(t) &&
      /(closed|blocked|suspended|deactivated|freeze)/.test(t),
  },
  {
    id: "deadline",
    label: 'Manufactured urgency (hours, "now", last chance)',
    weight: 2,
    test: (t) =>
      /(within\s?\d+\s?(min|minute|hour)|\bin\s+\d+\s+(min|minute|hour)\b|immediately|urgent|right\s+now|act\s+now|last\s+chance|before\s+(it'?s\s+)?too\s+late|today\s+only|expires?\s+in)/.test(t),
  },
  {
    id: "wrong-transfer",
    label: "Wrong transfer / refund / send-it-back story",
    weight: 3,
    test: (t) =>
      /(wrong\s+transfer|accidental\s+transfer|overpayment|send\s+(it\s+)?back|reverse\s+(the\s+)?(payment|transfer)|return\s+the\s+money)/.test(t),
  },
  {
    id: "mule-liability",
    label: "You were made to look liable for money you did not send",
    weight: 4,
    test: (t) =>
      /(you\s+received[^.]{0,80}\bby\s+mistake|held\s+liable|before\s+the\s+(transfer|payment)\s+is\s+reversed|reverse\s+the\s+(payment|transfer)|send\s+it\s+back\s+before)/.test(t),
  },
  {
    id: "fee-to-release",
    label: "You must pay to release, activate or confirm something",
    weight: 3,
    test: (t) =>
      /(pay\s+(a\s+)?(small\s+)?(fee|cost|deposit)\s+(to\s+)?(release|activate|confirm|unlock|receive)|release\s+fee|activation\s+fee|clearance\s+fee|processing\s+fee|refundable\s+deposit)/.test(t),
  },
  {
    id: "prize",
    label: "A prize or reward you did not enter for",
    weight: 3,
    test: (t) =>
      /(you\s+(have\s+)?won|lottery|jackpot|inheritance|claim\s+your\s+(prize|reward)|you\s+have\s+been\s+selected\s+to\s+receive)/.test(t),
  },
  {
    id: "guaranteed-return",
    label: "Promises guaranteed or doubled money",
    weight: 4,
    test: (t) =>
      /(double\s+(your|it|my)|guaranteed\s+(profit|return|income)|triple\s+your|risk[\s-]?free|airtime\s+investment|multiply\s+your|100\s+%)/.test(t),
  },
  {
    id: "loan-contacts",
    label: "Loan story that threatens to contact your contacts or employer",
    weight: 3,
    test: (t) =>
      /(loan\s?app|collateral|we\s+(will\s+)?(call|contact|harass)\s+(your\s+)?(contacts|friends|family|employer)|your\s+contacts\s+and\s+family)/.test(t),
  },
  {
    id: "authority-threat",
    label: "Impersonates police, security or an authority with a threat",
    weight: 3,
    test: (t) =>
      /\b(police|inspector|security\s+officer|prison|prosecutor)\b/.test(t) &&
      /(fine|arrest|indict|investigation|case\s+number|legal\s+action|report\s+you)/.test(t),
  },
  {
    id: "brand-impersonation",
    label: "Uses a real brand name to look official",
    weight: 2,
    test: (t) =>
      /\b(mtn|airtel|utl|stanbic|barclays|standard\s+bank|liberty\s+bank|nbc|umeme|nwsc|carspost|postal\s+court|consultant|hr\s+(department|team)|salary)\b/.test(t) &&
      /(verify|confirm|account|secure|login|otp|pin|link|help|service)/.test(t),
  },
  {
    id: "link",
    label: "Contains a link",
    weight: 2,
    test: (t) => /https?:\/\/|www\.|\bt\.me\/\S+/.test(t),
  },
  {
    id: "link-plus-deadline",
    label: "Link plus a countdown — the classic delivery combo",
    weight: 3,
    test: (t) =>
      /https?:\/\/|www\./.test(t) &&
      /(within\s?\d+\s?(min|minute|hour)|immediately|right\s+now|act\s+now|last\s+chance)/.test(t),
  },
  {
    id: "secrecy",
    label: "Asks you to keep it secret from family or colleagues",
    weight: 2,
    test: (t) =>
      /(don'?t\s+tell\s+(anyone|anybody|your\s+(mom|mother|dad|father|family))|keep\s+it\s+secret|only\s+i\s+should\s+know|not\s+tell\s+(mum|dad|your\s+wife|your\s+husband))/.test(t),
  },
  {
    id: "recovery",
    label: "Offers to recover money you already lost",
    weight: 4,
    test: (t) =>
      /(recover\s+(your\s+)?(money|funds|funds)|get\s+(your\s+)?money\s+back|recovery\s+service|we\s+can\s+(get|help)\s+you\s+(get\s+)?back|hacker\s+(can\s+)?(help|get))/.test(t),
  },
  {
    id: "premium-sub",
    label: "Tells you about a subscription charge you did not agree to",
    weight: 2,
    test: (t) =>
      /(you\s+have\s+been\s+subscribed|subscription\s+confirm|weekly\s+charge|reply\s+stop\s+to\s+cancel)/.test(t),
  },
  {
    id: "money-urgency",
    label: "Combines money with pressure",
    weight: 2,
    test: (t) =>
      /(send\s+(us|me)\s+ugx|transfer\s+(us|me)|mobile\s+money|wallet|airtime)\b/.test(t) &&
      /(urgent|immediately|right\s+now|before\s+(it'?s\s+)?too\s+late|act\s+now)/.test(t),
  },
];

export function checkMessage(raw) {
  const text = (raw || "").trim();
  const lower = text.toLowerCase();

  const hits = RULES.filter((r) => {
    try {
      return r.test(lower);
    } catch (e) {
      return false;
    }
  }).map((r) => ({ id: r.id, label: r.label, weight: r.weight }));

  const score = hits.reduce((sum, h) => sum + h.weight, 0);
  const links = (text.match(/https?:\/\/\S+|www\.\S+/g) || []).length;
  const phones = (text.match(/(?:\+?256|0)[\s\-]?7[\s\-]?\d{2}[\s\-]?\d{3}[\s\-]?\d{3}/g) || []).length;

  let verdict, level, headline;
  if (score >= 8) {
    level = "high";
    headline = "High confidence scam";
  } else if (score >= 4) {
    level = "mid";
    headline = "Likely a scam";
  } else if (score >= 1) {
    level = "low";
    headline = "Worth a second look";
  } else {
    level = "clear";
    headline = "No clear scam signal";
  }

  const actions = [];
  if (score >= 4) {
    actions.push("Do not click links, call numbers in the message, send codes, or send money.");
    actions.push("Hang up and call your bank or telco on the official number from your SIM card or app.");
  } else if (score >= 1) {
    actions.push("Do not act yet. Verify the person or the offer through a channel you already trust.");
  } else {
    actions.push("Nothing looked like a scam pattern. That is not proof — scammers change the words all the time.");
  }
  if (links > 0) actions.push("Links are how most of these reach you. Type the official address yourself instead.");
  if (phones > 0) actions.push("Numbers in a message are not proof of who is on the other side.");

  return {
    text,
    score,
    hits,
    verdict: { level, headline, score },
    links,
    phones,
    actions,
    disclaimer:
      "This is a rule-based helper, not a bank, telco or police. It can miss things and it can be wrong. When money is at risk, treat it as real and verify.",
  };
}