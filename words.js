// What Pip and the others say, what stands on the postcards, and ideas for names. Only words, no rules.
// A line with two parts is Italian first, then English.
(function (root) {
  'use strict';
  const HELLO = {
    any: [['Ciao!', 'Hi!'], ['Come va?', 'How is it going?'], ['Che bella giornata!', 'What a lovely day!'], ['Ottimo lavoro!', 'Great work!'], ['Grazie di tutto!', 'Thanks for everything!'], ['Andiamo!', 'Let’s go!'], ['Piano piano.', 'Little by little.'], ['Un passo alla volta.', 'One step at a time.'], ['Mi piace questo posto.', 'I like this place.'], ['Che bello vederti!', 'How nice to see you!'],
      ['You again! Good.'], ['I was just thinking about lunch.'], ['This was all empty once. Look at it now.'], ['I waved at you yesterday.'], ['I like it when you visit.'], ['No rush. I live here.']],
    inside: [['Casa dolce casa.', 'Home sweet home.'], ['Chi ha preso il mio cuscino?', 'Who took my pillow?'], ['Fa caldo qui dentro.', 'It is warm in here.'], ['I think the worm moved again.'], ['Mind the ladder.'], ['We should dig one more room. We always should.']],
    town: [['Buongiorno a tutti!', 'Good morning, everyone!'], ['Un caffè, per favore.', 'A coffee, please.'], ['Che buon profumo!', 'That smells good!'], ['Dov’è la piazza?', 'Where is the square?'], ['We could use one more bench.'], ['I am building something. Do not ask what.']],
    planet: [['Gira, gira!', 'Round and round!'], ['Che vista!', 'What a view!'], ['Careful, I get dizzy.'], ['Best seat in the universe.']],
    space: [['Quante stelle!', 'So many stars!'], ['La luna dorme.', 'The moon is asleep.'], ['Siamo lontani da casa?', 'Are we far from home?'], ['No wind today. No wind any day.'], ['I can see your house from here.'], ['From up here everything looks tidy.']],
    ocean: [['Che mare!', 'What a sea!'], ['L’acqua è fresca.', 'The water is cool.'], ['Andiamo a nuotare!', 'Let’s go swimming!'], ['Home is that little green dot.'], ['I have sand everywhere.']],
    night: [['Buonanotte!', 'Good night!'], ['Sogni d’oro!', 'Sweet dreams!'], ['A domani!', 'See you tomorrow!'], ['It is late. Even the worm is asleep.']],
    // Somebody special has their own lines.
    asleep: [['Buonanotte...', 'Good night...'], ['Ancora cinque minuti...', 'Five more minutes...'], ['Zzz...']],
    world: [['Ciao da lassù!', 'Hello from up there!'], ['Che giro!', 'What a ride!'], ['I have been turning all day.'], ['Is it my turn to be the big one?']],
    sun: [['Splendo per te.', 'I am shining for you.'], ['Buongiorno!', 'Good morning!'], ['It is always morning here.']],
    visitor: [['Veniamo in pace.', 'We come in peace.'], ['We come in peace. And for pizza.'], ['Bzzt. Is this Italy?']],
    crab: [['A tavola!', 'Dinner is ready!'], ['The soup needs five more minutes.']],
    octopus: [['Ancora una pagina.', 'One more page.'], ['Shh. This is the best chapter.']],
    fish: [['Glu glu.', 'Blub blub.'], ['Blub.'], ['What is dry like?']],
    whale: [['Permesso!', 'Excuse me, coming through!'], ['I am not big. The sea is small.']],
    sleeper: [['Zzz...'], ['Ancora un anno...', 'One more year...'], ['Mmm... is it morning?']],
    awake: [['Buongiorno! Ho dormito bene.', 'Good morning! I slept well.'], ['You woke me up. Thank you.'], ['So it was you, all those good days.']],
  };
  /** One line for each age of each place. */
  const CARDS = {
    inside: ['We dug the first room. It smells of fresh soil and plans.', 'There are more rooms now, and somebody already took the best pillow.', 'It is getting cosy down here. Visitors stay longer than they planned.', 'The house is full. There is a queue for the bathtub.', 'We found a secret cave. We are telling nobody, except on this postcard.'],
    town: ['The first tent is up. The campfire only smokes a little.', 'We have neighbours now! They borrowed sugar on the first day.', 'The village is growing. We needed a second bench.', 'It is a real town now. You can get lost here, for about a minute.', 'There is a rocket behind the houses. Nobody talks about anything else.'],
    space: ['Space is very big and very quiet. We brought snacks.', 'We have a moon now. It falls asleep before we do.', 'New neighbours! One of them smells of fresh bread.', 'We had visitors. They parked badly, but they were lovely.', 'The whole sky is full of friends. The sun says hello.'],
    ocean: ['We landed! There is sand in the rocket.', 'Something small swims here. It waved.', 'The reef is in bloom. We wear sunglasses under water.', 'There are houses under the sea. The windows stay shut.', 'Somebody big woke up, and they are very friendly.'],
  };
  const NAMES = {
    home: [['Quassù', 'up here'], ['Briciola', 'crumb'], ['Lumino', 'little light'], ['Zvrk', 'spinning top'], ['Nocciola', 'hazelnut'], ['Girasole', 'sunflower'], ['Polpetta', 'meatball'], ['Sassolino', 'little pebble'], ['Pisolino', 'little nap'], ['Domani', 'tomorrow']],
    ocean: [['Laggiù', 'down there'], ['Goccia', 'drop'], ['Ondina', 'little wave'], ['Conchiglia', 'seashell'], ['Tuffo', 'a dive']],
  };
  let last = [];
  /** A line for whoever was tapped. It does not repeat the latest ones. */
  function hello(place, who, night, chance = Math.random) {
    const own = HELLO[who], all = own || [...HELLO.any, ...(HELLO[place] || []), ...(HELLO[place] || []), ...(night ? [...HELLO.night, ...HELLO.night, ...HELLO.night] : [])];
    const fresh = all.filter((x) => !last.includes(x[0])), pick = (fresh.length ? fresh : all)[Math.floor(chance() * (fresh.length || all.length))];
    last = [...last, pick[0]].slice(-6); return pick;
  }
  root.Words = { HELLO, CARDS, NAMES, hello };
})(globalThis);
