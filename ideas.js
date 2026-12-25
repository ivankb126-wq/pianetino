// Ideas to add with one tap. [name, picture, coin, kind, more]. `month` is when a job for one season comes up first.
globalThis.Ideas = {
  tasks: [
    ['Morning', [
      ['Make the bed', 'bed', 'bronze', 'daily', { part: 0, mini: 'Pull the duvet flat' }], ['Open the curtains and a window', 'window', 'bronze', 'daily', { part: 0, mini: 'Just the curtains' }],
      ['Get dressed before work', 'shirt', 'bronze', 'daily', { part: 0, mini: 'A clean T-shirt' }], ['Breakfast sitting down', 'coffee', 'bronze', 'daily', { part: 0, mini: 'Something small' }],
      ['No phone until breakfast', 'phone', 'bronze', 'daily', { part: 0, mini: 'The first five minutes' }],
    ]],
    ['Evening', [
      ['Start winding down at 23:45', 'moon', 'silver', 'daily', { part: 2, mini: 'Dim one light' }], ['Screens off 30 minutes before bed', 'phone', 'silver', 'daily', { part: 2, mini: 'The last five minutes' }],
      ['Lay out clothes for tomorrow', 'shirt', 'bronze', 'daily', { part: 2, mini: 'Just the T-shirt' }], ['Phone charges away from the bed', 'phone', 'bronze', 'daily', { part: 2, mini: 'Across the room' }],
      ['Write down one good thing', 'heart', 'bronze', 'daily', { part: 2, mini: 'One word' }], ['Pack the bag for tomorrow', 'bag', 'bronze', 'daily', { part: 2, mini: 'Just the keys' }],
    ]],
    ['Looking after yourself', [
      ['Wash your face', 'drop', 'bronze', 'daily', { part: 0, mini: 'A splash of water' }], ['Stretch for 5 minutes', 'weight', 'bronze', 'daily', { part: 1, mini: 'One stretch' }],
      ['Go outside for 10 minutes', 'sun', 'bronze', 'daily', { part: 1, mini: 'Stand at the open door' }], ['Cut your nails', 'star', 'bronze', 'job', { every: 14, mins: 10 }],
      ['Clean the water flosser', 'drop', 'bronze', 'job', { every: 30, mins: 10 }], ['New toothbrush or brush head', 'tooth', 'bronze', 'job', { every: 90, mins: 5 }],
      ['Get a haircut', 'star', 'silver', 'job', { every: 45, mins: 60 }], ['Book a dentist check-up', 'tooth', 'gold', 'once', {}], ['Book an eye test', 'book', 'gold', 'once', {}],
    ]],
    ['Small things at home', [
      ['Put ten things back', 'home', 'bronze', 'daily', { part: 1, mini: 'Three things' }], ['Empty the dishwasher or rack', 'plate', 'bronze', 'daily', { part: 1, mini: 'Just the cups' }],
      ['Ask at home what needs doing', 'home', 'silver', 'daily', { part: 1, mini: 'Just ask' }], ['Take out the bins', 'bin', 'bronze', 'job', { every: 7, mins: 10 }], ['Water the plants', 'leaf', 'bronze', 'job', { every: 7, mins: 10 }],
      ['Fold and put away clothes', 'shirt', 'silver', 'job', { every: 7, mins: 20 }], ['Clean the microwave', 'stove', 'bronze', 'job', { every: 14, mins: 10 }], ['Wash the towels', 'bath', 'bronze', 'job', { every: 14, mins: 10 }],
      ['Shake out the rugs', 'feather', 'bronze', 'job', { every: 14, mins: 10 }], ['Mop the floors', 'drop', 'silver', 'job', { every: 14, mins: 30 }],
    ]],
    ['Home, once a month or so', [
      ['Sort one drawer', 'list', 'silver', 'job', { every: 30, mins: 30 }], ['Wipe switches and door handles', 'feather', 'bronze', 'job', { every: 30, mins: 10 }], ['Wash the kitchen bin', 'bin', 'silver', 'job', { every: 30, mins: 15 }],
      ['Vacuum the sofa', 'sofa', 'silver', 'job', { every: 30, mins: 15 }], ['Vacuum under the bed', 'vacuum', 'silver', 'job', { every: 60, mins: 15 }], ['Clean the washing machine', 'shirt', 'silver', 'job', { every: 60, mins: 15 }],
      ['Descale the kettle', 'coffee', 'bronze', 'job', { every: 60, mins: 10 }], ['Fix one broken thing', 'home', 'gold', 'job', { every: 60, mins: 45 }], ['Test the smoke alarms', 'home', 'bronze', 'job', { every: 90, mins: 5 }],
      ['Give away a bag of things', 'bag', 'silver', 'job', { every: 90, mins: 30 }],
    ]],
    ['Once or twice a year', [
      ['Clean the balcony or yard', 'broom', 'silver', 'job', { every: 90, mins: 45, month: 4 }], ['Swap winter and summer clothes', 'shirt', 'silver', 'job', { every: 180, mins: 60, month: 4 }], ['Clean fans and filters', 'window', 'silver', 'job', { every: 365, mins: 30, month: 5 }],
      ['Clean the radiators', 'home', 'silver', 'job', { every: 365, mins: 30, month: 10 }], ['Wash the pillows and duvet', 'sheets', 'silver', 'job', { every: 180, mins: 30, month: 3 }], ['Vacuum the mattress', 'vacuum', 'bronze', 'job', { every: 180, mins: 10 }],
      ['Wash the curtains', 'window', 'silver', 'job', { every: 180, mins: 40, month: 3 }], ['Tidy the cellar or storage', 'home', 'gold', 'job', { every: 180, mins: 90, month: 9 }], ['Take old medicine to the pharmacy', 'bag', 'silver', 'job', { every: 180, mins: 20 }],
    ]],
    ['Food', [
      ['Make lunch for tomorrow', 'plate', 'bronze', 'daily', { part: 2, mini: 'Box up leftovers' }], ['Eat with the family', 'plate', 'bronze', 'goal', { week: 4 }], ['Cook dinner for everyone', 'pan', 'silver', 'goal', { week: 1 }],
      ['Try a new recipe', 'pan', 'silver', 'goal', { week: 1 }], ['Plan meals before shopping', 'list', 'silver', 'goal', { week: 1 }], ['Do the food shop', 'bag', 'silver', 'job', { every: 7, mins: 60 }],
      ['Use up something from the freezer', 'fridge', 'bronze', 'job', { every: 30, mins: 30 }], ['Check dates in the pantry', 'fridge', 'silver', 'job', { every: 90, mins: 25 }],
    ]],
    ['Money and papers', [
      ['Money check', 'coins', 'silver', 'goal', { week: 1 }], ['Do one piece of paperwork', 'doc', 'gold', 'goal', { week: 1 }], ['Open and sort the post', 'doc', 'bronze', 'job', { every: 7, mins: 10 }], ['Pay the bills that are due', 'coins', 'silver', 'job', { every: 30, mins: 15 }],
      ['Put money into savings', 'coins', 'silver', 'job', { every: 30, mins: 5 }], ['Check subscriptions', 'doc', 'silver', 'job', { every: 60, mins: 20 }], ['Check insurance and contract dates', 'doc', 'silver', 'job', { every: 365, mins: 30 }],
      ['Compare phone and internet prices', 'phone', 'gold', 'job', { every: 365, mins: 45 }], ['Gather papers for the tax year', 'doc', 'gold', 'job', { every: 365, mins: 60, month: 1 }], ['Choose one thing to save for', 'gift', 'silver', 'once', {}],
      ['Check dates on ID and passport', 'doc', 'silver', 'once', {}], ['Put important papers in one folder', 'doc', 'gold', 'once', {}], ['Learn what the house costs', 'home', 'gold', 'once', {}],
    ]],
    ['Work', [
      ['Hardest work task first', 'cup', 'silver', 'daily', { part: 0, mini: 'The first ten minutes' }], ['Get up between tasks', 'sun', 'bronze', 'daily', { part: 1, mini: 'Stand up once' }], ['Write down tomorrow\'s first job', 'list', 'bronze', 'daily', { part: 1, mini: 'One word' }],
      ['Clear the desk', 'coffee', 'bronze', 'daily', { part: 1, mini: 'Just the cups' }], ['Lunch away from the desk', 'plate', 'bronze', 'daily', { part: 1 }], ['Finish work on time', 'moon', 'silver', 'goal', { week: 3 }],
      ['Clear the work inbox', 'doc', 'silver', 'goal', { week: 1 }], ['Clean the keyboard and screen', 'feather', 'bronze', 'job', { every: 30, mins: 10 }], ['Write down what went well at work', 'pen', 'silver', 'job', { every: 90, mins: 20 }], ['Update your CV', 'pen', 'gold', 'once', {}],
    ]],
    ['People', [
      ['Do a chore for someone at home', 'home', 'silver', 'goal', { week: 2 }], ['Call or visit someone', 'phone', 'bronze', 'goal', { week: 1 }], ['Answer a message left waiting', 'chat', 'bronze', 'goal', { week: 2 }], ['Thank someone properly', 'heart', 'bronze', 'goal', { week: 2 }],
      ['Look ahead for birthdays', 'gift', 'bronze', 'job', { every: 30, mins: 10 }], ['Plan something with a friend', 'chat', 'silver', 'job', { every: 30, mins: 15 }],
    ]],
    ['Learning and big plans', [
      ['Watch something in Italian', 'chat', 'bronze', 'goal', { week: 1 }], ['Speak Italian out loud', 'chat', 'bronze', 'goal', { week: 2 }], ['Learn something for the future', 'star', 'silver', 'goal', { week: 2 }], ['Plan the week', 'list', 'silver', 'goal', { week: 1 }],
      ['Do the thing you keep putting off', 'cup', 'gold', 'goal', { week: 1 }], ['Finish the book', 'book', 'gold', 'once', {}], ['Take a first aid course', 'heart', 'gold', 'once', {}], ['Sort the whole wardrobe', 'shirt', 'gold', 'once', {}],
    ]],
    ['Phone and computer', [
      ['Delete 20 old photos', 'phone', 'bronze', 'goal', { week: 1 }], ['Unsubscribe from five emails', 'doc', 'bronze', 'job', { every: 30, mins: 10 }], ['Turn off noisy notifications', 'phone', 'silver', 'once', {}],
      ['Back up phone and photos', 'phone', 'silver', 'once', {}], ['Set up a password manager', 'phone', 'gold', 'once', {}],
    ]],
    ['Outside and fun', [
      ['Do an errand on foot', 'bag', 'bronze', 'goal', { week: 1 }], ['Listen to a whole album', 'star', 'bronze', 'goal', { week: 1 }], ['An hour for a hobby', 'pad', 'bronze', 'goal', { week: 2 }], ['Walk a route you do not know', 'sun', 'bronze', 'job', { every: 30, mins: 30 }],
      ['Play a board or card game together', 'heart', 'silver', 'job', { every: 30, mins: 60 }], ['Finish a game you already own', 'pad', 'gold', 'once', {}],
    ]],
  ],
  // [name, euros, points]
  rewards: [
    ['You pick tonight\'s film', 0, 50], ['Long bath with music', 0, 50], ['One hour of nothing', 0, 100], ['You choose dinner for everyone', 0, 100], ['An evening planning a trip to Italy', 0, 100], ['Sleep in with no alarm', 0, 150], ['Trophy hunting all morning', 0, 200], ['Film marathon afternoon', 0, 250], ['A day with nothing planned', 0, 300],
    ['Really good ice cream', 4, 400], ['Snack night', 6, 600], ['A comic or a magazine', 8, 800], ['Special ingredient to cook with', 10, 1000], ['A plant for your room', 10, 1000], ['Very nice socks', 12, 1200], ['Pizza out', 13, 1300], ['A book, maybe in Italian', 15, 1500], ['PlayStation Store card', 20, 2000],
    ['Escape room or bowling', 25, 2500], ['A new cookbook', 28, 2800], ['A hoodie', 30, 3000], ['A good kitchen knife', 35, 3500], ['A building set', 40, 4000], ['Concert ticket', 50, 5000], ['A new controller', 65, 6500], ['A day trip to Trieste', 80, 8000], ['A weekend in Italy', 250, 25000],
  ],
};
