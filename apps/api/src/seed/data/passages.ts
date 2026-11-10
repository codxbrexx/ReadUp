import type { LevelSlug } from '@readup/reading-engine';

export interface SeedQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SeedPassage {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  levelSlug: LevelSlug;
  content: string;
  questions: SeedQuestion[];
}

const TRUE_FALSE = ['True', 'False'];

export const SEED_PASSAGES: SeedPassage[] = [
  {
    slug: 'a-day-at-the-park',
    title: 'A Day at the Park',
    summary: 'Sam and his dog Max make a new friend on a sunny Sunday.',
    topic: 'Daily life',
    levelSlug: 'starter',
    content: `Sam goes to the park on Sunday. He takes his dog, Max. The sun is warm and the sky is blue. Max runs after a red ball. Sam sits under a big tree and reads a book.

A girl comes to the tree. Her name is Lily. She has a small cat in a bag. Max and the cat look at each other. Then Max wags his tail. Sam and Lily laugh.

They share an apple and talk about their pets. At five o'clock, Sam and Max walk home. It was a happy day.`,
    questions: [
      {
        prompt: 'Who is Max?',
        options: ["Sam's brother", "Sam's dog", "Lily's cat"],
        correctIndex: 1,
        explanation: 'The text says: "He takes his dog, Max."',
      },
      {
        prompt: 'Where does Sam sit?',
        options: ['Under a big tree', 'On a bench by the lake', 'In his car'],
        correctIndex: 0,
        explanation: 'Sam "sits under a big tree and reads a book."',
      },
      {
        prompt: 'Lily has a small dog in her bag.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'Lily has a small cat, not a dog.',
      },
      {
        prompt: 'What do Sam and Lily share?',
        options: ['A sandwich', 'An apple', 'A book'],
        correctIndex: 1,
        explanation: 'The last paragraph says: "They share an apple."',
      },
    ],
  },
  {
    slug: 'breakfast-with-grandma',
    title: 'Breakfast with Grandma',
    summary: 'Nina spends every Saturday morning cooking and listening to stories.',
    topic: 'Family',
    levelSlug: 'starter',
    content: `Every Saturday, Nina visits her grandma. Grandma lives in a small house near the river. When Nina arrives, Grandma opens the door and gives her a big hug.

They go to the kitchen together. Grandma makes eggs and toast. Nina makes orange juice. They eat breakfast at a little table by the window. Outside, birds sing in the garden.

After breakfast, they wash the plates. Then Grandma tells a story about when she was a girl. Nina loves her stories. She always asks for one more.`,
    questions: [
      {
        prompt: 'When does Nina visit her grandma?',
        options: ['Every Sunday', 'Every Saturday', 'Every Friday'],
        correctIndex: 1,
        explanation: 'The first sentence says: "Every Saturday, Nina visits her grandma."',
      },
      {
        prompt: 'What does Nina make?',
        options: ['Eggs', 'Toast', 'Orange juice'],
        correctIndex: 2,
        explanation: 'Grandma makes eggs and toast. Nina makes orange juice.',
      },
      {
        prompt: 'Where do they eat breakfast?',
        options: ['In the garden', 'At a little table by the window', 'In the living room'],
        correctIndex: 1,
        explanation: 'They eat "at a little table by the window."',
      },
      {
        prompt: "Nina does not like Grandma's stories.",
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'Nina loves the stories and "always asks for one more."',
      },
    ],
  },
  {
    slug: 'the-lost-key',
    title: 'The Lost Key',
    summary: 'Ben is late for school and cannot find his key anywhere.',
    topic: 'Stories',
    levelSlug: 'starter',
    content: `Ben cannot find his key. He looks in his bag. It is not there. He looks under his bed. It is not there. He looks in the kitchen and on the sofa. No key!

Ben is late for school. His mother smiles. "Look in your coat," she says. Ben puts his hand in his coat pocket. The key is there!

Ben laughs and says thank you. He runs to the bus stop. The bus is just arriving. Ben gets on the bus and sits down. Next time, he will put the key on the hook by the door.`,
    questions: [
      {
        prompt: 'What is Ben looking for?',
        options: ['His bag', 'His key', 'His coat'],
        correctIndex: 1,
        explanation: 'The story begins: "Ben cannot find his key."',
      },
      {
        prompt: 'Where is the key?',
        options: ['Under the bed', 'On the sofa', 'In his coat pocket'],
        correctIndex: 2,
        explanation: 'Ben puts his hand in his coat pocket and "the key is there!"',
      },
      {
        prompt: 'Ben misses the bus.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'The bus is just arriving, and Ben gets on it.',
      },
      {
        prompt: 'Where will Ben put the key next time?',
        options: ['On the hook by the door', 'In his bag', 'Under his bed'],
        correctIndex: 0,
        explanation: 'The last sentence says he will put it "on the hook by the door."',
      },
    ],
  },

  {
    slug: 'starting-a-new-job',
    title: 'Starting a New Job',
    summary: 'Carlos survives a difficult first day at a busy café.',
    topic: 'Work',
    levelSlug: 'basic',
    content: `On Monday morning, Carlos started his first job at a busy café in the city centre. He was nervous, so he arrived twenty minutes early. The manager, Ms. Patel, showed him the coffee machine, the cash register and the small kitchen at the back.

The first hour was difficult. Carlos dropped a cup and forgot one customer's order. He felt embarrassed, but Ms. Patel told him that everyone makes mistakes on their first day. She suggested writing each order on a notepad instead of trying to remember it.

By lunchtime, Carlos felt more confident. He learned the names of the regular customers and how they liked their coffee. When his shift ended at four o'clock, he was tired but proud. He could not wait to come back the next day.`,
    questions: [
      {
        prompt: 'Why did Carlos arrive early?',
        options: ['He was nervous', 'The manager asked him to', 'He missed his usual bus'],
        correctIndex: 0,
        explanation: '"He was nervous, so he arrived twenty minutes early."',
      },
      {
        prompt: 'What advice did Ms. Patel give Carlos?',
        options: ['Work faster', 'Write each order on a notepad', 'Ask customers to repeat their order'],
        correctIndex: 1,
        explanation: 'She suggested writing each order on a notepad instead of trying to remember it.',
      },
      {
        prompt: 'Carlos made no mistakes on his first day.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: "He dropped a cup and forgot one customer's order.",
      },
      {
        prompt: 'How did Carlos feel when his shift ended?',
        options: ['Angry and bored', 'Tired but proud', 'Ready to quit'],
        correctIndex: 1,
        explanation: 'The text says "he was tired but proud."',
      },
    ],
  },
  {
    slug: 'why-we-need-sleep',
    title: 'Why We Need Sleep',
    summary: 'What your brain and body are doing while you are asleep.',
    topic: 'Health',
    levelSlug: 'basic',
    content: `Most adults need between seven and nine hours of sleep every night, but many people get much less. Some think sleep is a waste of time. In fact, our bodies and brains are very busy while we sleep.

During sleep, the brain sorts the information we collected during the day. It decides what to keep and what to forget. This is why students who sleep well often remember their lessons better. The body also repairs muscles and makes us stronger against illness.

People who do not sleep enough may feel tired, find it hard to concentrate, and become angry more easily. To sleep better, doctors recommend going to bed at the same time each night, avoiding screens for an hour before bed, and keeping the bedroom dark and cool.`,
    questions: [
      {
        prompt: 'How much sleep do most adults need each night?',
        options: ['Five to six hours', 'Seven to nine hours', 'Ten to twelve hours'],
        correctIndex: 1,
        explanation: 'The first sentence says adults need "between seven and nine hours."',
      },
      {
        prompt: 'What does the brain do during sleep?',
        options: ['It stops working', "It sorts the day's information", 'It only produces dreams'],
        correctIndex: 1,
        explanation: 'The brain "sorts the information we collected during the day."',
      },
      {
        prompt: 'Not sleeping enough can make it hard to concentrate.',
        options: TRUE_FALSE,
        correctIndex: 0,
        explanation: 'People who do not sleep enough may "find it hard to concentrate."',
      },
      {
        prompt: 'Which tip is NOT given in the text?',
        options: [
          'Go to bed at the same time each night',
          'Avoid screens before bed',
          'Drink coffee in the evening',
        ],
        correctIndex: 2,
        explanation: 'Coffee is never mentioned. The other two tips are recommended by doctors.',
      },
    ],
  },
  {
    slug: 'the-weekend-market',
    title: 'The Weekend Market',
    summary: 'A car park becomes the heart of a small town every Saturday.',
    topic: 'Community',
    levelSlug: 'basic',
    content: `Every Saturday morning, the car park behind the town library becomes a lively market. Farmers from nearby villages arrive early to set up their stalls. By eight o'clock, the tables are full of fresh vegetables, bread, cheese, honey and flowers.

Aisha goes to the market with her father each week. They bring their own bags because the market tries to reduce plastic waste. Aisha's favourite stall sells homemade jam. The owner, an old man called Mr. Green, always lets her taste a new flavour.

The market is not only a place to shop. Neighbours meet, chat and drink tea together. Local musicians often play songs near the entrance. For many people in the town, Saturday would not feel the same without it.`,
    questions: [
      {
        prompt: 'Where is the market held?',
        options: ['In the town square', 'Behind the town library', 'Inside a shopping centre'],
        correctIndex: 1,
        explanation: 'It takes place in "the car park behind the town library."',
      },
      {
        prompt: 'Why do Aisha and her father bring their own bags?',
        options: ['The market sells no bags', 'To reduce plastic waste', 'Their bags are bigger'],
        correctIndex: 1,
        explanation: 'They bring bags "because the market tries to reduce plastic waste."',
      },
      {
        prompt: 'What does Mr. Green sell?',
        options: ['Honey', 'Homemade jam', 'Flowers'],
        correctIndex: 1,
        explanation: "Aisha's favourite stall, owned by Mr. Green, sells homemade jam.",
      },
      {
        prompt: 'The market is only a place to buy food.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'It is "not only a place to shop": neighbours meet and musicians play.',
      },
    ],
  },

  {
    slug: 'the-power-of-small-habits',
    title: 'The Power of Small Habits',
    summary: 'Why ten minutes a day beats a burst of motivation.',
    topic: 'Psychology',
    levelSlug: 'intermediate',
    content: `When people want to change their lives, they often set enormous goals: run a marathon, learn a language in three months, or write a novel by summer. Yet research on behaviour suggests that big changes usually come from small, repeated actions rather than sudden bursts of motivation.

A habit forms when an action is linked to a reliable cue. If you read two pages every morning immediately after making coffee, the coffee eventually becomes a reminder to read. Over time, the behaviour requires less willpower because it becomes automatic. Studies indicate that this process typically takes several weeks, although the exact time varies greatly between individuals.

Small habits are also easier to maintain on difficult days. Missing a single day rarely matters; what matters is returning to the routine quickly. Many people find it helpful to track their progress visually, for example by marking a calendar. Seeing an unbroken chain of marked days creates a sense of achievement and a reason not to stop.

The lesson for language learners is encouraging. Reading for ten minutes a day may seem insignificant, but over a year it adds up to more than sixty hours of practice, enough to make a remarkable difference in speed, vocabulary and confidence.`,
    questions: [
      {
        prompt: 'According to the text, where do big changes usually come from?',
        options: ['Sudden bursts of motivation', 'Small, repeated actions', 'Setting enormous goals'],
        correctIndex: 1,
        explanation:
          'Research suggests big changes come "from small, repeated actions rather than sudden bursts of motivation."',
      },
      {
        prompt: 'What is the role of a cue in forming a habit?',
        options: [
          'It rewards you afterwards',
          'It reminds you to perform the action',
          'It measures your progress',
        ],
        correctIndex: 1,
        explanation: 'In the example, making coffee "becomes a reminder to read."',
      },
      {
        prompt: 'Missing one day usually ruins a habit.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation:
          '"Missing a single day rarely matters; what matters is returning to the routine quickly."',
      },
      {
        prompt: 'How much practice does ten minutes a day add up to over a year?',
        options: ['About ten hours', 'About thirty hours', 'More than sixty hours'],
        correctIndex: 2,
        explanation: 'The final paragraph says it "adds up to more than sixty hours of practice."',
      },
    ],
  },
  {
    slug: 'how-bees-help-our-food-supply',
    title: 'How Bees Help Our Food Supply',
    summary: 'A third of what we eat depends on a tiny insect that is in trouble.',
    topic: 'Science',
    levelSlug: 'intermediate',
    content: `Bees are small, but their work is essential to the food on our plates. As a bee moves from flower to flower collecting nectar, tiny grains of pollen stick to its hairy body. When it lands on the next flower, some of this pollen rubs off. This transfer, called pollination, allows many plants to produce fruit and seeds.

Scientists estimate that roughly one third of the food humans eat depends, at least partly, on pollinators such as bees. Apples, almonds, strawberries and coffee are only a few examples. Without pollination, harvests of these crops would shrink dramatically, and prices would rise.

Unfortunately, bee populations in many regions have declined in recent decades. Researchers point to several causes working together: the loss of wild flowers due to intensive farming, the use of certain pesticides, diseases spread by parasites, and changes in climate that disturb the timing between flowers blooming and bees becoming active.

The good news is that ordinary people can help. Planting a variety of flowers, leaving part of a garden wild, and avoiding chemical sprays all provide food and shelter for bees. Some cities have even started placing hives on the roofs of buildings.`,
    questions: [
      {
        prompt: 'What is pollination?',
        options: [
          'Bees producing honey',
          'The transfer of pollen between flowers',
          'Bees building their hives',
        ],
        correctIndex: 1,
        explanation: 'Pollen rubbing off on the next flower is "this transfer, called pollination."',
      },
      {
        prompt: 'Roughly how much of our food depends at least partly on pollinators?',
        options: ['One tenth', 'One third', 'Almost all of it'],
        correctIndex: 1,
        explanation: 'Scientists estimate "roughly one third of the food humans eat."',
      },
      {
        prompt: 'Which cause of bee decline is mentioned?',
        options: ['Too many wild flowers', 'The use of certain pesticides', 'A shortage of beekeepers'],
        correctIndex: 1,
        explanation: 'The text lists lost wild flowers, certain pesticides, parasites and climate change.',
      },
      {
        prompt: 'The text says individuals cannot do anything to help bees.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: '"The good news is that ordinary people can help," for example by planting flowers.',
      },
    ],
  },
  {
    slug: 'remote-work-freedom-and-challenges',
    title: 'Remote Work: Freedom and Challenges',
    summary: 'What we gained, and lost, when the office moved to the kitchen table.',
    topic: 'Work',
    levelSlug: 'intermediate',
    content: `Before 2020, working from home was a privilege enjoyed by a relatively small number of employees. Within a few months, it became normal for millions. Several years later, many companies have settled on a hybrid model, where staff spend part of the week in the office and part at home.

Supporters of remote work highlight its flexibility. Without a daily commute, employees save time and money, and many report that they can concentrate better in a quiet home environment. Companies, meanwhile, can recruit talented people who live far from their offices.

However, the arrangement is not without drawbacks. Some workers feel isolated and miss the informal conversations that happen naturally in an office. Others struggle to separate work from personal life when their kitchen table is also their desk. Managers sometimes find it harder to build trust and to notice when a team member needs support.

Experts suggest that the most successful remote teams communicate deliberately. They agree on clear working hours, schedule regular video calls, and create online spaces for casual chat. In the end, the question is not simply whether remote work is good or bad, but how it can be organised so that both people and organisations benefit.`,
    questions: [
      {
        prompt: 'What is a hybrid model?',
        options: [
          'Working only from home',
          'Splitting the week between home and the office',
          'Working in several different offices',
        ],
        correctIndex: 1,
        explanation: 'In a hybrid model "staff spend part of the week in the office and part at home."',
      },
      {
        prompt: 'Which benefit of remote work is mentioned?',
        options: ['Higher salaries', 'No daily commute', 'Longer holidays'],
        correctIndex: 1,
        explanation: '"Without a daily commute, employees save time and money."',
      },
      {
        prompt: 'What problem do some remote workers experience?',
        options: ['Feeling isolated', 'Too many face-to-face meetings', 'Travelling too often'],
        correctIndex: 0,
        explanation: '"Some workers feel isolated and miss the informal conversations" of an office.',
      },
      {
        prompt: 'Experts recommend that remote teams avoid video calls.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'Successful teams "schedule regular video calls."',
      },
    ],
  },

  {
    slug: 'the-attention-economy',
    title: 'The Attention Economy',
    summary: 'How your focus became the most valuable product on your phone.',
    topic: 'Technology',
    levelSlug: 'advanced',
    content: `Every free app on your phone is competing for the same scarce resource: your attention. In what economists and technologists describe as the attention economy, the time and focus of users have become a commodity that can be measured, packaged and sold to advertisers. The more minutes a platform captures, the more valuable it becomes.

To maximise engagement, designers draw on decades of behavioural research. Infinite scrolling removes natural stopping points; notifications exploit our sensitivity to social signals; and variable rewards, such as the unpredictable appearance of a like, a message or an interesting post, operate on the same psychological principle that makes gambling compelling. None of these techniques is inherently sinister, but together they create environments that are remarkably difficult to leave.

Critics argue that the consequences extend beyond lost hours. Fragmented attention may undermine the capacity for sustained concentration, the very capacity required for deep reading, complex problem-solving and thoughtful public debate. Some researchers caution, however, that the evidence is still contested, and that moral panics have accompanied almost every new medium, from novels in the eighteenth century to television in the twentieth.

Whatever the long-term effects, individuals are not powerless. Disabling non-essential notifications, scheduling periods without devices, and deliberately choosing long-form material over endless feeds can restore a degree of control. Reading practice itself is a form of resistance: each uninterrupted page trains the mind to stay with a single line of thought.

Ultimately, the attention economy raises a question that is as much ethical as technical. If attention is the raw material of our intellectual and emotional lives, who should have the right to harvest it, and on what terms?`,
    questions: [
      {
        prompt: 'In the attention economy, what is treated as a commodity?',
        options: ["Users' time and focus", 'Smartphone hardware', 'Advertising agencies'],
        correctIndex: 0,
        explanation: '"The time and focus of users have become a commodity" sold to advertisers.',
      },
      {
        prompt: 'Why does the author compare variable rewards to gambling?',
        options: [
          'Both involve spending money',
          'Both rely on unpredictable rewards',
          'Both are restricted by law',
        ],
        correctIndex: 1,
        explanation:
          'Unpredictable likes and messages work "on the same psychological principle that makes gambling compelling."',
      },
      {
        prompt: 'What do some researchers caution about?',
        options: [
          'The evidence of harm is still contested',
          'Television was proven harmless',
          'Novels caused lasting damage',
        ],
        correctIndex: 0,
        explanation:
          'They note "the evidence is still contested" and that moral panics accompany every new medium.',
      },
      {
        prompt: 'The author suggests that reading practice can help resist fragmented attention.',
        options: TRUE_FALSE,
        correctIndex: 0,
        explanation: '"Reading practice itself is a form of resistance."',
      },
      {
        prompt: 'What kind of question does the attention economy ultimately raise?',
        options: ['A purely technical one', 'An ethical as well as technical one', 'A purely economic one'],
        correctIndex: 1,
        explanation: 'It "raises a question that is as much ethical as technical."',
      },
    ],
  },
  {
    slug: 'why-cities-are-planting-forests',
    title: 'Why Cities Are Planting Forests',
    summary: 'Trees are moving from decoration to critical urban infrastructure.',
    topic: 'Environment',
    levelSlug: 'advanced',
    content: `For most of the twentieth century, urban planning treated trees as decoration: pleasant, but expendable whenever a road needed widening. That attitude is changing rapidly. From Milan to Singapore, municipal governments now regard urban forests as critical infrastructure, comparable in importance to drainage systems or public transport.

The reasons are partly climatic. Dense concentrations of concrete and asphalt absorb heat during the day and release it at night, producing what scientists call the urban heat island effect. Neighbourhoods without tree cover can be several degrees hotter than nearby parks, a difference that becomes life-threatening during heatwaves, particularly for elderly residents. A mature tree, by contrast, cools its surroundings through shade and through the evaporation of water from its leaves.

Trees deliver other, less visible benefits. Their roots help soil absorb heavy rainfall, reducing the risk of flash floods. Their canopies filter certain pollutants from the air. A growing body of research also links access to green space with lower stress levels and improved mental health, although disentangling cause from correlation remains challenging.

Yet planting is the easy part. Young trees in harsh urban conditions frequently die within a few years unless they receive sustained care, adequate space for their roots, and species suited to the local climate. Equity is another concern: wealthier districts have historically enjoyed far more greenery than poorer ones, so ambitious planting programmes risk reinforcing inequality unless they deliberately prioritise neglected areas.

The emerging consensus is that a city's tree canopy should be managed with the same long-term planning as any other public asset: measured, maintained and distributed fairly.`,
    questions: [
      {
        prompt: 'How did twentieth-century urban planning usually treat trees?',
        options: ['As critical infrastructure', 'As expendable decoration', 'As protected heritage'],
        correctIndex: 1,
        explanation: 'Planning "treated trees as decoration: pleasant, but expendable."',
      },
      {
        prompt: 'What causes the urban heat island effect?',
        options: [
          'Too many city parks',
          'Concrete and asphalt absorbing and releasing heat',
          'Heavy rainfall on dry soil',
        ],
        correctIndex: 1,
        explanation: 'Concrete and asphalt "absorb heat during the day and release it at night."',
      },
      {
        prompt: 'The author says green space has been proven to cause better mental health.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation:
          'Research links the two, but "disentangling cause from correlation remains challenging."',
      },
      {
        prompt: 'Why is equity a concern in tree-planting programmes?',
        options: [
          'Poorer districts have historically had less greenery',
          'Trees are too expensive to buy',
          'Wealthy residents oppose planting',
        ],
        correctIndex: 0,
        explanation:
          'Wealthier districts have "enjoyed far more greenery than poorer ones," so programmes may reinforce inequality.',
      },
    ],
  },
  {
    slug: 'the-myth-of-multitasking',
    title: 'The Myth of Multitasking',
    summary: 'Your brain is not doing two things at once. It is switching, and paying for it.',
    topic: 'Psychology',
    levelSlug: 'advanced',
    content: `Many people take pride in their ability to multitask: answering emails during meetings, listening to podcasts while studying, or texting while watching a film. Cognitive science, however, paints a less flattering picture. For tasks that demand conscious thought, the human brain does not genuinely perform two activities at once; it switches rapidly between them.

Each switch carries a cost. When attention moves from one task to another, the brain must disengage from the first set of goals and rules and load the second. Laboratory experiments consistently show that these transitions slow people down and increase errors, even when the switching feels effortless. The effect is magnified when the tasks are complex or unfamiliar, which is precisely when accuracy matters most.

Paradoxically, people who multitask most frequently do not appear to become better at it. Several studies have found that heavy media multitaskers perform worse on tests of filtering irrelevant information than those who rarely multitask, although researchers continue to debate whether multitasking causes this weakness or whether easily distracted people are simply drawn to it.

There are genuine exceptions. Activities that have become highly automatic, such as walking or folding laundry, can be combined with conversation with little penalty. The problems arise when two tasks compete for the same mental resources. Reading and listening to speech, for example, both rely heavily on language processing.

For readers, the implication is straightforward. Comprehension depends on holding ideas in working memory long enough to connect them. Every interruption risks losing that thread. Reading in a single, focused block is not merely more pleasant; it is measurably more efficient.`,
    questions: [
      {
        prompt: 'What does the brain actually do when "multitasking" on demanding tasks?',
        options: ['Performs both at once', 'Switches rapidly between them', 'Ignores one task completely'],
        correctIndex: 1,
        explanation:
          'The brain "does not genuinely perform two activities at once; it switches rapidly between them."',
      },
      {
        prompt: 'What happens when attention switches between tasks?',
        options: [
          'Speed and accuracy improve',
          'People slow down and make more errors',
          'Nothing measurable changes',
        ],
        correctIndex: 1,
        explanation: 'Experiments show transitions "slow people down and increase errors."',
      },
      {
        prompt: 'What do researchers still debate about heavy multitaskers?',
        options: [
          'Whether multitasking causes their weaker filtering',
          'Whether they really multitask',
          'Whether they enjoy multitasking',
        ],
        correctIndex: 0,
        explanation:
          'It is unclear "whether multitasking causes this weakness or whether easily distracted people are simply drawn to it."',
      },
      {
        prompt: 'Walking while talking is given as an example that carries little penalty.',
        options: TRUE_FALSE,
        correctIndex: 0,
        explanation:
          'Highly automatic activities such as walking "can be combined with conversation with little penalty."',
      },
    ],
  },
];
