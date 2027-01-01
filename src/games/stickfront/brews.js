// Everything you can drink in a fight, apart from the health potion and the life stone. Nothing here draws anything or needs anything else.

/** The boosts. secs: how long one lasts. up: points on your ratings, out of 100, or on your strength. You can only have one going at a time. */
export const BREWS = {
  swift:   { name: 'Swift tonic', about: 'Everything is ready again at once, and comes back faster for 10 seconds', price: 16, secs: 10, color: '#3fb6e8' },
  ox:      { name: 'Ox broth', about: '+10 Strength for 20 seconds. No oxen. It is only called that', price: 16, secs: 20, up: { strength: 10 }, color: '#e0633f' },
  chew:    { name: 'Bark brew', about: '+60 Defense for 20 seconds. You have to chew the last bit', price: 16, secs: 20, up: { def: 60 }, color: '#b98249' },
  clover:  { name: 'Clover fizz', about: '+60 Luck for 20 seconds. It goes up your nose', price: 16, secs: 20, up: { luck: 60 }, color: '#8fd14f' },
  drops:   { name: 'Feather drops', about: '+50 Evasion for 20 seconds. Two drops. Not three', price: 16, secs: 20, up: { nimble: 50 }, color: '#b79bf0' },
  honey:   { name: 'Slow honey', about: 'A little health back every second, for 12 seconds', price: 14, secs: 12, mend: .04, color: '#f2a93b' },
  melt:    { name: 'Snowmelt', about: 'Your specials cost half the life energy for 20 seconds', price: 16, secs: 20, half: 1, color: '#bfeaff' },
  eel:     { name: 'Eel oil', about: 'Nets, traps and hugs slide right off you for 20 seconds. So do handshakes', price: 12, secs: 20, slick: 1, color: '#2f8f96' },
};
/** What fits in your quick pocket, in the order the swap key goes round them. */
export const POCKET = ['health', 'stone', 'stamina', ...Object.keys(BREWS)];
