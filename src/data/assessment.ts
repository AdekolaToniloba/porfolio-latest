/** A made-up rider. The first question also appears on the homepage. */
export const questions = [
  {
    id: 'clients',
    text: 'Kunle rides dispatch. How many clients paid him last month?',
    options: ['Just one', 'Two or three', 'Four or more'],
  },
  {
    id: 'cushion',
    text: 'If his work stopped today, how long would his money last?',
    options: ['Less than a month', 'One to two months', 'Longer'],
  },
  {
    id: 'tools',
    text: 'If his bike broke down tomorrow, could he still work?',
    options: ['No', 'For a day or two', 'Yes, he has a spare'],
  },
] as const;
