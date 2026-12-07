import { expect, test, type Page } from '@playwright/test';
import { LESSONS } from '../src/features/reading-room/lessons';

test('read a personal text, focus, resize, edit and discard it on reload', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Reading room', exact: true }).click();
  const text = page.getByLabel('Paste your text');
  await text.fill(' ... ');
  await expect(page.getByRole('button', { name: 'Read my text' })).toBeDisabled();
  const draft = 'A cat sat.\n\nThe sun came up.';
  await text.fill(draft);
  await page.getByRole('button', { name: 'Try a sample story' }).click();
  await expect(page.getByRole('heading', { name: 'At the window' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to text choices' }).click();
  await expect(text).toHaveValue(draft);
  await page.getByRole('button', { name: 'Read my text' }).click();
  await page.getByRole('button', { name: 'Focus on one paragraph' }).click();
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await expect(page.getByText('The sun came up.')).toBeHidden();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Paragraph 2 of 2')).toBeVisible();
  await expect(page.getByText('The sun came up.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  await page.getByLabel('Text size').selectOption('xl');
  await page.getByRole('button', { name: 'Edit your text' }).click();
  await expect(text).toHaveValue(draft);
  await page.reload();
  await expect(text).toHaveValue('');
  await page.getByRole('button', { name: 'Try a sample story' }).click();
  await expect(page.getByLabel('Text size')).toHaveValue('xl');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
});

test('read the selected library card untimed and recover from a missing passage', async ({
  page,
}) => {
  const passage = {
    id: 'garden',
    slug: 'garden',
    title: 'Garden gate',
    levelSlug: 'starter',
    topic: 'Nature',
    summary: 'A short walk.',
    cefr: 'A1',
    wordCount: 5,
    questionCount: 3,
    estimatedMinutes: 1,
    content: 'We walk to the garden.',
  };
  await page.route('**/api/passages?*', (route) =>
    route.fulfill({ json: { items: [passage], page: 1, total: 1, pageSize: 12 } })
  );
  await page.route('**/api/passages/topics*', (route) => route.fulfill({ json: ['Nature'] }));
  await page.route('**/api/passages/garden', (route) => route.fulfill({ json: passage }));
  await page.goto('/library');
  await page.getByRole('link', { name: 'Read Garden gate untimed' }).first().click();
  await expect(page).toHaveURL(/\/read\?passage=garden$/, { timeout: 20_000 });
  await expect(page.getByText('We walk to the garden.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Train with this passage' })).toHaveAttribute(
    'href',
    '/practice/garden'
  );
  await page.route('**/api/passages/missing', (route) =>
    route.fulfill({ status: 404, json: { message: 'Passage unavailable' } })
  );
  await page.goto('/read?passage=missing');
  await expect(page.getByText('Passage unavailable')).toBeVisible();
  await page.getByRole('link', { name: 'Paste your own text' }).click();
  await expect(page.getByLabel('Paste your text')).toBeVisible();
});

test('complete all six lessons, retry, progress to games and revisit completed words', async ({
  page,
}) => {
  await page.goto('/learn');
  await page.getByRole('button', { name: /Lesson 1.*Mat/i }).click();
  for (const [index, lesson] of LESSONS.entries()) {
    await expect(page.getByText(lesson.cue)).toBeVisible();
    await page.getByRole('button', { name: 'Read the story' }).click();
    const wrong = lesson.choices.find((choice) => choice !== lesson.answer)!;
    await page.getByRole('button', { name: wrong, exact: true }).click();
    await expect(page.getByText(`Try again. ${lesson.hint}`)).toBeVisible();
    await page.getByRole('button', { name: lesson.answer, exact: true }).click();
    await expect(page.getByText(`That's right. ${lesson.evidence}`)).toBeVisible();
    if (index < LESSONS.length - 1) await page.getByRole('button', { name: 'Next lesson' }).click();
  }
  await page.getByRole('link', { name: 'Play a reading game' }).click();
  await expect(page.getByRole('heading', { name: 'Reading games' })).toBeVisible();
  await page.goto('/learn');
  await expect(page.getByRole('button', { name: /Completed/ })).toHaveCount(6);
});

async function finishMatches(page: Page, miss: boolean) {
  for (let i = 0; i < 3; i++) {
    const clue = await page.getByRole('heading', { level: 3 }).innerText();
    const word = LESSONS.find((lesson) => lesson.meaning === clue)!.word;
    if (miss) {
      const choices = page.getByRole('main').locator('section').getByRole('button');
      const wrong = (await choices.allTextContents()).find((choice) => choice !== word)!;
      await page.getByRole('button', { name: wrong, exact: true }).click();
      await expect(page.getByText(/Try again/)).toBeVisible();
    }
    await page.getByRole('button', { name: word, exact: true }).click();
    await page.getByRole('button', { name: i === 2 ? 'Finish game' : 'Next round' }).click();
  }
}

test('word match scores first attempts and keeps a higher personal best across replay and reload', async ({
  page,
}) => {
  await page.goto('/games');
  await page.getByRole('button', { name: 'Play Word match' }).click();
  await finishMatches(page, false);
  await expect(page.getByText('3 of 3 correct on the first try.')).toBeVisible();
  await page.getByRole('button', { name: 'Play again' }).click();
  await finishMatches(page, true);
  await expect(page.getByText('0 of 3 correct on the first try.')).toBeVisible();
  await expect(page.getByText('Personal best 3 of 3')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Personal best 3 of 3')).toHaveCount(1);
});

async function tabToAndActivate(page: Page, locator: ReturnType<Page['getByRole']>) {
  for (let step = 0; step < 30; step++) {
    await page.keyboard.press('Tab');
    if (await locator.evaluate((el) => el === document.activeElement)) {
      await expect(locator).toBeFocused();
      await page.keyboard.press('Enter');
      return;
    }
  }
  throw new Error('Target control was not reachable via keyboard Tab navigation.');
}

test('sentence builder supports undo, a failed check and a full keyboard round', async ({
  page,
}) => {
  await page.goto('/games');
  await page.getByRole('button', { name: 'Play Sentence builder' }).click();
  for (let i = 0; i < 3; i++) {
    const heading = page.getByRole('heading', { level: 3 });
    const prompt = await heading.innerText();
    const words = LESSONS.find((lesson) => prompt.endsWith(`the ${lesson.word}.`))!.sentence.split(
      ' '
    );
    const check = page.getByRole('button', { name: 'Check sentence' });
    await expect(check).toBeDisabled();
    if (i === 0) {
      for (const word of [...words].reverse())
        await page.getByRole('button', { name: word, exact: true }).click();
      await check.click();
      await expect(page.getByText(/Try again. Read the model/)).toBeVisible();
      for (let j = 0; j < words.length; j++)
        await page.getByRole('button', { name: 'Undo last word' }).click();
    }
    if (i === 1) {
      // Navigate strictly via keyboard Tab from the round heading and verify focus before Enter.
      for (const word of words) {
        await heading.focus();
        await tabToAndActivate(page, page.getByRole('button', { name: word, exact: true }));
      }
      await heading.focus();
      await tabToAndActivate(page, check);
      await heading.focus();
      await tabToAndActivate(page, page.getByRole('button', { name: 'Next round' }));
    } else {
      for (const word of words)
        await page.getByRole('button', { name: word, exact: true }).press('Enter');
      await check.press('Enter');
      await page.getByRole('button', { name: i === 2 ? 'Finish game' : 'Next round' }).press('Enter');
    }
  }
  await expect(page.getByText('2 of 3 correct on the first try.')).toBeVisible();
});

test('a beginner can follow the written lesson with unavailable audio and disabled storage', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
    Storage.prototype.setItem = () => {
      throw new Error('Storage unavailable');
    };
  });
  await page.goto('/learn');
  await page.getByRole('button', { name: /Lesson 1.*Mat/i }).click();
  await page.getByRole('button', { name: 'Hear the word and sentence' }).click();
  await expect(page.getByText(/Audio is unavailable/)).toBeVisible();
  await page.getByRole('button', { name: 'Read the story' }).click();
  await page.getByRole('button', { name: 'By the door' }).click();
  await page.getByRole('button', { name: 'All lessons' }).click();
  await expect(page.getByRole('button', { name: /Lesson 1.*Completed/ })).toBeVisible();
});

test('lesson audio requests the displayed English text and stops when the learner changes steps', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(public text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: (utterance: SpeechSynthesisUtterance) => {
          document.body.dataset.spoken = utterance.text;
          document.body.dataset.voiceLang = utterance.lang;
        },
        cancel: () => {
          delete document.body.dataset.spoken;
        },
      },
    });
  });
  const lesson = LESSONS[0];
  await page.goto('/learn');
  await page.getByRole('button', { name: /Lesson 1.*Mat/i }).click();
  await expect(page.getByRole('heading', { name: 'Blend the sounds' })).toBeFocused();
  await page.getByRole('button', { name: 'Hear the word and sentence' }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-spoken',
    `${lesson.word}. ${lesson.sentence}`
  );
  await expect(page.locator('body')).toHaveAttribute('data-voice-lang', 'en');
  await page.getByRole('button', { name: 'Read the story' }).click();
  await expect(page.getByRole('heading', { name: 'Read the story' })).toBeFocused();
  await expect(page.locator('body')).not.toHaveAttribute('data-spoken');
  await page.getByRole('button', { name: 'Hear the story and question' }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-spoken',
    `${lesson.sentence} ${lesson.story} ${lesson.question}`
  );
  await page.getByRole('button', { name: 'All lessons' }).click();
  await expect(page.locator('body')).not.toHaveAttribute('data-spoken');
});

test('supports read aloud sentence tracking, paragraph bookmarks, and evidence notes in Reading room', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        lang = 'en-US';
        rate = 1;
        onend: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(public text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: (utterance: SpeechSynthesisUtterance) => {
          document.body.dataset.spokenSentence = utterance.text;
        },
        cancel: () => {
          delete document.body.dataset.spokenSentence;
        },
      },
    });
  });

  await page.goto('/read');
  await page.getByRole('button', { name: 'Try a sample story' }).click();

  // Read aloud starts on sentence 1
  await page.getByRole('button', { name: 'Read aloud' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken-sentence', 'A small bird lands on my window.');
  await page.getByRole('button', { name: 'Stop audio' }).click();
  await expect(page.locator('body')).not.toHaveAttribute('data-spoken-sentence');

  // Bookmark paragraph 1 and add an evidence note
  await page.getByRole('button', { name: 'Bookmark', exact: true }).first().click();
  await expect(page.getByText('Bookmarks (1) & Notes (0)')).toBeVisible();

  await page.getByRole('button', { name: 'Add note', exact: true }).first().click();
  await page.getByLabel('Note text').fill('The bird builds a nest.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Bookmarks (1) & Notes (1)')).toBeVisible();
  await expect(page.getByText('The bird builds a nest.')).toBeVisible();

  // Delete note
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByText('Bookmarks (1) & Notes (0)')).toBeVisible();
});

test('imported private copy resumes at its paragraph and requires an on-device voice', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {value: {
      getVoices: () => [{lang: 'en-US', localService: false}],
      cancel() {}, speak() { throw new Error('Private text sent to remote voice'); },
    }});
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: class {}});
  });
  await page.goto('/read');
  await page.getByLabel('Import a UTF-8 text file').setInputFiles({
    name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('First paragraph.\nSecond paragraph.'),
  });
  await expect(page.getByLabel('Paste your text')).toHaveValue('First paragraph.\nSecond paragraph.');
  await page.getByRole('button', {name: 'Save a local copy'}).click();
  await page.getByRole('button', {name: 'Read my text'}).click();
  await page.getByRole('button', {name: 'Read aloud',exact:true}).click();
  await expect(page.getByText(/Private text needs an on-device/)).toBeVisible();
  await page.getByRole('button', {name:'Focus on one paragraph'}).click();
  await page.getByRole('button', {name:'Next',exact:true}).click();
  await page.reload();
  await page.getByRole('button', {name:/First paragraph.*Second paragraph/}).click();
  await expect(page.getByText('Paragraph 2 of 2')).toBeVisible();
  await page.getByRole('button', {name:'Edit your text'}).click();
  await page.getByRole('button', {name:'Remove copy'}).click();
  await page.reload();
  await expect(page.getByRole('region',{name:'Local text shelf'})).toHaveCount(0);
});

test('track print, reveal a contextual gloss and construct a digraph word', async ({page}) => {
  await page.goto('/learn');
  const tracking = page.getByRole('region', {name:'Print tracking'});
  for (const word of ['I','see','rain.']) await tracking.getByRole('button',{name:word,exact:true}).press('Enter');
  await expect(tracking.getByRole('button',{name:'Try a new line'})).toBeVisible();
  await page.getByRole('button',{name:/Lesson 4.*Fish/i}).click();
  await page.getByRole('button',{name:'Show Spanish meaning'}).click();
  await expect(page.getByText('Un animal con aletas que vive en el agua.')).toBeVisible();
  await page.getByText('Practise putting the sound groups in order').click();
  for (const group of ['f','i','sh']) await page.getByRole('button',{name:group,exact:true}).press('Enter');
  await page.getByRole('button',{name:'Check groups'}).click();
  await expect(page.getByText('Correct. Blend the groups to read fish.')).toBeVisible();
});
