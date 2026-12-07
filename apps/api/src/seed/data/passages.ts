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
  {
    slug: 'the-secret-life-of-soil',
    title: 'The Secret Life of Soil',
    summary: 'How underground fungi and microbes turn bare dirt into a living network.',
    topic: 'Science',
    levelSlug: 'basic',
    content: `Most people walk over soil every day without thinking about what happens beneath their shoes. To the eye, a handful of garden dirt looks quiet and still. Under a microscope, however, that same handful is as busy as a crowded city. Billions of bacteria, tiny worms, and thread-like fungi live together in the dark, trading food and keeping plants healthy.

For a long time, farmers treated soil like a simple sponge. You poured water and chemical food in, and crops pulled them out. Modern science tells a richer story. Plants do not feed themselves alone. Instead, their roots form partnerships with underground fungi called mycorrhizae. The fungi wrap around the roots and stretch far into the ground, reaching water and minerals that the plant could never find on its own.

In return, the plant shares something the fungi cannot make: sugar. Using sunlight, leaves turn air and water into sweet energy and send a generous share down to the roots. Both partners win. A tree connected to this underground network often grows faster and survives dry summers better than a tree growing alone.

Even more surprising, these fungal threads can link different plants together. Scientists have tracked carbon moving from tall, sunlit trees through fungal highways to young saplings sitting in deep shade. When insects attack one plant, chemical warning signals can travel through the soil, giving nearby plants time to prepare their defenses.

Healthy soil also acts like a giant sponge during heavy rain. Roots and tiny soil creatures leave behind small tunnels that let water sink deep underground instead of washing away the topsoil. In places where heavy machines pack the earth tight or strong chemicals kill the microbes, rain runs off the surface and causes floods.

Protecting soil does not require complicated tools. Leaving dead leaves on the ground, planting different crops each season, and digging less often all help the hidden community below. When we take care of the life in the soil, the soil takes care of the food on our table.

The next time you see a quiet forest or a small vegetable patch, remember that the most important work is happening out of sight. Beneath the surface, an ancient network is trading, warning, and building the foundation for almost everything that grows on land.`,
    questions: [
      {
        prompt: 'What do mycorrhizal fungi give to plant roots?',
        options: [
          'Sunlight and fresh air',
          'Water and minerals from deep in the ground',
          'Protection from heavy machines',
        ],
        correctIndex: 1,
        explanation:
          'The fungi stretch into the ground to reach water and minerals that roots cannot find alone.',
      },
      {
        prompt: 'What do plants share with the fungi in return?',
        options: ['Sugar made using sunlight', 'Dead leaves', 'Chemical warnings'],
        correctIndex: 0,
        explanation: 'Leaves turn air and water into sugar and send a share down to the roots.',
      },
      {
        prompt: 'Digging the soil more often helps underground tunnels stay strong.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation: 'The passage says digging less often helps protect the hidden community in the soil.',
      },
      {
        prompt: 'How does healthy soil help during heavy rain?',
        options: [
          'It blocks water from entering the ground',
          'Small tunnels let water sink deep underground',
          'It turns rainwater into sugar',
        ],
        correctIndex: 1,
        explanation:
          'Roots and soil creatures leave small tunnels that let rain sink in instead of running off.',
      },
    ],
  },
  {
    slug: 'how-maps-shaped-our-world',
    title: 'How Maps Shaped Our World',
    summary: 'Why every flat map tells a slightly different story about the Earth.',
    topic: 'History',
    levelSlug: 'intermediate',
    content: `Before satellites circled the Earth, drawing an accurate map was one of the hardest problems in science. Sailors crossed open oceans with wooden ships, magnetic compasses, and sightings of the stars. A single mistake in measuring distance or coastline could send a ship onto hidden rocks hundreds of miles from where the crew expected land.

Even today, every flat map of our round planet involves a compromise. Imagine peeling an orange and trying to press the skin completely flat on a table without tearing or stretching it. You cannot do it. Cartographers face the exact same geometric rule: a curved sphere cannot be flattened onto paper without distorting either shapes, areas, distances, or directions.

In 1569, the Flemish geographer Gerardus Mercator solved a practical problem for sailors. His map projection stretched landmasses further from the equator so that any straight line drawn on the chart represented a constant compass bearing. For navigation at sea, this was a breakthrough. A captain could plot a straight course across an ocean using only a ruler and a compass.

However, the Mercator projection had an unintended side effect in classrooms. Because it stretches areas near the poles, Greenland appears roughly the same size as Africa, even though Africa is actually fourteen times larger. Generations of students grew up with a distorted mental picture of the globe simply because a tool built for ocean navigation became the standard wall map.

Alternative projections try to fix this bias. The Gall-Peters projection preserves the true relative area of every country, making Africa and South America look appropriately vast, though it stretches their shapes vertically. Meanwhile, the Robinson and Winkel tripel projections balance small errors in both size and shape to give a more natural view of the whole Earth.

Modern digital maps have changed how we experience geography yet again. When you zoom out on a phone screen, many mapping apps now smoothly transition from a flat street grid into a three-dimensional globe. For the first time in history, everyday travellers can inspect both local street corners and true planetary proportions in a single tool.

Still, no map is purely neutral. Mapmakers always choose what to include, what to leave out, and which place sits at the center. Learning to read a map critically means remembering that every chart is a model designed for a specific purpose, rather than the world itself.`,
    questions: [
      {
        prompt: 'Why did Gerardus Mercator design his 1569 map projection?',
        options: [
          'To show the exact relative area of every continent',
          'So sailors could plot a constant compass course as a straight line',
          'To fit maps onto early phone screens',
        ],
        correctIndex: 1,
        explanation:
          'On a Mercator chart, a straight line represented a constant compass bearing for ocean navigation.',
      },
      {
        prompt: 'What distortion is caused by the Mercator projection?',
        options: [
          'Regions near the equator look much larger than they are',
          'Landmasses near the poles appear much larger than their true area',
          'Oceans are removed from the map',
        ],
        correctIndex: 1,
        explanation:
          'Mercator stretches areas near the poles, making Greenland look roughly as large as Africa.',
      },
      {
        prompt: 'A flat map can preserve shape, area, distance, and direction all at the same time.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation:
          'The passage explains that flattening a sphere always requires distorting at least one of those properties.',
      },
      {
        prompt: 'What is the main advantage of the Gall-Peters projection?',
        options: [
          'It preserves the true relative area of countries',
          'It keeps compass bearings perfectly straight',
          'It eliminates all shape distortion',
        ],
        correctIndex: 0,
        explanation: 'Gall-Peters preserves true relative area, even though it stretches shapes vertically.',
      },
    ],
  },
  {
    slug: 'the-architecture-of-memory',
    title: 'The Architecture of Memory',
    summary:
      'How sleep, retrieval practice, and spaced repetition turn fragile impressions into lasting knowledge.',
    topic: 'Science',
    levelSlug: 'advanced',
    content: `Most learners treat memory as a passive warehouse: you read a chapter, store the facts on a mental shelf, and retrieve them unchanged whenever an exam arrives. Cognitive neuroscience suggests a far more dynamic picture. Human memory is not a static archive; it is a living, reconstructive process in which every act of recall subtly reshapes the trace it retrieves.

When you first encounter a new idea or vocabulary item, the experience depends heavily on the hippocampus, a seahorse-shaped structure deep in the temporal lobe. The hippocampus acts as a rapid indexing system, binding together sights, sounds, and meanings into a temporary episode. Yet this initial trace is fragile. Without reinforcement, competing experiences quickly overwrite it, which explains why cramming the night before a test produces rapid forgetting once the exam is over.

Long-term retention requires systems consolidation, a slower dialogue between the hippocampus and the neocortex. During deep slow-wave sleep, the brain replays compressed versions of recent experiences, firing the same neural patterns that were active during waking study. Over nights and weeks, this replay gradually shifts responsibility from the temporary hippocampal index to durable, distributed networks across the cortex. Sleep is therefore not merely rest after learning; it is an essential biological stage of learning itself.

Equally decisive is how we study while awake. Decades of classroom and laboratory experiments demonstrate that passive re-reading creates an illusion of competence. Because a familiar page flows smoothly under the eye, the reader mistakes recognition for mastery. Active retrieval—forcing the brain to reconstruct an answer from memory before checking the source—produces dramatically stronger retention, even when the learner makes mistakes during practice.

Psychologists call this phenomenon the testing effect, and it pairs naturally with spaced repetition. When a memory trace is tested just as it begins to fade, the effort required to retrieve it signals to the brain that the information remains valuable. Each successful retrieval strengthens the pathway and extends the interval before the next review is needed. Algorithms such as Leitner boxes and modern spaced-repetition schedulers exploit this principle by focusing attention on difficult items while allowing well-learned material to rest.

Emotional relevance and rich context also anchor new knowledge. Isolated facts without connections are easily lost, whereas ideas linked to concrete examples, vivid imagery, or personal questions gain multiple retrieval routes. When you encounter an unfamiliar word inside a compelling story, your brain encodes not only its definition but also the scene, tone, and problem it helped describe.

For readers aiming to build both speed and depth, these findings carry a practical lesson. Finishing a book quickly means little if its arguments evaporate by Friday. Pausing briefly at the end of a section to summarize the main claim in your own words, revisiting challenging vocabulary after a night of sleep, and spacing reviews across days rather than hours transform reading from fleeting entertainment into durable understanding.

Ultimately, memory rewards effortful engagement over effortless exposure. By respecting how the brain consolidates, tests, and connects information, learners can read more ambitiously and retain far more of what matters.`,
    questions: [
      {
        prompt: 'What role does the hippocampus play when you first learn something new?',
        options: [
          'It permanently stores all sensory details without help',
          'It acts as a rapid, temporary indexing system',
          'It blocks competing memories during sleep',
        ],
        correctIndex: 1,
        explanation:
          'The hippocampus acts as a rapid indexing system that binds an experience into a fragile, temporary trace.',
      },
      {
        prompt: 'Why can passive re-reading mislead learners?',
        options: [
          'It prevents the brain from entering slow-wave sleep',
          'Fluency with a familiar page creates an illusion of competence',
          'It damages distributed networks in the neocortex',
        ],
        correctIndex: 1,
        explanation: 'Because familiar text reads smoothly, learners mistake recognition for true mastery.',
      },
      {
        prompt: 'According to the passage, sleep is merely a period of rest after learning is finished.',
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation:
          'During slow-wave sleep, the brain replays recent experiences for systems consolidation, making sleep an essential stage of learning.',
      },
      {
        prompt: 'Why is spaced repetition effective when paired with active retrieval?',
        options: [
          'Testing a fading memory signals that the information is worth strengthening',
          'It eliminates the need for any context or examples',
          'It keeps all items in the hippocampus indefinitely',
        ],
        correctIndex: 0,
        explanation:
          'Retrieving a memory just as it begins to fade requires effort, which strengthens the pathway and extends the next interval.',
      },
    ],
  },
  {
    slug: 'the-long-voyage-of-polynesian-navigators',
    title: 'The Long Voyage of Polynesian Navigators',
    summary:
      'How Pacific islanders crossed thousands of miles of open ocean without compasses or written charts.',
    topic: 'History',
    levelSlug: 'intermediate',
    content: `Long before European ships ventured out of sight of land, Polynesian navigators were sailing double-hulled canoes across the largest ocean on Earth. Stretching from Hawaii in the north to New Zealand in the south and Easter Island in the east, the Polynesian Triangle covers an area larger than North America. Settling these distant specks of land required far more than lucky drifting against the wind; it demanded a sophisticated system of non-instrument navigation.

Without magnetic compasses, sextants, or paper charts, master navigators—known in some traditions as wayfinders—turned the sky and the sea itself into a living instrument. Training began in childhood and took decades. Apprentices memorized star paths on dry land using pebbles or woven mats before ever taking responsibility for a crew on the open Pacific.

The night sky served as a giant compass. Because stars rise in the east and set in the west along predictable paths, a navigator could steer toward a rising star near the horizon. As that star climbed too high to guide the bow, the wayfinder shifted to the next star rising in the same direction, creating a continuous "star compass" through the night. When clouds hid the stars, navigators relied on the steady rhythm of ocean swells.

Unlike local wind waves that change direction within hours, deep ocean swells are generated by distant weather systems and travel in consistent lines for days. By feeling how the canoe rolled and pitched beneath their feet, experienced navigators could detect three or four overlapping swell patterns at once—even in pitch darkness—and hold a steady course across hundreds of miles.

Finding an island across an empty horizon was just as ingenious. Wayfinders looked for subtle clues that extended an island's "target" far beyond its beaches. Seabirds such as fairy terns and noddies fly out to fish at dawn and return to land at dusk, pointing straight toward an unseen atoll. Greenish reflections on the underside of clouds could reveal a shallow lagoon miles away, while disrupted wave patterns signaled that swells were bouncing off a hidden coastline.

In the twentieth century, some skeptics doubted that ancient canoes could intentionally sail against prevailing winds across such vast distances. To test the tradition, Hawaiian and Micronesian voyagers built the Hokule'a, a full-scale replica of a traditional double-hulled voyaging canoe, and sailed it from Hawaii to Tahiti in 1976 without a single modern instrument on board.

The voyage succeeded triumphantly and sparked a cultural revival across the Pacific. Today, a new generation of wayfinders continues to cross open ocean using stars, swells, birds, and clouds—proving that some of humanity's greatest scientific achievements were carried not in books, but in memory, observation, and seamanship.`,
    questions: [
      {
        prompt: 'How did Polynesian wayfinders use stars to steer at night?',
        options: [
          'They followed a single star near the horizon all night long',
          'They shifted from one rising star to the next along the same path',
          'They measured star height with brass sextants',
        ],
        correctIndex: 1,
        explanation:
          'As one star climbed too high, the navigator shifted to the next star rising in the same direction.',
      },
      {
        prompt: 'Why were ocean swells useful when clouds covered the sky?',
        options: [
          'Swells travel in consistent lines for days and can be felt through the canoe',
          'Swells always point directly north',
          'Swells only appear near shallow lagoons',
        ],
        correctIndex: 0,
        explanation:
          'Deep ocean swells travel consistently for days, allowing navigators to feel the canoe’s roll and hold a course.',
      },
      {
        prompt: "The 1976 voyage of the Hokule'a relied on a hidden GPS backup to reach Tahiti.",
        options: TRUE_FALSE,
        correctIndex: 1,
        explanation:
          "The Hokule'a sailed from Hawaii to Tahiti in 1976 without any modern instruments on board.",
      },
      {
        prompt: 'Which clue helped navigators spot unseen islands from miles away?',
        options: [
          'Seabirds flying back toward land at dusk and lagoon reflections on clouds',
          'Magnetic needles floating in bowls of water',
          'Changes in salt taste in the air',
        ],
        correctIndex: 0,
        explanation:
          'Seabirds returning at dusk, greenish cloud reflections, and reflected swells all pointed toward unseen islands.',
      },
    ],
  },
];
