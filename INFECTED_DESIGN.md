# Garden Run — Infected Characters & Rarity

This document records the currently agreed design. It is a design reference; it does not claim that every mechanic is already implemented in the playable code.

## Rarity and spawn chances

There are three rarity tiers:

- **Common (Обычный):** Danny, Rebekka, Bob.
- **Uncommon (Необычный):** Landy, Starry, Dice, Sweetie, Filli, Zlati.
- **Rare (Редкий):** Sky.

The rarity tier is rolled first. Then one infected character is chosen randomly from that tier.

### Park progression

Park 1 starts with:

- Common: 60%
- Uncommon: 30%
- Rare: 10%

After each subsequent park:

- Common decreases by 2 percentage points.
- Uncommon increases by 1 percentage point.
- Rare increases by 1 percentage point.

The values are capped at:

- Common: 10%
- Uncommon: 40%
- Rare: 50%

The cap is reached at Park 26. From Park 26 onward, the chances stay at 10% / 40% / 50%.

## Infected characters

### Common

#### Infected Danny
- Ordinary infected; no special ability.
- Base speed: 2.7.

#### Infected Rebekka
- Throws a syringe either at a player or at an infected.
- If it hits a player, the player is slowed.
- If it hits an infected, that infected is sped up.
- Exact effect duration and strength are not yet specified.
- Base speed: 2.5.

#### Infected Bob
- No special ability.
- Slightly faster than most infected.
- Base speed: 2.85.

### Uncommon

#### Infected Landy
- Plays a strange melody.
- Randomly reduces either the player's Speed or Work Speed by 0.5 stars.
- Exact effect duration is not yet specified.

#### Infected Starry
- Throws a star and aims for approximately 1.5 seconds.
- The resulting area has a red danger zone and a blue zone.
- The blue zone slows ordinary players and speeds up infected.
- Exact zone duration and additional red-zone effect are not yet specified.

#### Infected Dice
- Randomly changes speed for 3 seconds.
- The random effect can speed up or slow down the player, or speed up or slow down Dice himself.

#### Infected Sweetie
- At the beginning and at the end of a round, slows all ordinary characters by 0.5 Speed stars for 3 seconds.

#### Infected Filli
Filli changes form on a repeating timer. He appears in Human form, and the first timer starts when he spawns. Every 2 minutes 30 seconds, he changes form in this sequence:

**Human → Tail → Monster → Tail → Human → repeat.**

- **Human form:** ordinary infected behavior; no special attack has been specified.
- **Tail form:** before throwing his tail, Filli stops for 1.5 seconds. The projected trajectory is shown on the ground, allowing the player to dodge. If the tail hits, the player loses 1 HP. Cooldown: 40 seconds. The cooldown continues even when Filli is not chasing anyone.
- **Monster form:** speed is the same as infected Rebekka (2.5). Filli detects players from farther away than usual and begins chasing as soon as he sees one.

#### Infected Zlati
Zlati spawns already split into two independently active parts:

- **Legs:** move at the same speed as infected Bob (2.85).
- **Upper body:** crawls near electrical panels. It can detect and aggro onto a player at any time. Every 10 seconds, it chooses another electrical panel and crawls toward it, even if that panel has already been completed. Its crawl speed is slower than infected Rebekka; the exact numeric speed is not yet specified.

### Rare

#### Infected Sky
- Search speed: 3.5.
- After finding a player, Sky runs to the nearest infected at the same speed (3.5).
- When Sky possesses an infected, the possessed infected's movement speed becomes that infected's normal speed.
- While possessed, the infected knows the player's location for 10 seconds.
- If the possessed infected does not hit a player during those 10 seconds, Sky leaves and the infected is stunned for 5 seconds.
- If it hits a player, Sky leaves and the infected is stunned for 3 seconds.

## Related playable-character passive

### Dice — Character Stats Table
Dice has an additional always-visible stats panel next to the normal interface.

- It continuously displays all of Dice's current characteristics/stars.
- It shows the values produced by the cube face Dice has currently turned to the front.
- The panel updates whenever the front face changes.

## Notes / unresolved values

The following values have intentionally not been invented and remain to be decided:
- Rebekka syringe slow/boost duration and strength.
- Landy's melody effect duration.
- Starry's zone duration and the exact effect of the red zone.
- Zlati upper body's exact numeric crawl speed.

## Soleri (Солэри)

Soleri is Astrally's wife and a playable character.

- **Unlock:** 50 sprouts; Starri must already be owned.
- **Stats:** Speed 2, Stamina 2, Work 5, Skill 5, Fear 3, Bravery 2.
- **Active:** choose an unfinished shield panel on the floor map; after a 3-second channel, Soleri teleports beside it. Cooldown: 45 seconds.
- **Passive research bonus:** doubles research gained while playing Soleri: 10% for each infected aggro encounter and 2% for each notebook.
- **Trinket — Sunglasses (Солнцезащитные очки):** stamina regenerates 50% faster. Soleri's owner bonus adds +1 Speed star.

### Infected Soleri

- Every 60 seconds, teleports to a randomly selected unfinished shield panel.
- The panel is unavailable for 5 seconds. A task already in progress on that panel is closed.
- Soleri stays at the panel for 5 seconds, then is stunned for 2 seconds.
- After the stun, she resumes normal infected movement at infected Bob's speed (4.9).

