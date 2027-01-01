// What your journal knows about each quest: who asked, how it came about, and what has happened since.

/** The most you can have written down at once. */
export const MOST = 25;

/** who: [their name, as it is in WORLD] or nobody. how: how it got to you. then: [the step it happened at, what you wrote down]. */
export const STORY = {
  highcrown: { who: 'Tully', how: 'You turned sixteen, signed a form, and were given a token with an F on it. Tully runs the board, and everything on it comes past Tully first.', then: [
    [1, 'Perrin stamped the form. I am an adventurer. It says so, on the form.'], [2, 'I carried a cup of tea to Corrie. It got there hot.'], [3, 'I have a room. It has a door, and it is my door.'], [4, 'I did both of the big jobs on the board.'],
    [5, 'Perrin gave me a cloak. It already had my name sewn in it.'], [7, 'Tully had a letter from the castle. Nine little islands let go, all in the same minute.'], [8, 'Rootholm is safe.'], [9, 'I lost Sandspire. Everybody got off.'], [10, 'The King wants the last one looked at.'], [11, 'Emberfell is safe.'], [12, 'I gave the King the last seal.']] },
  rootholm: { who: 'King Osric', how: 'A letter came from the castle, by hand, with a crown on the front. Would somebody kindly go and look at the anchor on Rootholm, and see that it is well.', then: [
    [1, 'Speaker Rook let me in. They had a vote about it.'], [2, 'The anchor has a tree growing through it, and four pieces missing.'], [3, 'I asked everybody what they saw that night.'], [4, 'I have all four pieces.'], [5, 'I said what should happen to Skeg.'], [6, 'Moss put the pieces back. The whole tree lit up.'], [7, 'Every hand in the hut went up.']] },
  sunspire: { who: 'King Osric', how: 'Rootholm was mended, and still the shaking did not stop. The next anchor along is on Sandspire.', then: [
    [1, 'Somebody told me where the anchor is. It is in a tomb, and the tomb is locked.'], [2, 'I have all three tablets.'], [3, 'I pulled the levers in the right order.'], [4, 'I had tea with the Queen. The cup started to shake.'], [5, 'I banged on every door.'], [6, 'I got Tia down off the pillar.'], [7, 'Sandspire is gone.']] },
  lostisle: { who: 'Ansel', how: 'You woke up in a made bed. You do not know who made it.', then: [
    [1, 'I knocked on all the doors.'], [2, 'The old man on the hill is called Ansel.'], [3, 'I got past the thing by the stone.'], [4, 'I leaned on it. That is all I did.'], [5, 'The island came up.'], [6, 'The walls have stopped, one brick short.'], [7, 'I found all five pages.'], [8, 'Sena has the pages.'], [9, 'They had a vote, and it has a name now.']] },
  emberfell: { who: 'King Osric', how: 'There is one more anchor that anybody knows of, and it is under a mountain full of raiders.', then: [
    [1, 'Jarl Hilda said that nobody talks about anchors before supper.'], [2, 'I found everything for the feast.'], [3, 'Bera has the food. Now I have to hit somebody.'], [4, 'Torvald lost. He was very polite about it.'], [5, 'The anchor is holding. The thing next to it is counting.']] },
  pigeonrock: { who: 'Mabel Coop', how: 'You crossed a stone bridge to an island that is not on any map. It is mostly pigeons.', then: [[1, 'I met Mabel. The pigeons met me.'], [2, 'I have all three of the notes.'], [3, 'Mabel read them out.']] },
  frostlight: { who: 'Halla', how: 'Three short, one long. Somebody saw the light miss a blink.', then: [[1, 'I found Halla. She has not slept.'], [2, 'The light is going again.'], [3, 'Halla went to bed.']] },
  glass: { who: 'Vetra', how: 'You could see it from Everrise, shining, with nobody on it. There is somebody on it.', then: [[1, 'I met Vetra.'], [2, 'The three glasses rang.'], [3, 'I told Vetra what I heard.']] },
  crowsrest: { who: null, how: 'You rang enough bell kites, and a bridge came up. There was nobody at the other end of it.', then: [[1, 'I opened the vault.']] },
  halfpenny: { who: null, how: 'You rang enough bell kites, and a bridge came up. There was nobody at the other end of it.', then: [[1, 'I opened the vault.']] },
};
/** The ones nobody makes you do. */
export const SIDES = {
  book: { who: 'Moss', how: 'You picked up a page with squares on it. Moss turned out to be missing five.' },
  bonk: { who: 'Thud', how: 'You found a very large drawing of a very small house.' },
  face: { who: 'Sena', how: 'You found a piece of somebody\'s nose. It was carved, which helped.' },
  jobs: { who: 'Tully', how: 'They gave you a token, and the token works on every board there is.' },
  dark: { who: null, how: 'The sun went down, and all the shops went with it.' },
  tags: { who: null, how: 'A heart came with a tag on it, and the tag had writing on.' },
  eyes: { who: null, how: 'You hit a kite, and it rang.' },
  bird: { who: null, how: 'A small brass bird landed next to you, and seemed to be counting.' },
  race: { who: 'Kitty', how: 'Kitty said that you could not. That was all it took.' },
  house: { who: null, how: 'There is a sign in front of it that says FOR SALE.' },
};
