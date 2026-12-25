// Ideas to add with one tap. [name, picture, coin, kind, more]
globalThis.Ideas = {
  tasks: [
    ['Every day', [
      ['Make the bed', 'bed', 'bronze', 'daily', { part: 0, mini: 'Pull the duvet flat' }], ['Go outside for 10 minutes', 'sun', 'bronze', 'daily', { part: 1, mini: 'Stand at the open door' }],
      ['Write down tomorrow\'s first job', 'list', 'bronze', 'daily', { part: 1, mini: 'One word' }], ['Clear the desk', 'coffee', 'bronze', 'daily', { part: 1, mini: 'Just the cups' }],
      ['Lunch away from the desk', 'plate', 'bronze', 'daily', { part: 1 }], ['Ask at home what needs doing', 'home', 'silver', 'daily', { part: 1, mini: 'Just ask' }],
    ]],
    ['Home jobs', [
      ['Take out the bins', 'bin', 'bronze', 'job', { every: 7, mins: 10 }], ['Do the food shop', 'bag', 'silver', 'job', { every: 7, mins: 60 }], ['Fold and put away clothes', 'shirt', 'silver', 'job', { every: 7, mins: 20 }],
      ['Mop the floors', 'drop', 'silver', 'job', { every: 14, mins: 30 }], ['Wash the towels', 'bath', 'bronze', 'job', { every: 14, mins: 10 }], ['Sort one drawer', 'list', 'silver', 'job', { every: 30, mins: 30 }],
      ['Put money into savings', 'coins', 'silver', 'job', { every: 30, mins: 5 }], ['Check subscriptions', 'doc', 'silver', 'job', { every: 60, mins: 20 }],
    ]],
    ['Times a week', [
      ['Money check', 'coins', 'silver', 'goal', { week: 1 }], ['Plan the week', 'list', 'silver', 'goal', { week: 1 }], ['Do the thing you keep putting off', 'cup', 'gold', 'goal', { week: 1 }],
      ['Call or visit someone', 'phone', 'bronze', 'goal', { week: 1 }], ['Learn something for the future', 'star', 'silver', 'goal', { week: 2 }],
    ]],
    ['Just once', [
      ['Book a dentist check-up', 'tooth', 'gold', 'once', {}], ['Check dates on ID and passport', 'doc', 'silver', 'once', {}], ['Put important papers in one folder', 'doc', 'gold', 'once', {}],
      ['Back up phone and photos', 'phone', 'silver', 'once', {}], ['Update your CV', 'pen', 'gold', 'once', {}], ['Learn what the house costs', 'home', 'gold', 'once', {}], ['Finish the book', 'book', 'gold', 'once', {}],
    ]],
  ],
  // [name, euros, points]
  rewards: [['You pick tonight\'s film', 0, 50], ['One hour of nothing', 0, 100], ['Trophy hunting all morning', 0, 200], ['An evening planning a trip to Italy', 0, 100], ['Special ingredient to cook with', 10, 1000], ['Pizza out', 13, 1300], ['A book, maybe in Italian', 15, 1500], ['PlayStation Store card', 20, 2000], ['A hoodie', 30, 3000], ['A good kitchen knife', 35, 3500], ['A new controller', 65, 6500], ['A day trip to Trieste', 80, 8000]],
};
