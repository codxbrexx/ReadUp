export interface Lesson {
  id: string;
  word: string;
  parts: string[];
  cue: string;
  meaning: string;
  sentence: string;
  story: string;
  question: string;
  choices: [string, string, string];
  answer: string;
  hint: string;
  evidence: string;
}

export const LESSONS: Lesson[] = [
  {
    id: 'mat',
    word: 'mat',
    parts: ['m', 'a', 't'],
    cue: 'Hum the m. Open your mouth for the short a in apple. End with a quick t. Slide the sounds together.',
    meaning: 'A small covering for the floor',
    sentence: 'The mat is red.',
    story: 'Sam puts the mat by the door. The cat sits on it.',
    question: 'Where does Sam put the mat?',
    choices: ['On the bed', 'By the door', 'In a bag'],
    answer: 'By the door',
    hint: 'Look for the place in the sentence that starts with Sam.',
    evidence: 'Sam puts the mat by the door.',
  },
  {
    id: 'sun',
    word: 'sun',
    parts: ['s', 'u', 'n'],
    cue: 'Stretch the s. Use the short u in cup, then hum the n. Say the whole word.',
    meaning: 'The star that gives us daylight',
    sentence: 'The sun is up.',
    story: 'Kim sits in the sun. Her dog naps in the shade.',
    question: 'Who naps in the shade?',
    choices: ['Kim', 'Her cat', 'Her dog'],
    answer: 'Her dog',
    hint: 'Read the last sentence and find who takes a nap.',
    evidence: 'Her dog naps in the shade.',
  },
  {
    id: 'cup',
    word: 'cup',
    parts: ['c', 'u', 'p'],
    cue: 'Here c makes the k sound in kit. Add the short u in sun. Close your lips for p, then let go.',
    meaning: 'Something you can drink from',
    sentence: 'My cup is full.',
    story: 'I tip the cup. Water runs onto the mat. I get a rag.',
    question: 'What spills from the cup?',
    choices: ['Water', 'Milk', 'Juice'],
    answer: 'Water',
    hint: 'Read what runs onto the mat.',
    evidence: 'Water runs onto the mat.',
  },
  {
    id: 'fish',
    word: 'fish',
    parts: ['f', 'i', 'sh'],
    cue: 'Start with f, then the short i in sit. The letters s and h together make one sound, as in hush.',
    meaning: 'An animal with fins that lives in water',
    sentence: 'A fish swims past.',
    story: 'Ben sits by the pond. A fin pops up. Ben stays still to watch.',
    question: 'Why does Ben stay still?',
    choices: ['To sleep', 'To watch the fish', 'To tie a shoe'],
    answer: 'To watch the fish',
    hint: 'Look at the words after “stays still”.',
    evidence: 'Ben stays still to watch.',
  },
  {
    id: 'shop',
    word: 'shop',
    parts: ['sh', 'o', 'p'],
    cue: 'Start with the sh at the end of fish. Add the short o in hot and finish with p.',
    meaning: 'A place where people buy things',
    sentence: 'The shop sells hats.',
    story: 'Lin tries a blue hat. It fits. She pays for it and wears it home.',
    question: 'What does Lin wear home?',
    choices: ['A red coat', 'A blue scarf', 'A blue hat'],
    answer: 'A blue hat',
    hint: 'Read what Lin tries on at the start.',
    evidence: 'Lin tries a blue hat.',
  },
  {
    id: 'frog',
    word: 'frog',
    parts: ['f', 'r', 'o', 'g'],
    cue: 'Slide from f into r without adding a vowel between them. Add the short o in hot and the g in go.',
    meaning: 'A small animal that hops and starts life as a tadpole',
    sentence: 'One frog hops away.',
    story: 'A frog sits on a wet log. A bird lands beside it. The frog jumps into the pond.',
    question: 'Where does the frog go when the bird lands?',
    choices: ['Into the pond', 'Under a hat', 'Up a tree'],
    answer: 'Into the pond',
    hint: 'Look for the place in the last sentence.',
    evidence: 'The frog jumps into the pond.',
  },
];
