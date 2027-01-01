// What your journal knows about each quest: who asked, how it came about, and what has happened since.

/** The most you can have written down at once. */
export const MOST = 25;

/** who: [their name, as it is in WORLD] or nobody. how: how it got to you. then: [the step it happened at, what you wrote down]. */
export const STORY = {
  highcrown: { who: 'Tully', how: 'You turned sixteen, signed a form, and were handed a token with an F carved into it. Tully looks after the board, and nothing is pinned to it without going past Tully first.', then: [
    [1, 'Perrin stamped my form. I\'m officially an adventurer, and I have the paperwork to prove it.'], [2, 'I carried a cup of tea across town to Corrie, and it was still hot when it got there.'], [3, 'I have a room. It has a door, and for the first time in my life the door is mine.'], [4, 'I finished both of the big jobs on the board.'],
    [5, 'Perrin gave me a cloak. He had already sewn my name into it, before he had any way of knowing that I would earn it.'], [7, 'A letter reached Tully from the castle. Nine small islands came loose, all within the same minute.'], [8, 'Rootholm is safe.'], [9, 'I couldn\'t save Sandspire. Everybody got off alive.'], [10, 'The King wants somebody to examine the last one.'], [11, 'Emberfell is safe.'], [12, 'I put the last of the seals into the King\'s own hand.']] },
  rootholm: { who: 'King Osric', how: 'A letter came from the castle by hand, with a crown pressed into the wax. It asked whether somebody would kindly visit the anchor on Rootholm and confirm that all is well.', then: [
    [1, 'Speaker Rook let me in. They held a vote about it first.'], [2, 'There is a tree growing straight through the anchor, and four pieces of it are missing.'], [3, 'I asked everybody what they had seen that night.'], [4, 'I\'ve recovered all four of the pieces.'], [5, 'I had to decide what should happen to Skeg.'], [6, 'Moss fitted the pieces back into place, and the entire tree lit up.'], [7, 'Every hand in the hut went up.']] },
  sunspire: { who: 'King Osric', how: 'Rootholm was mended, and still the tremors didn\'t stop. The next anchor along is the one on Sandspire.', then: [
    [1, 'I finally learned where the anchor is. It\'s inside a tomb, and the tomb is locked.'], [2, 'I\'ve collected all three of the tablets.'], [3, 'I pulled the levers in the right order.'], [4, 'I was having tea with the Queen when the cup began to shake.'], [5, 'I hammered on every door in the city.'], [6, 'I got Tia safely down from the pillar.'], [7, 'Sandspire is gone.']] },
  lostisle: { who: 'Ansel', how: 'You woke in a bed that somebody had taken the trouble to make. You have no idea who.', then: [
    [1, 'I knocked on every door, and somebody opened most of them.'], [2, 'The old man who lives on the hill is called Ansel.'], [3, 'I got past the thing that guards the stone.'], [4, 'I leaned on it. Honestly, that\'s all I did.'], [5, 'And the whole island rose.'], [6, 'The walls have stopped building themselves, one brick short of finished.'], [7, 'I\'ve found all five of the pages.'], [8, 'The pages are with Sena now.'], [9, 'They held a vote, and the island finally has a name.']] },
  emberfell: { who: 'King Osric', how: 'There is only one more anchor that anybody knows about, and it lies beneath a mountain full of raiders.', then: [
    [1, 'Jarl Hilda informed me that nobody discusses anchors before supper.'], [2, 'I found everything they needed for the feast.'], [3, 'Bera has all of her ingredients, which means that now I have to fight somebody.'], [4, 'Torvald lost, and was remarkably gracious about it.'], [5, 'The anchor is holding. Unfortunately, the thing beside it is counting down.']] },
  pigeonrock: { who: 'Mabel Coop', how: 'You crossed a stone bridge to an island that appears on no map. Its population is mostly pigeon.', then: [[1, 'I met Mabel. The pigeons, for their part, met me.'], [2, 'I have all three of the notes.'], [3, 'Mabel read them aloud to me.']] },
  frostlight: { who: 'Halla', how: 'Three short, then one long. Somebody noticed the light skip a beat.', then: [[1, 'I found Halla. I don\'t think she has slept in days.'], [2, 'The light is shining again.'], [3, 'Halla went to bed.']] },
  glass: { who: 'Vetra', how: 'You could see it all the way from Everrise, shining, although nobody was supposed to be out there. Somebody was.', then: [[1, 'I met Vetra.'], [2, 'All three of the glasses rang.'], [3, 'I told Vetra exactly what I had heard.']] },
  crowsrest: { who: null, how: 'You rang enough of the bell kites that a bridge rose out of the cloud. There was nobody waiting at the other end of it.', then: [[1, 'I opened the vault.']] },
  halfpenny: { who: null, how: 'You rang enough of the bell kites that a bridge rose out of the cloud. There was nobody waiting at the other end of it.', then: [[1, 'I opened the vault.']] },
};
/** The ones nobody makes you do. */
export const SIDES = {
  book: { who: 'Moss', how: 'You picked up a page that was covered in squares. It turned out that Moss had been missing five of them.' },
  bonk: { who: 'Thud', how: 'You found an extremely large drawing of an extremely small house.' },
  face: { who: 'Sena', how: 'You found a piece of somebody\'s nose. Fortunately, the somebody was a statue.' },
  jobs: { who: 'Tully', how: 'They gave you a token, and that token is honored at every board there is.' },
  dark: { who: null, how: 'The sun went down, and every shop in town went down with it.' },
  tags: { who: null, how: 'A heart arrived with a tag tied to it, and there was writing on the tag.' },
  eyes: { who: null, how: 'You struck a kite, and it rang like a bell.' },
  bird: { who: null, how: 'A small brass bird landed beside you and seemed to be counting something.' },
  race: { who: 'Kitty', how: 'Kitty said that you couldn\'t do it, and that was all the encouragement you needed.' },
  house: { who: null, how: 'There\'s a sign out in front that reads FOR SALE.' },
};
