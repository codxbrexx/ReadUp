export interface LadderPack {
  id: string;
  band: string;
  title: string;
  start: string;
  goal: string;
  /** Reviewed words in this pack along with learner-friendly definitions. */
  lexicon: Record<string, string>;
}

export const LADDER_PACKS: LadderPack[] = [
  {
    id: 'ladder-cat-dog',
    band: 'Foundations / A1',
    title: 'Cat to Dog',
    start: 'cat',
    goal: 'dog',
    lexicon: {
      cat: 'A small furry pet that purrs.',
      cot: 'A light, narrow bed.',
      dot: 'A tiny round mark or point.',
      dog: 'A loyal pet that barks.',
      cog: 'A toothed wheel inside a machine.',
      bog: 'Wet, muddy ground.',
      bat: 'A flying night animal, or a stick used in sport.',
      mat: 'A small rug placed on the floor.',
      bag: 'A container made of cloth or paper.',
    },
  },
  {
    id: 'ladder-cold-warm',
    band: 'A2 / B1',
    title: 'Cold to Warm',
    start: 'cold',
    goal: 'warm',
    lexicon: {
      cold: 'Having a low temperature.',
      cord: 'A strong thick string or rope.',
      card: 'A stiff piece of paper with information or a greeting.',
      ward: 'A separate room in a hospital or city district.',
      warm: 'Moderately hot in a pleasant way.',
      word: 'A single unit of language with meaning.',
      worm: 'A small soft creature without legs that lives in soil.',
      bold: 'Brave and confident.',
      hold: 'To keep something in your hands.',
    },
  },
  {
    id: 'ladder-head-tail',
    band: 'B1 / B2',
    title: 'Head to Tail',
    start: 'head',
    goal: 'tail',
    lexicon: {
      head: 'The top part of the body, or a leader.',
      heal: 'To become healthy again after an injury.',
      teal: 'A dark blue-green color.',
      tell: 'To communicate information in words.',
      tall: 'Having greater than average height.',
      tail: 'The back end of an animal or a coin.',
      hell: 'A place of extreme heat or trouble in stories.',
      hall: 'A large room or corridor inside a building.',
      heat: 'Warmth or high temperature.',
      meal: 'Food eaten at a regular time of day.',
    },
  },
];

export function diffPositions(a: string, b: string): number[] {
  const positions: number[] = [];
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) positions.push(i);
  }
  return positions;
}

/** BFS shortest path between two words in a ladder lexicon (each step changes 1 letter). */
export function findShortestLadderPath(pack: LadderPack, from: string, to: string): string[] | null {
  const start = from.toLowerCase();
  const goal = to.toLowerCase();
  if (!(start in pack.lexicon) || !(goal in pack.lexicon)) return null;
  if (start === goal) return [start];

  const words = Object.keys(pack.lexicon);
  const queue: string[][] = [[start]];
  const visited = new Set<string>([start]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1]!;
    for (const candidate of words) {
      if (visited.has(candidate)) continue;
      if (candidate.length === current.length && diffPositions(current, candidate).length === 1) {
        const nextPath = [...path, candidate];
        if (candidate === goal) return nextPath;
        visited.add(candidate);
        queue.push(nextPath);
      }
    }
  }
  return null;
}

export type LadderStepValidation =
  | { valid: true; word: string; changedIndex: number; meaning: string }
  | { valid: false; reason: string };

export function validateLadderStep(
  pack: LadderPack,
  currentWord: string,
  rawCandidate: string,
): LadderStepValidation {
  const candidate = rawCandidate.trim().toLowerCase();
  const current = currentWord.toLowerCase();

  if (!candidate) {
    return { valid: false, reason: 'Type a word before checking.' };
  }
  if (candidate.length !== current.length) {
    return {
      valid: false,
      reason: `“${candidate}” has ${candidate.length} letters; keep ${current.length} letters and change only one letter.`,
    };
  }
  const diffs = diffPositions(current, candidate);
  if (diffs.length === 0) {
    return { valid: false, reason: `“${candidate}” is the same word. Change one letter.` };
  }
  if (diffs.length > 1) {
    return {
      valid: false,
      reason: `Multiple positions changed (${diffs.length} letters differ from “${current}”). Change only one letter per step.`,
    };
  }
  const meaning = pack.lexicon[candidate];
  if (!meaning) {
    return {
      valid: false,
      reason: `“${candidate}” is outside this reviewed pack. Try another common ${current.length}-letter word.`,
    };
  }
  return {
    valid: true,
    word: candidate,
    changedIndex: diffs[0]!,
    meaning,
  };
}

export interface DetectiveSentence {
  id: string;
  text: string;
}

export interface DetectiveConclusion {
  id: string;
  label: string;
}

export interface DetectiveCase {
  id: string;
  band: string;
  title: string;
  question: string;
  sentences: DetectiveSentence[];
  conclusions: DetectiveConclusion[];
  /** Accepted [conclusionId, requiredClueSets[]] combinations. Each inner array is one sufficient clue set. */
  acceptedSolutions: Array<{
    conclusionId: string;
    requiredClues: string[];
    explanation: string;
  }>;
  hint: string;
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: 'case-wet-umbrella',
    band: 'A1 / A2',
    title: 'The Wet Umbrella',
    question: 'What tells us that Sam just walked in from the rain?',
    sentences: [
      { id: 's1', text: 'Sam came home at five o’clock and hung his coat on the hook.' },
      { id: 's2', text: 'He set a red canvas bag beside the hallway mirror.' },
      { id: 's3', text: 'A bright umbrella dripping water onto the tile floor leaned against the door.' },
      { id: 's4', text: 'A kettle was already humming quietly on the kitchen stove.' },
    ],
    conclusions: [
      { id: 'rain', label: 'It was raining outside when Sam arrived.' },
      { id: 'shopping', label: 'Sam carried groceries from the market.' },
      { id: 'guest', label: 'A neighbor had been waiting in the kitchen.' },
    ],
    acceptedSolutions: [
      {
        conclusionId: 'rain',
        requiredClues: ['s3'],
        explanation:
          'Sentence 3 gives direct evidence: the umbrella is dripping water onto the floor. The red bag (s2) and kettle (s4) are distractors.',
      },
    ],
    hint: 'Check what is leaving water on the floor near the door.',
  },
  {
    id: 'case-bridge-detour',
    band: 'B1',
    title: 'The Quiet Bus Stop',
    question: 'Why did nobody board the 8:15 bus at Old Bridge Stop?',
    sentences: [
      { id: 'b1', text: 'At 8:10, commuters gathered near the bakery across from Old Bridge.' },
      { id: 'b2', text: 'A yellow sign taped to the pole read: “Bridge closed Monday; Route 4 uses River Road.”' },
      { id: 'b3', text: 'Today is Monday, and a bakery delivery van pulled up to unload bread.' },
      { id: 'b4', text: 'By 8:20, the commuters had walked two blocks east toward River Road.' },
    ],
    conclusions: [
      { id: 'detour', label: 'Route 4 bypassed Old Bridge because of the Monday bridge closure.' },
      { id: 'late', label: 'The bus broke down before leaving the depot.' },
      { id: 'holiday', label: 'Buses do not run at all on Mondays.' },
    ],
    acceptedSolutions: [
      {
        conclusionId: 'detour',
        requiredClues: ['b2', 'b3'],
        explanation:
          'You need both the notice (b2: Route 4 uses River Road on Monday) and the day confirmation (b3: Today is Monday). The delivery van is a distractor.',
      },
      {
        conclusionId: 'detour',
        requiredClues: ['b2', 'b4'],
        explanation:
          'The detour sign (b2) together with commuters walking to River Road (b4) also supports the rerouted bus conclusion.',
      },
    ],
    hint: 'Pin the detour sign and a second clue showing the detour applied today.',
  },
  {
    id: 'case-conflicting-times',
    band: 'B2 / C1',
    title: 'Two Witness Notes',
    question: 'Can we determine with certainty who left the library book on the bench?',
    sentences: [
      { id: 'w1', text: 'A blue notebook was found on the garden bench at 3:30 PM.' },
      { id: 'w2', text: 'Witness A saw Mira reading a green paperback near the bench at 2:45 PM.' },
      { id: 'w3', text: 'Witness B remembers seeing Omar carrying a blue folder toward the gate at 3:10 PM.' },
      { id: 'w4', text: 'No witness saw anyone place a blue notebook on the bench.' },
    ],
    conclusions: [
      { id: 'uncertain', label: 'The evidence is insufficient to name the owner with certainty.' },
      { id: 'mira', label: 'Mira definitely left the blue notebook.' },
      { id: 'omar', label: 'Omar definitely left the blue notebook.' },
    ],
    acceptedSolutions: [
      {
        conclusionId: 'uncertain',
        requiredClues: ['w4'],
        explanation:
          'Good reading: Mira had a green paperback (w2), Omar carried a blue folder (w3), and no witness saw a notebook placed on the bench (w4).',
      },
    ],
    hint: 'Compare the items each person actually held and read Sentence 4 closely.',
  },
];

export type DetectiveEvaluation =
  | { status: 'solved'; explanation: string }
  | { status: 'missing-evidence'; message: string }
  | { status: 'wrong-conclusion'; message: string };

export function evaluateDetectiveCase(
  caseItem: DetectiveCase,
  conclusionId: string | null,
  pinnedIds: string[],
): DetectiveEvaluation {
  if (!conclusionId) {
    return { status: 'wrong-conclusion', message: 'Choose a conclusion first.' };
  }

  const matchingConclusion = caseItem.acceptedSolutions.filter((s) => s.conclusionId === conclusionId);
  if (matchingConclusion.length === 0) {
    return {
      status: 'wrong-conclusion',
      message: 'That conclusion does not fit all the clues. Reread the scene carefully.',
    };
  }

  for (const sol of matchingConclusion) {
    const hasAll = sol.requiredClues.every((clue) => pinnedIds.includes(clue));
    if (hasAll) {
      return { status: 'solved', explanation: sol.explanation };
    }
  }

  return {
    status: 'missing-evidence',
    message:
      'Your conclusion is on the right track, but the pinned clue(s) alone do not prove it yet. Pin the supporting sentence(s) from the scene.',
  };
}

export interface AdventureChoice {
  label: string;
  nextSceneId: string;
}

export interface AdventureScene {
  id: string;
  title: string;
  text: string;
  clueNote?: string;
  choices: AdventureChoice[];
  endingSummary?: string;
}

export interface AdventureStory {
  id: string;
  band: string;
  title: string;
  summary: string;
  entrySceneId: string;
  scenes: Record<string, AdventureScene>;
}

export const ADVENTURE_STORIES: AdventureStory[] = [
  {
    id: 'story-river-road',
    band: 'A2',
    title: 'Monday Morning at Oak Bridge',
    summary: 'Cross town before the book club starts—every route reveals a different part of the neighborhood.',
    entrySceneId: 'start',
    scenes: {
      start: {
        id: 'start',
        title: 'At the Closed Bridge',
        text: 'You arrive at Oak Bridge on Monday morning with a canvas bag of books. A bright orange barrier blocks the roadway. Beside it, a chalk arrow points toward the narrow wooden footbridge, while a city bus waits across the street marked “River Road Detour”.',
        choices: [
          { label: 'Take the River Road bus', nextSceneId: 'bus' },
          { label: 'Walk across the wooden footbridge', nextSceneId: 'footbridge' },
        ],
      },
      bus: {
        id: 'bus',
        title: 'Along River Road',
        text: 'The bus curves past the old stone boathouse. Halfway down River Road, you spot your friend Tariq waving from a corner tea shop, holding two extra notebooks.',
        clueNote: 'Foreshadowing: the detour notice at the bridge mentioned River Road.',
        choices: [
          { label: 'Get off to join Tariq at the tea shop', nextSceneId: 'end-teashop' },
          { label: 'Stay on the bus straight to the library', nextSceneId: 'end-library' },
        ],
      },
      footbridge: {
        id: 'footbridge',
        title: 'The Quiet Footbridge',
        text: 'The wooden planks hum softly over the clear river. Halfway across, you notice a row of painted birdhouses along the willow bank and a shortcut path leading directly behind the library garden.',
        choices: [
          { label: 'Follow the shortcut to the library garden', nextSceneId: 'end-garden' },
          { label: 'Double back to catch the River Road bus', nextSceneId: 'bus' },
        ],
      },
      'end-teashop': {
        id: 'end-teashop',
        title: 'Ending: Notes Over Ginger Tea',
        text: 'You step off the bus and share warm tea with Tariq while trading reading notes before walking the last block together. You arrive relaxed and well prepared.',
        endingSummary: 'Reached via the River Road bus and tea shop stop.',
        choices: [],
      },
      'end-library': {
        id: 'end-library',
        title: 'Ending: First at the Reading Table',
        text: 'The River Road bus drops you directly in front of the library steps with ten minutes to spare. You pick the sunniest table by the window and open your book in peace.',
        endingSummary: 'Reached by staying on the River Road detour bus.',
        choices: [],
      },
      'end-garden': {
        id: 'end-garden',
        title: 'Ending: The Garden Shortcut',
        text: 'Following the willow path, you enter the library through its quiet back garden gate just as the morning bell chimes. A pair of blue jays watches from the fence.',
        endingSummary: 'Reached via the wooden footbridge and garden path.',
        choices: [],
      },
    },
  },
  {
    id: 'story-observatory',
    band: 'B1 / B2',
    title: 'Evening at the Hill Observatory',
    summary: 'An astronomy volunteer leaves you two keys and an unfinished logbook before sunset.',
    entrySceneId: 'lobby',
    scenes: {
      lobby: {
        id: 'lobby',
        title: 'The Brass Logbook',
        text: 'The caretaker has stepped down the hill for supplies, leaving a note on the desk: “Cloud cover is clearing from the west. Check the dome shutter or calibrate the star chart in the archive room.”',
        choices: [
          { label: 'Climb the spiral stairs to the dome', nextSceneId: 'dome' },
          { label: 'Enter the quiet archive room', nextSceneId: 'archive' },
        ],
      },
      dome: {
        id: 'dome',
        title: 'Under the Brass Dome',
        text: 'Through the open slit, Jupiter shines brightly above the western ridge. A small lens case sits locked on the railing beside a brass tag stamped “Archive Desk”.',
        clueNote: 'The brass tag points back toward the archive desk.',
        choices: [
          { label: 'Observe the western sky with the wide eyepiece', nextSceneId: 'end-sky' },
          { label: 'Head down to the archive room to check the tag', nextSceneId: 'archive' },
        ],
      },
      archive: {
        id: 'archive',
        title: 'The Star Chart Archive',
        text: 'On the oak table lies a 1924 glass-plate sky map alongside a fresh pencil entry marking tonight’s comet path. Next to the lamp rests the matching brass key for the dome lens case.',
        choices: [
          { label: 'Compare the 1924 glass plate with tonight’s entry', nextSceneId: 'end-discovery' },
          { label: 'Take the brass key back up to the dome', nextSceneId: 'end-comet' },
        ],
      },
      'end-sky': {
        id: 'end-sky',
        title: 'Ending: Silent Horizon',
        text: 'You log the exact time Jupiter clears the ridge and watch the city lights flicker far below in the valley. Simple tools and patience deliver a crystal-clear record.',
        endingSummary: 'Observed the western ridge directly from the dome.',
        choices: [],
      },
      'end-discovery': {
        id: 'end-discovery',
        title: 'Ending: A Century Apart',
        text: 'Comparing the century-old glass plate with tonight’s chart, you spot an annotation in the margin explaining how early volunteers tracked seasonal drift by hand.',
        endingSummary: 'Uncovered historical notes in the archive room.',
        choices: [],
      },
      'end-comet': {
        id: 'end-comet',
        title: 'Ending: The Fine-Focus Lens',
        text: 'With the brass key from the archive, you unlock the precision eyepiece and bring the faint comet tail into sharp view before writing the final entry in the logbook.',
        endingSummary: 'Used the archive clue to unlock the dome precision lens.',
        choices: [],
      },
    },
  },
];

/**
 * Validates that every choice points to an existing scene and every scene can reach at least one ending.
 */
export function validateAdventureGraph(story: AdventureStory): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const scenes = story.scenes;
  if (!scenes[story.entrySceneId]) {
    errors.push(`Missing entry scene "${story.entrySceneId}"`);
  }

  for (const scene of Object.values(scenes)) {
    for (const choice of scene.choices) {
      if (!scenes[choice.nextSceneId]) {
        errors.push(`Scene "${scene.id}" references missing scene "${choice.nextSceneId}"`);
      }
    }
    if (scene.choices.length === 0 && !scene.endingSummary) {
      errors.push(`Ending scene "${scene.id}" is missing endingSummary`);
    }
  }

  // Reverse reachability from endings to ensure no scene is trapped in an inescapable loop
  const endingIds = Object.values(scenes)
    .filter((s) => s.choices.length === 0)
    .map((s) => s.id);
  const canReachEnding = new Set<string>(endingIds);
  let changed = true;
  while (changed) {
    changed = false;
    for (const scene of Object.values(scenes)) {
      if (canReachEnding.has(scene.id)) continue;
      if (scene.choices.some((c) => canReachEnding.has(c.nextSceneId))) {
        canReachEnding.add(scene.id);
        changed = true;
      }
    }
  }

  for (const scene of Object.values(scenes)) {
    if (!canReachEnding.has(scene.id)) {
      errors.push(`Scene "${scene.id}" has no reachable ending`);
    }
  }

  return { valid: errors.length === 0, errors };
}

