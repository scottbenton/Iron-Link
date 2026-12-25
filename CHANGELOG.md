![Changelog](./readme_assets/banner-changelog.png)

## Beta 0.4.0 - The Redesign Update

Iron Link has been redesigned with a new design system, an option for a new page layout, and a few other new features!

### World Enhancements

- Starforged locations get animated pixel art planets, courtesy of [deep-fold](https://deep-fold.itch.io/pixel-planet-generator). Planet icons update automatically based on the types of planets you create, and you can change them, recolor them, or choose alternatives.
- Create random planets from the map. Iron Link rolls the planet class, then other oracles (like the planet's name), before placing the new icon.
- Use the stamp tool to place icons or animated planets on a map without tying them to a full location.

### Design System and Theming

- Moved from Material Design to a new design library of our own, built to feel tactile, with clicks and taps that feel satisfying.
- Choose a theme for the whole app, with games or characters able to override it.

### Updated Layout

- The default layout is now called "Notes First".
- Both sidebars can collapse into thin sidebars, which is great on tablets or for hiding the reference section when you don't need it.
- The game log can move into the center section.

### New Layout

- Added a "Sheet First" layout that puts the mechanics front and center. Your notes are still there, sharing the stage with your assets, tracks, and character details.

### Mobile View

- A bottom bar puts navigation at your fingertips.
- All actions are large enough to tap on phones.
- Fixed issues with the note editor bar in Safari on iOS and Chrome on Android.

### Have Feedback?

As always, you can reach me on the [Ironsworn Discord](https://discord.gg/8bRuZwK), in our channel `#iron-fellowship-and-crew-link`.

## Beta 0.3.0

## Beta 0.2.0 - The Playsets Update

### Features

- Added playsets, a new way to customize your game's rules. Hide moves, oracles, or assets you don't want to use.
- Added default playsets for Starforged + Sundered Isles for automatically showing & hiding the assets that are relevant to each.
- Added an option to automatically roll the cursed die to the playset settings.
- Added cursed die roll to oracle roll notifications and note embeds. 

### Changes

- Oracles with a cursed version now easily allow you to switch between them.

### Bug Fixes

- Fixed an issue where replacement moves (like `Repair` from Sundered Isles) were not properly overwriting their base moves.
- Fixed the Exploration Move Category appearing twice.
- Fixed a bug that prevented oracles added by assets and moves from being rolled.
- Fixed a bug that prevented moves added by assets from being added to the reference sidebar.

### Known Issues

- Found an issue where move enhancements (from assets, mainly) cannot be properly applied to the underlying move if it has been replaced by another [issue](https://github.com/scottbenton/Iron-Link/issues/117)