Spooky Hospital - Score + Enemy Spawns

Based on the approved generated-enemy build.

New gameplay:
- Red SCORE counter at the bottom.
- Score increases by 10 points every second survived.
- Every 10 seconds, one additional enemy spawns from a random patient-room door on the top wall.
- Enemy count increases until the player dies.
- Final score is shown on the YOU DIED screen.

Controls:
- Arrow keys: move
- R / Enter: restart after death
- C: hitbox editor
- Editor: click-drag boxes, Z undo, R clear, L reload included hitboxes, C save and exit


AI update:
- Enemy #1 chases the player.
- Enemy #2 wanders randomly.
- Enemy #3 chases.
- Enemy #4 wanders.
- This alternating pattern continues every 10-second spawn.
- Wandering enemies still collide with hitboxes and still kill the player on contact.


Fix:
- Bottom HUD now draws only SCORE and ENEMY #.
- Death scream now uses Web Audio unlocked by keypress/click for local-browser compatibility.

Task system:
- Randomly after a 5-10 second gap, ANSWER THE PHONE starts.
- A flashing phone icon appears over the right side of the desk.
- You have 10 seconds to touch it.
- The title/countdown flashes red and beeps like an alarm.
- Enemies keep moving and spawning.
- Failure ends the game with YOU'RE FIRED.


Fix:
- Corrected the lunch-task JavaScript crash/freezing issue.
- Added CLEAN UP FROM LUNCH as a second random task.
- Lunch task shows food icons at all four tables; touch all four before the 10-second timer expires.


Third task:
- Added GO GET THE COURT PAPERS.
- A flashing stack-of-papers icon appears at the left-bottom-most corner door.
- Touch it within 10 seconds or the game ends with YOU'RE FIRED.
- It is randomly mixed with ANSWER THE PHONE and CLEAN UP FROM LUNCH.

Balance update:
- Court papers moved to right-bottom door.
- Tasks rotate without repeats until all three have occurred.
- Enemy speeds reduced slightly.


Fourth task:
- Moved GO GET THE COURT PAPERS to the right-side door.
- Added DO THE Q-15's.
- Q-15 icons flash at each top-wall patient-room door.
- Player must touch every Q-15 icon within 10 seconds.
- Task rotation now uses all four tasks before any task repeats.


Icon cleanup:
- Rebuilt phone, food, papers, and Q-15 task icons with extra transparent padding to avoid clipping.
- Enlarged task icon display boxes slightly.
- Moved Q-15 icons upward so they sit directly in front of the top patient-room doors.


Update:
- Rebuilt phone and Q-15 icons with larger padded canvases to prevent right-side clipping.
- Enlarged task icon display boxes.
- Repositioned Q-15 icons directly in front of the top patient-room doors.
- Enemy-contact game-over text now says YOU WENT ON FMLA.


Update:
- Added a small pickup sound when touching task icons.
- Added a larger task-complete sound when a whole task is finished.
- Completing a task now awards +50 points.
- Enemy speeds reduced further for better balance.


Player sprite update:
- Replaced the playable character sprite with the brown ponytail, glasses, beard, black vest, gray shirt sleeves, and royal-blue pants version.
- Kept the same 12-frame movement layout, so the game code continues to work normally.


Player vest transparency fix:
- Rebuilt the player sprite using edge-connected background removal only.
- Black/dark pixels inside the sprite are preserved, so the vest, glasses, hair, shoes, and outlines no longer become transparent.

Player sprite update:
- Integrated the newer checkerboard-background player sprite sheet.
- Uses edge-connected background removal only, preserving the black vest/body details.
- Normalizes every direction to the same frame size so the player does not change size while moving.

Final player transparency/size fix:
- Reprocessed the player sprite using foreground expansion from skin/hair/blue/gray details.
- Preserves dark vest/glasses/shoes/body pixels instead of treating them as background.
- Every movement direction is normalized to the same 96x128 frame and same visible height.

Title screen update:
- Replaced the title screen with the ponytail/glasses/black-vest player version.

Player sprite update:
- Integrated the darker-gray vest/shoes ponytail character.
- Used edge-only background removal so the vest/body stays opaque.
- Normalized all player frames to the same height across movement directions.

Player fix:
- Side-facing frames scaled up to better match the up/down visual size.
- Background removal is now much more conservative and edge-only.
- Remaining sprite pixels are forced opaque to avoid vest/body transparency holes.

Player side-head fix:
- Rebuilt the player sheet at 144px source height so side-facing frames no longer have the top of the head clipped.
- Transparency remains conservative and opaque for vest/body.
- Game draw function now reads the player sprite from a 144px-high source frame.

Player side-size fix:
- Rebuilt player sheet using larger 128x160 source frames.
- Side-facing animation frames are scaled up so left/right no longer look smaller than up/down.
- Player draw code now reads 128x160 frames and renders the character at a consistent larger size.

Player side-position fix:
- Corrected the left/right draw anchor so the player no longer jumps upward when changing direction.
- Up/down draw position is unchanged.

Task icon cleanup:
- Removed right/bottom edge artifacts from the phone icon.
- Removed bottom edge artifact from the paperwork icon.
- Removed left edge artifact from the Q-15 icon.
- Food plate icon left unchanged.
- Task icons now draw with a small inset to prevent edge clipping/glow artifacts.

Task icon cleanup v2:
- More aggressively removed side/bottom artifacts from the phone icon.
- More aggressively removed bottom artifact from the papers icon.
- Increased draw inset from 4px to 8px for all task icons to prevent edge artifacts from displaying.

Update:
- Replaced title_screen.png with the user-adjusted title screen image.
- Slowed enemies further: wander speed 0.68, chase speed 0.86.

Keyboard restore:
- Rebuilt from the last good title/enemy-speed build.
- Removed only cursor hiding/pointer-lock style lines.
- Restored normal arrow-key player movement.
- Mouse hooks are left only for debug hitbox editing and do not run during normal play.

Cursor visibility update:
- Browsers cannot move the operating-system mouse cursor with ordinary game JavaScript.
- This build hides the mouse cursor over the game page/canvas so it cannot visually track or distract while playing.
- No pointer-lock or mouse-control code is used.
