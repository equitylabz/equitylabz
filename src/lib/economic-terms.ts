export const TERMS = [
  {
    term: "Index fund (ETF)",
    meaning:
      "A fund that holds every company in an index, like the ASX 200, so one purchase spreads your money across many businesses.",
    question: "Why might owning 200 companies be less risky than owning one?",
  },
  {
    term: "Dividend",
    meaning: "A share of a company's profit paid to the people who own its shares.",
    question:
      "Would you rather a company pay you dividends now or reinvest its profits to grow? Why?",
  },
  {
    term: "Diversification",
    meaning:
      "Spreading your money across different companies and sectors so one bad result doesn't sink you.",
    question: "If your whole portfolio was one mining company, what could go wrong?",
  },
  {
    term: "Interest rate",
    meaning:
      "The price of borrowing money. The Reserve Bank sets the cash rate, which flows through to loans and savings.",
    question: "Who wins and who loses when interest rates go up?",
  },
  {
    term: "Compounding",
    meaning: "Earning returns on your past returns, so growth snowballs over time.",
    question: "Why does starting to invest at 16 instead of 26 make such a big difference?",
  },
  {
    term: "Volume",
    meaning:
      "How many shares changed hands in a day. High volume means lots of people took part in the move.",
    question: "Is a price rise on very low volume as convincing as one on high volume?",
  },
  {
    term: "Sector",
    meaning:
      "A group of companies in the same kind of business, such as banks, miners or healthcare.",
    question: "Which ASX sector do you think matters most to Australia's economy?",
  },
];

/** Same term for everyone on a given day. */
export function termForDate(date: Date) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return TERMS[((day % TERMS.length) + TERMS.length) % TERMS.length] ?? TERMS[0];
}
