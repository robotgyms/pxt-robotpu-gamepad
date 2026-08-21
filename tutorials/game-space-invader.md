# Space Invaders with Robot PU

Combine the timeless fun of the classic arcade game *Space Invaders* with the power of micro:bit programming and robotics! In this project, you’ll code the game in MakeCode, turning your micro:bit gamepad into a dynamic controller. Robot Pu joins the action over radio, responding with sounds and commentary as you dodge enemies and fire at invaders.

## YouTube lesson

Watch the full lesson on YouTube: [Robot PU Space Invaders](https://youtu.be/IzJuIEPWZd)

## What you need

- A **Robot PU** with a micro:bit installed
- A second micro:bit for the **gamepad**
- Both micro:bits set to the same radio channel
- The `pxt-robotpu-gamepad` extension
- MakeCode `game` and `music` packages added to the project

## What happens in the game

- When the **fire button** (P16) is pressed, the game plays a laser sound and tells Robot Pu to say **“Pew, Pew.”**
- Pushing the **joystick** left/right moves the player dot.
- When an **invader is shot down**, Robot Pu says **“Good job!”** (or other playful phrases).
- If an invader reaches the player, the game ends and Robot Pu says **“You lose!”**

## How the code works

### 1. Setup
- `robotPuGamepad.setName("PU")` announces the gamepad name to the robot.
- `robotPuGamepad.setChannel(166)` sets the radio group.
- `init_buttons()` enables pull-up resistors on the external gamepad pins **P8, P13–P16**.
- The game creates three invader sprites (`ship`, `ship2`, `ship3`) at the top and one `player` sprite at the bottom.

### 2. Player movement
- The last `basic.forever` reads the joystick on **P1** (Y) and **P2** (X).
- It converts the analog 0–1023 value into a small step and moves the player.
- `player.ifOnEdgeBounce()` keeps the dot on the 5×5 LED screen.

### 3. Firing (P16)
- When the fire button on **P16** is pressed, a `missle` sprite spawns at the player’s position.
- It plays a laser sound and sends `#putPew, Pew` to Robot Pu, telling him to say “Pew, Pew.”
- The missile moves up four steps. If it hits any ship, that ship explodes, the score goes up, a new ship spawns, and a playful phrase (`good job!`, `Fox 2`, `engaged`) is sent to Robot Pu.

### 4. Invaders
- Each `basic.forever` loop moves one invader down with random horizontal drift.
- If an invader reaches the bottom, it resets to the top and sends a warning message.
- If an invader touches the player, `you_lose()` runs:
  - Plays the **Funeral** melody.
  - Sends `#putyou lose!` to Robot Pu.
  - Calls `game.gameOver()`.

### 5. Channel buttons A / B
- **A** increases the radio channel; **B** decreases it.
- Each press calls `robotPuGamepad.setChannel(...)` so the gamepad and Robot Pu stay on the same channel.

### 6. Robot Pu side
- The Robot Pu micro:bit uses `radio.onReceivedValue` and `radio.onReceivedString` to forward the messages to `robotPuPro.runKeyValueCommand` and `robotPuPro.runStringCommand`, making the robot talk and react.

## Game elements in detail

This game uses the MakeCode `game` package's `LedSprite` to draw objects on the 5×5 LED matrix.

- **Creating a sprite** — `game.createSprite(x, y)` places a lit dot at the given X (0–4) and Y (0–4) coordinates. For example, the player starts at the bottom center: `game.createSprite(2, 4)`.
- **Properties** — `sprite.get(LedSpriteProperty.X)` and `sprite.get(LedSpriteProperty.Y)` read a sprite's position. `sprite.change(LedSpriteProperty.X, 1)` moves it one step to the right; a negative number moves it left.
- **Deleting and respawning** — `ship.delete()` removes the sprite from the screen. `ship = game.createSprite(randint(0, 4), 0)` creates a new invader at a random X at the top.
- **Collision** — `ship.isTouching(missle)` checks whether two sprites share the same LED.
- **Bouncing** — `player.ifOnEdgeBounce()` keeps the player dot from leaving the screen by reversing its direction at the edges.
- **The missile** — `missle = game.createSprite(player.get(LedSpriteProperty.X), player.get(LedSpriteProperty.Y))` starts the missile where the player is. A `for` loop moves it upward with `missle.change(LedSpriteProperty.Y, -1)`. At the end of the loop, `missle.delete()` removes the sprite.

## Full game code

Paste this into the JavaScript/TypeScript editor of your gamepad project:

```typescript
function explode() {
    music.play(music.createSoundExpression(WaveShape.Triangle, 468, 28, 255, 190, 200, SoundExpressionEffect.Tremolo, InterpolationCurve.Logarithmic), music.PlaybackMode.InBackground)
}

function you_lose() {
    music.play(music.builtInPlayableMelody(Melodies.Funeral), music.PlaybackMode.InBackground)
    radio.sendString("#put" + "you lose!")
    game.gameOver()
}

function game_move() {
    radio.sendValue("#pupitch", input.rotation(Rotation.Pitch))
    radio.sendValue("#puroll", input.rotation(Rotation.Roll))
}

function init_buttons() {
    pins.setPull(DigitalPin.P8, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P13, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P14, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P15, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P16, PinPullMode.PullUp)
}

let missle: game.LedSprite = null
let player: game.LedSprite = null
let ship3: game.LedSprite = null
let ship2: game.LedSprite = null
let ship: game.LedSprite = null
let channel = 0
let hidden = 0

hidden = 160
channel = 166
init_buttons()

ship = game.createSprite(randint(0, 4), 0)
ship2 = game.createSprite(randint(0, 4), 0)
ship3 = game.createSprite(randint(0, 4), 0)
player = game.createSprite(2, 4)

robotPuGamepad.setName("PU")
robotPuGamepad.setChannel(channel)
radio.sendString("#put" + "Game started!")

pins.onPulsed(DigitalPin.P16, PulseValue.High, function () {
    missle = game.createSprite(player.get(LedSpriteProperty.X), player.get(LedSpriteProperty.Y))
    music.play(music.createSoundExpression(WaveShape.Sine, 5000, 0, 255, 0, 100, SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.InBackground)
    radio.sendString("#put" + "Pew, Pew")
    for (let index = 0; index < 4; index++) {
        missle.change(LedSpriteProperty.Y, -1)
        basic.pause(10)
        if (ship.isTouching(missle)) {
            ship.delete()
            explode()
            radio.sendString("#put" + "good job!")
            game.addScore(1)
            ship = game.createSprite(randint(0, 4), 0)
        }
        if (ship2.isTouching(missle)) {
            ship2.delete()
            explode()
            radio.sendString("#put" + "Fox 2")
            game.addScore(1)
            ship2 = game.createSprite(randint(0, 4), 0)
        }
        if (ship3.isTouching(missle)) {
            ship3.delete()
            explode()
            radio.sendString("#put" + "engaged")
            game.addScore(1)
            ship3 = game.createSprite(randint(0, 4), 0)
        }
    }
    missle.delete()
})

input.onButtonPressed(Button.A, function () {
    radio.sendValue("#puA", 1)
    channel += 1
    if (channel > 255) {
        channel = 0
    }
    robotPuGamepad.setChannel(channel)
    basic.showNumber(channel)
})

input.onButtonPressed(Button.B, function () {
    radio.sendValue("#puB", 1)
    channel += -1
    if (channel < 0) {
        channel = 255
    }
    robotPuGamepad.setChannel(channel)
    basic.showNumber(channel)
})

basic.forever(function () {
    if (ship != null) {
        ship.change(LedSpriteProperty.X, randint(-1, 1))
        ship.change(LedSpriteProperty.Y, randint(1, 0))
        basic.pause(1000)
        if (player.isTouching(ship)) {
            you_lose()
        }
        if (ship.get(LedSpriteProperty.Y) >= 4) {
            ship.set(LedSpriteProperty.Y, 0)
            radio.sendString("#put" + "bandits")
            game_move()
            basic.pause(2000)
        }
    }
})

basic.forever(function () {
    if (ship2 != null) {
        ship2.change(LedSpriteProperty.Y, randint(2, 0))
        basic.pause(200)
        if (player.isTouching(ship2)) {
            you_lose()
        }
        if (ship2.get(LedSpriteProperty.Y) >= 4) {
            ship2.set(LedSpriteProperty.Y, 0)
            radio.sendString("#put" + "check your 6")
            game_move()
            basic.pause(2000)
        }
    }
})

basic.forever(function () {
    if (ship3 != null) {
        ship3.change(LedSpriteProperty.X, randint(-1, 1))
        ship3.ifOnEdgeBounce()
        ship3.change(LedSpriteProperty.Y, randint(2, 0))
        basic.pause(1500)
        if (player.isTouching(ship3)) {
            you_lose()
        }
        if (ship3.get(LedSpriteProperty.Y) >= 4) {
            ship3.set(LedSpriteProperty.Y, 0)
            radio.sendString("#put" + "pull up! ")
            game_move()
            basic.pause(2000)
        }
    }
})

basic.forever(function () {
    player.change(LedSpriteProperty.X, Math.round((512 - pins.analogReadPin(AnalogPin.P2)) / 128))
    player.change(LedSpriteProperty.Y, Math.round((512 - pins.analogReadPin(AnalogPin.P1)) / -128))
    player.ifOnEdgeBounce()
    basic.pause(100)
})
```

## Robot PU setup

On the Robot PU micro:bit, load a MakeCode project that forwards the gamepad radio commands. Make sure the channel matches the gamepad:

```typescript
robotPuPro.setChannel(166)
radio.onReceivedValue(function (name, value) {
    robotPuPro.runKeyValueCommand(name, value)
})
radio.onReceivedString(function (receivedString) {
    robotPuPro.runStringCommand(receivedString)
})
```

## More resources

- [Play Video Games with PU on Robot Gyms](https://robotgyms.com/courses/the-story-of-pu-book-3-growth/lessons/growing-with-robot-pu/topic/play-video-games-with-pu/)

## Tips

- The `#put` prefix is what Robot Pu uses to speak a phrase through `runStringCommand`.
- Keep `game` and `music` packages enabled in MakeCode.
- The fire button is on **P16**; the joystick uses **P1** (up/down) and **P2** (left/right).
