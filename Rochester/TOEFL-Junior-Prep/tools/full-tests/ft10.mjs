// Full 60 minute Test 10 content (a little EASIER than Tests 1-9: shorter texts, A2-B1 grammar, mostly direct detail questions).
// The CORRECT option is written first; pos gives the letter it moves to (see build-full-tests.mjs).
const L = [
  { id: 'F10-01', type: 'Teacher instructions · art teacher', pos: 'B',
    turns: [['Ms. Park', `Tomorrow we're going to make birthday cards. Please bring colored pencils and scissors. I will give you the paper and the glue. If you don't have scissors, that's okay. You can share with a classmate.`]],
    questions: [{ q: `What will the teacher give the students?`, o: [`Paper and glue`, `Colored pencils`, `Scissors`, `Birthday cards`], why: `"I will give you the paper and the glue."` }] },
  { id: 'F10-02', type: 'School announcement', pos: 'D',
    turns: [['Announcer', `Good morning, students. The library will be closed on Monday because the floor is being painted. It will open again on Tuesday at seven thirty. If you need to return a book on Monday, please leave it at the main office.`]],
    questions: [{ q: `Why will the library be closed on Monday?`, o: [`The floor is being painted`, `The librarian is sick`, `There are no new books`, `It is a holiday`], why: `"The library will be closed on Monday because the floor is being painted."` }] },
  { id: 'F10-03', type: 'Short talk · coach', pos: 'A',
    turns: [['Coach Silva', `Hi, everyone. It's raining too hard to play outside today, so practice on the field is canceled. Instead, please come to Room 12. We will watch a video of last week's game and talk about how to play better.`]],
    questions: [{ q: `What will the team do today?`, o: [`Watch a video in Room 12`, `Play a game in the rain`, `Go home early`, `Practice in the gym`], why: `"Please come to Room 12. We will watch a video of last week's game."` }] },
  { id: 'F10-04', type: 'Teacher instructions · math teacher', pos: 'C',
    turns: [['Mr. Ortiz', `From now on, when you finish your homework, please put it in the blue box on my desk. Don't put it in the red box. The red box is for the other class. Remember to write your name at the top of every page.`]],
    questions: [{ q: `Where should students put their homework?`, o: [`In the blue box`, `In the red box`, `In their backpacks`, `On the teacher's chair`], why: `"Put it in the blue box on my desk."` }] },
  { id: 'F10-05', type: 'Short talk · school nurse', pos: 'B',
    turns: [['Nurse', `Sports Day is on Friday, and it's going to be very sunny. Please wear a hat and put on sunscreen before you come to school. Also, bring a big bottle of water. You need to drink a lot of water when it's hot.`]],
    questions: [{ q: `Why should students wear a hat on Friday?`, o: [`It will be very sunny`, `It will be cold`, `It is part of the uniform`, `There is a hat contest`], why: `"It's going to be very sunny. Please wear a hat."` }] },
  { id: 'F10-06', type: 'Short talk · cafeteria worker', pos: 'D',
    turns: [['Clerk', `Hello, students! Every Friday is now Pizza Friday in the cafeteria. You can choose cheese pizza or vegetable pizza. One slice costs three thousand pesos. You can pay with cash or with your student card.`]],
    questions: [{ q: `What is new in the cafeteria?`, o: [`It sells pizza every Friday`, `It is open on Saturdays`, `Pizza is free`, `It only accepts cash`], why: `"Every Friday is now Pizza Friday in the cafeteria."` }] },
  { id: 'F10-07', type: 'Conversation · two friends', pos: 'ACB',
    turns: [['Maya', `Hi, Leo. Do you want to go to the movies on Saturday?`], ['Leo', `Sure! What movie do you want to see?`],
      ['Maya', `The new animated movie about the dog who becomes a detective. It looks really funny.`], ['Leo', `Great. What time is it?`],
      ['Maya', `There's one at three thirty and one at six. My mom says I have to be home by seven.`], ['Leo', `Then let's go at three thirty. Where should we meet?`],
      ['Maya', `In front of the movie theater at three o'clock. Then we have time to buy popcorn.`], ['Leo', `Perfect. See you there.`]],
    questions: [
      { q: `What is the movie about?`, o: [`A dog who becomes a detective`, `A cat who can talk`, `A boy who plays soccer`, `A family on vacation`], why: `"The new animated movie about the dog who becomes a detective."` },
      { q: `Why do they choose the three thirty movie?`, o: [`Maya has to be home by seven`, `The six o'clock movie is full`, `It is cheaper`, `Leo is busy in the evening`], why: `"My mom says I have to be home by seven."` },
      { q: `Why will they meet at three o'clock?`, o: [`To have time to buy popcorn`, `Because the movie starts at three`, `To meet Maya's mom`, `To buy new shoes`], why: `"In front of the movie theater at three o'clock. Then we have time to buy popcorn."` }] },
  { id: 'F10-08', type: 'Conversation · student and teacher', pos: 'DAC',
    turns: [['Mateo', `Ms. Grant, I'm sorry. I forgot my English book at home.`], ['Ms. Grant', `That's okay, Mateo. You can share with Sofia today.`],
      ['Mateo', `Thank you. Can I bring my homework tomorrow? It's in the book.`], ['Ms. Grant', `Yes, but please bring it before class starts.`],
      ['Mateo', `I will. I'll put the book in my backpack tonight.`], ['Ms. Grant', `Good idea. And next time, check your backpack before you leave home.`]],
    questions: [
      { q: `What did Mateo forget?`, o: [`His English book`, `His backpack`, `His lunch`, `His pencil case`], why: `"I forgot my English book at home."` },
      { q: `What will Mateo do in class today?`, o: [`Share a book with Sofia`, `Go home to get his book`, `Do his homework again`, `Read a different book`], why: `"You can share with Sofia today."` },
      { q: `When should Mateo bring his homework?`, o: [`Tomorrow before class starts`, `Tomorrow after class`, `Next week`, `This afternoon`], why: `"Yes, but please bring it before class starts."` }] },
  { id: 'F10-09', type: 'Academic talk · biology', pos: 'CBDA',
    turns: [['Ms. Rivera', `Giraffes are the tallest animals in the world. An adult giraffe can be more than five meters tall. That's taller than a two-story house! Giraffes live in Africa, in dry grasslands with a few trees.`],
      ['Ms. Rivera', `Their long necks help them eat leaves from the tops of trees, where other animals can't reach. They also have very long tongues, about fifty centimeters long. They use their tongues to pull leaves off branches, even branches with sharp thorns.`],
      ['Ms. Rivera', `Giraffes don't need to drink water very often, because they get a lot of water from the leaves they eat. When they do drink, they have to open their front legs wide and bend down. This is a dangerous moment, because lions can attack them. Baby giraffes are already about two meters tall when they are born, and they can stand up and walk in less than an hour.`]],
    questions: [
      { q: `What is the talk mainly about?`, o: [`Giraffes and how they live`, `Lions in Africa`, `Trees with thorns`, `Animals that live in houses`], why: `The talk is about the giraffe's body, food, drinking and babies.` },
      { q: `How do long necks help giraffes?`, o: [`They can eat leaves at the tops of trees`, `They can run faster`, `They can drink more water`, `They can see lions at night`], why: `"Their long necks help them eat leaves from the tops of trees."` },
      { q: `Why is drinking water dangerous for giraffes?`, o: [`Lions can attack them when they bend down`, `The water is very cold`, `Their tongues get hurt`, `They fall into the river`], why: `"This is a dangerous moment, because lions can attack them."` },
      { q: `What can baby giraffes do in less than an hour?`, o: [`Stand up and walk`, `Eat leaves`, `Drink water`, `Run away from lions`], why: `"They can stand up and walk in less than an hour."` }] },
  { id: 'F10-10', type: 'Academic talk · how things are made', pos: 'ADBC',
    turns: [['Mr. Hale', `You probably use a pencil every day, but have you ever wondered how pencils are made? First, the "lead" in a pencil isn't really lead. It's a mix of graphite, which is a soft gray material, and clay. The mix is pressed into long, thin sticks and baked in a very hot oven to make them hard.`],
      ['Mr. Hale', `Next, a factory cuts wood into flat pieces with small lines, or grooves. The graphite sticks are put into the grooves, and a second piece of wood is glued on top, like a sandwich. Then the sandwich is cut into separate pencils.`],
      ['Mr. Hale', `Finally, the pencils are painted, usually several times. Many pencils are yellow. That's because about a hundred and thirty years ago, the best graphite came from China, and in China, yellow was a special color. Pencil companies painted their pencils yellow to show they were high quality, and the color stayed popular.`]],
    questions: [
      { q: `What is the talk mainly about?`, o: [`How pencils are made`, `The history of China`, `How to draw with a pencil`, `Why wood is important`], why: `The talk describes the steps for making a pencil.` },
      { q: `What is a pencil's "lead" made of?`, o: [`Graphite and clay`, `Real lead`, `Wood and glue`, `Yellow paint`], why: `"It's a mix of graphite ... and clay."` },
      { q: `Why are the graphite sticks baked in an oven?`, o: [`To make them hard`, `To change their color`, `To make them longer`, `To clean them`], why: `They are baked "in a very hot oven to make them hard."` },
      { q: `Why did companies first paint pencils yellow?`, o: [`To show they were high quality`, `Yellow paint was cheap`, `Children liked yellow`, `Yellow is easy to see at night`], why: `"Pencil companies painted their pencils yellow to show they were high quality."` }] }
];

const G = [
  { id: 'F10G1', title: 'A Postcard from the Beach', kind: 'Postcard', pos: 'BADC',
    text: `Dear Paula,\n\nI'm in Santa Marta with my family. The weather is great, and the water is very warm. Yesterday we {1} to Tayrona Park and saw monkeys in the trees! Today I'm {2} on the beach and reading a book. The food here is delicious. I eat fish {3} day. We are going home {4} Sunday.\n\nSee you soon,\nLaura`,
    blanks: [
      { skill: `Verb tenses`, o: [`went`, `go`, `goes`, `going`], why: `"Yesterday" is the past: "went".` },
      { skill: `Verb tenses`, o: [`sitting`, `sit`, `sat`, `sits`], why: `"I'm" + -ing (present continuous): "I'm sitting".` },
      { skill: `Articles and determiners`, o: [`every`, `all`, `each of`, `many`], why: `"Every day" = all the days.` },
      { skill: `Prepositions`, o: [`on`, `in`, `at`, `to`], why: `Use "on" with days: "on Sunday".` }] },
  { id: 'F10G2', title: 'The New Games Room', kind: 'Notice', pos: 'CDABA',
    text: `Our school has a new games room! It is {1} the second floor, next to the music room. There {2} board games, a ping-pong table and puzzles. Students can use the room during the lunch break. Please be quiet, because the music room is next door. Do not eat {3} drink in the games room. When you finish a game, put {4} back on the shelf. Have {5}!`,
    blanks: [
      { skill: `Prepositions`, o: [`on`, `in`, `at`, `by`], why: `We say "on the second floor".` },
      { skill: `Subject–verb agreement`, o: [`are`, `is`, `be`, `has`], why: `"There are" + plural nouns (board games, a table, puzzles).` },
      { skill: `Conjunctions`, o: [`or`, `and`, `but`, `so`], why: `In a negative sentence, "or" joins two things: don't eat or drink.` },
      { skill: `Pronouns and possessives`, o: [`it`, `them`, `its`, `they`], why: `"A game" is singular: "put it back".` },
      { skill: `Collocations`, o: [`fun`, `funny`, `a fun`, `funs`], why: `"Have fun!" means enjoy yourself.` }] },
  { id: 'F10G3', title: 'Soccer Tomorrow?', kind: 'Text message', pos: 'DBAC',
    text: `Hi Juan! Do you want to play soccer {1} me tomorrow afternoon? We can play in the park near my house. My brother {2} come too. Bring your ball, because mine is broken. I {3} at the park at 4:00. Please answer {4} tonight!\nDiego`,
    blanks: [
      { skill: `Prepositions`, o: [`with`, `for`, `to`, `of`], why: `"Play with someone".` },
      { skill: `Verb tenses`, o: [`will`, `is`, `are`, `has`], why: `"Will" + base verb talks about the future: "will come".` },
      { skill: `Verb tenses`, o: [`will be`, `am`, `was`, `be`], why: `Tomorrow is the future: "I will be".` },
      { skill: `Pronouns and possessives`, o: [`me`, `my`, `I`, `mine`], why: `An object pronoun after a verb: "answer me".` }] },
  { id: 'F10G4', title: 'The School Picnic', kind: 'Announcement', pos: 'ACDBCA',
    text: `The school picnic will be on Saturday, May 10, at Parque Jaime Duque. Buses {1} the school at 8:00 a.m. and come back at 3:00 p.m. Please bring your lunch and a bottle of water. There {2} games, music and a sack race. Wear comfortable clothes and {3} hat. Students in grades 6 and 7 must stay with {4} teacher at all times. If it rains, the picnic will be on the {5} Saturday, May 17. Tickets cost 10,000 pesos. Please pay your homeroom teacher {6} Friday, May 2.`,
    blanks: [
      { skill: `Verb tenses`, o: [`will leave`, `leaves`, `left`, `leaving`], why: `A future event: "will leave".` },
      { skill: `Verb tenses`, o: [`will be`, `is being`, `were`, `are being`], why: `A future event: "There will be games."` },
      { skill: `Articles and determiners`, o: [`a`, `an`, `some`, `any`], why: `"Hat" starts with a consonant sound: "a hat".` },
      { skill: `Pronouns and possessives`, o: [`their`, `they`, `them`, `there`], why: `A possessive before a noun: "their teacher".` },
      { skill: `Context clues`, o: [`next`, `last`, `after`, `before`], why: `May 17 is the Saturday after May 10: "the next Saturday".` },
      { skill: `Prepositions`, o: [`by`, `at`, `in`, `since`], why: `"By Friday" means not later than Friday.` }] },
  { id: 'F10G5', title: 'My First Day', kind: 'Part of a short story', pos: 'BDACBDA',
    text: `Last year, my family moved from Cali to Bogotá, and I started at a new school. On my first day, I {1} very nervous. I didn't know anybody, and the school was much {2} than my old school. In the morning, I couldn't find my classroom. I walked up and down the stairs three times. Then a girl with long black hair {3} me. "Are you lost?" she asked. "I'm Valentina. Come with me. We're in the {4} class." At lunch, she introduced me to her friends. They asked me a lot of questions {5} Cali. After school, Valentina showed me {6} to get to the bus stop. When I got home, my mom asked, "How was your first day?" I smiled and said, "It was {7} than I expected!" Now Valentina is my best friend.`,
    blanks: [
      { skill: `Subject–verb agreement`, o: [`was`, `were`, `am`, `be`], why: `Past tense with "I": "I was".` },
      { skill: `Comparatives and superlatives`, o: [`bigger`, `big`, `biggest`, `more big`], why: `Comparative with "than": "bigger than".` },
      { skill: `Verb tenses`, o: [`saw`, `see`, `sees`, `seeing`], why: `The story is in the past: "saw".` },
      { skill: `Comparatives and superlatives`, o: [`same`, `similar`, `equal`, `like`], why: `"The same class" = one class for both of us.` },
      { skill: `Prepositions`, o: [`about`, `for`, `at`, `on`], why: `"Ask questions about something".` },
      { skill: `Noun clauses`, o: [`how`, `what`, `who`, `when`], why: `"How to get to" = the way to get there.` },
      { skill: `Comparatives and superlatives`, o: [`better`, `good`, `best`, `more good`], why: `Comparative with "than": "better than".` }] },
  { id: 'F10G6', title: 'Elephants', kind: 'Magazine article', pos: 'DACBADCB',
    text: `Elephants are the largest animals that live on land. An adult African elephant can weigh {1} than six thousand kilograms. Elephants live in Africa and Asia. They {2} in family groups, and the oldest female is the leader. Elephants eat grass, leaves, fruit and tree bark. They eat for about sixteen hours {3} day! An elephant's trunk is very useful. It uses {4} trunk to smell, drink water, pick up food and say hello to other elephants. Elephants also have very big ears. On hot days, they move their ears {5} cool down. Elephants are very intelligent. They can remember places and other elephants for many years. Sadly, there are fewer elephants today than in the past, {6} people hunt them for their tusks. Many countries now have parks {7} elephants can live safely. We need {8} protect these amazing animals.`,
    blanks: [
      { skill: `Comparatives and superlatives`, o: [`more`, `most`, `much`, `many`], why: `"More than" + a number.` },
      { skill: `Subject–verb agreement`, o: [`live`, `lives`, `living`, `is live`], why: `"They" is plural: "live".` },
      { skill: `Articles and determiners`, o: [`a`, `the`, `one`, `per a`], why: `"Sixteen hours a day" = every day.` },
      { skill: `Pronouns and possessives`, o: [`its`, `it's`, `their`, `his`], why: `"Its" is the possessive for an animal (it).` },
      { skill: `Infinitives and gerunds`, o: [`to`, `for`, `so`, `by`], why: `"To" + verb shows purpose: to cool down.` },
      { skill: `Conjunctions`, o: [`because`, `but`, `so`, `or`], why: `"Because" gives the reason.` },
      { skill: `Relative clauses`, o: [`where`, `who`, `what`, `when`], why: `"Where" adds information about a place (parks).` },
      { skill: `Infinitives and gerunds`, o: [`to`, `for`, `at`, `of`], why: `"Need to" + verb.` }] }
];

const R = [
  { id: 'F10R1', title: 'School Pet Show', kind: 'Notice', level: 'A2', pos: 'BCADB',
    text: [
      `Do you have a pet? Bring it to our School Pet Show on Saturday, June 1, from 10:00 a.m. to 12:00 p.m. on the soccer field!`,
      `All kinds of pets are welcome: dogs, cats, rabbits, birds, fish and more. Dogs must be on a leash, and cats and rabbits must be in a box or a cage. A parent must come with every student who brings a pet.`,
      `There will be prizes for the funniest pet, the smallest pet and the best trick. You can also buy pet toys and food at the Grade 8 table. The money will help the city animal shelter.`,
      `To take part, write your name and your pet's name on the list in the main office by Wednesday, May 29.`],
    questions: [
      { type: `Main idea`, q: `What is the notice about?`, o: [`A pet show at school`, `A new pet store`, `A soccer game`, `A trip to an animal shelter`], why: `It gives the information for the School Pet Show.` },
      { type: `Detail`, q: `Where will the pet show take place?`, o: [`On the soccer field`, `In the main office`, `At the animal shelter`, `In a classroom`], why: `"On the soccer field."` },
      { type: `Detail`, q: `What must dog owners do?`, o: [`Keep their dogs on a leash`, `Put their dogs in a cage`, `Buy dog food`, `Teach their dogs a trick`], why: `"Dogs must be on a leash."` },
      { type: `Detail`, q: `Which prize is NOT mentioned?`, o: [`The biggest pet`, `The funniest pet`, `The smallest pet`, `The best trick`], why: `The prizes are for the funniest pet, the smallest pet and the best trick.` },
      { type: `Detail`, q: `What will the money from the Grade 8 table be used for?`, o: [`To help the city animal shelter`, `To buy prizes`, `To build a new soccer field`, `To buy pets for the school`], why: `"The money will help the city animal shelter."` }] },
  { id: 'F10R2', title: "Grandpa's Garden", kind: 'Narrative', level: 'A2-B1', pos: 'CADBAC',
    text: [
      `Every Sunday, Lucas visits his grandfather, who lives in a small house outside the city. Behind the house, there is a big garden with tomatoes, beans, corn and many flowers. Grandpa has worked in this garden for forty years.`,
      `This year, Grandpa hurt his back, and the doctor told him not to work in the garden for two months. Grandpa was very sad. "Who will water my plants?" he asked. "Without water, they will die."`,
      `Lucas had an idea. "I can do it, Grandpa," he said. "You can sit on the chair and tell me what to do." So every Sunday, and sometimes after school, Lucas took the bus to his grandfather's house. He watered the plants, pulled out weeds and picked the ripe tomatoes. Grandpa sat in the shade and explained everything.`,
      `At first, Lucas made some mistakes. Once, he pulled out some small carrot plants because he thought they were weeds! But he learned quickly. After two months, Grandpa's back was better, and the garden looked more beautiful than ever. "You are a real gardener now," Grandpa said. He gave Lucas a small part of the garden to grow his own vegetables.`],
    questions: [
      { type: `Detail`, q: `Where does Lucas's grandfather live?`, o: [`In a small house outside the city`, `In an apartment in the city`, `With Lucas's family`, `On a big farm in another country`], why: `"His grandfather, who lives in a small house outside the city."` },
      { type: `Detail`, q: `Why couldn't Grandpa work in the garden?`, o: [`He hurt his back`, `He was on vacation`, `It was too hot`, `He was too busy`], why: `"Grandpa hurt his back, and the doctor told him not to work in the garden."` },
      { type: `Detail`, q: `What did Grandpa do while Lucas worked?`, o: [`He sat in the shade and explained everything`, `He went to the doctor`, `He watered the flowers`, `He cooked lunch`], why: `"Grandpa sat in the shade and explained everything."` },
      { type: `Vocabulary`, q: `The word "ripe" in paragraph 3 is closest in meaning to`, o: [`ready to eat`, `very small`, `green and hard`, `bad`], why: `Lucas picked the tomatoes that were ready to eat.` },
      { type: `Detail`, q: `What mistake did Lucas make?`, o: [`He pulled out small carrot plants`, `He gave the plants too much water`, `He picked green tomatoes`, `He took the wrong bus`], why: `"He pulled out some small carrot plants because he thought they were weeds!"` },
      { type: `Inference`, q: `Why did Grandpa give Lucas part of the garden?`, o: [`Lucas had become a good gardener`, `Grandpa didn't want the garden anymore`, `Lucas asked for money`, `The doctor told him to`], why: `"You are a real gardener now," Grandpa said.` }] },
  { id: 'F10R3', title: 'Sea Turtles', kind: 'Academic (science)', level: 'A2-B1', pos: 'DBACDBA',
    text: [
      `Sea turtles have lived in the oceans for more than one hundred million years. They lived at the same time as the dinosaurs! Today, there are seven kinds of sea turtles. Some of them, like the green turtle and the hawksbill turtle, visit the coasts of Colombia.`,
      `Sea turtles cannot pull their heads into their shells like land turtles can. Instead of feet, they have flippers, which help them swim very well. Some sea turtles can swim more than ten thousand kilometers in one year. They breathe air, so they must come up to the surface of the water. But they can stay underwater for a long time, sometimes for several hours when they are sleeping.`,
      `Female sea turtles return to the same beach where they were born to lay their eggs. At night, they come out of the water, dig a hole in the sand and lay about one hundred eggs. Then they cover the eggs and go back to the sea. After about two months, the baby turtles come out of their eggs and walk to the ocean. They usually do this at night, when it is cooler and there are fewer animals that can eat them.`,
      `Sadly, many sea turtles are in danger. Plastic bags in the ocean look like jellyfish, a favorite food of some turtles, so turtles sometimes eat them and get sick. Lights from hotels on the beach can confuse baby turtles, so they walk away from the sea. You can help by using less plastic and keeping beaches clean and dark at night.`],
    questions: [
      { type: `Main idea`, q: `What is the passage mainly about?`, o: [`Sea turtles and their lives`, `Dinosaurs in the ocean`, `Beaches in Colombia`, `How to make a turtle a pet`], why: `The passage describes sea turtles' bodies, eggs and dangers.` },
      { type: `Detail`, q: `What do sea turtles have instead of feet?`, o: [`Flippers`, `Wings`, `Fins on their heads`, `Long tails`], why: `"Instead of feet, they have flippers."` },
      { type: `Detail`, q: `Why must sea turtles come up to the surface?`, o: [`They breathe air`, `They want to sleep`, `They look for jellyfish`, `They lay their eggs there`], why: `"They breathe air, so they must come up to the surface of the water."` },
      { type: `Detail`, q: `Where do female sea turtles lay their eggs?`, o: [`On the beach where they were born`, `In the ocean`, `On any beach with hotels`, `In the rivers`], why: `"Female sea turtles return to the same beach where they were born to lay their eggs."` },
      { type: `Detail`, q: `How many eggs does a female sea turtle lay at one time?`, o: [`About one hundred`, `About ten`, `About one thousand`, `About seven`], why: `"Lay about one hundred eggs."` },
      { type: `Inference`, q: `Why do turtles sometimes eat plastic bags?`, o: [`The bags look like jellyfish`, `The bags taste good`, `There is no other food in the sea`, `The bags are full of fish`], why: `"Plastic bags in the ocean look like jellyfish, a favorite food of some turtles."` },
      { type: `Reference`, q: `The word "they" in paragraph 4 ("so they walk away from the sea") refers to`, o: [`baby turtles`, `hotels`, `beaches`, `lights`], why: `The lights confuse the baby turtles, so the baby turtles walk away from the sea.` }] }
];

export default { id: 10, L, G, R };
