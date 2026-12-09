# Radio Control Protocol

This tutorial explains how the **Robot PU Gamepad** talks to **Robot PU** over the micro:bit radio.

## The basic workflow

```
Gamepad micro:bit
  ├── Read joystick → #puturn / #puspeed
  ├── Read tilt     → #puroll / #pupitch
  ├── Press A/B/AB  → #puA / #puB / #puAB
  └── B0–B4 buttons → #puB 0..4
          ↓ micro:bit radio (same channel)
Robot PU micro:bit
  ├── radio.onReceivedValue → robotPuPro.runKeyValueCommand(key, value)
  └── radio.onReceivedString → robotPuPro.runStringCommand(text)
          ↓
      Robot PU moves / speaks / poses
```

The gamepad sends two kinds of messages:

- **`radio.sendValue(key, value)`** for numbers such as speed, turn, pitch, and roll.
- **`radio.sendString(text)`** for commands such as voice, name, or songs.

## Key/value commands

These commands are sent with `radio.sendValue("#key", value)` and processed by `robotPuPro.runKeyValueCommand` on the robot.

| Command | Value | What Robot PU does |
|---------|-------|--------------------|
| `#puturn` | -1.0 to 1.0 | Turn left/right. 0 is straight. |
| `#puspeed` | -1.0 to 1.0 | Move forward/backward. 0 is stop. |
| `#puroll` | degrees | Head yaw (left/right). |
| `#pupitch` | degrees | Head pitch (up/down). |
| `#puB` | 0..4 | Trigger the mapped B0..B4 action. |
| `#puA` | 1 | micro:bit A button pressed on the gamepad. |
| `#puB` | 1 | micro:bit B button pressed on the gamepad. |
| `#puAB` | 1 | micro:bit A+B buttons pressed together. |
| `#pulogo` | 1 | Logo touch (V2 only). |
| `#purs` | pose number | Change to a preset pose. |

## String commands

These commands are sent with `radio.sendString("#pu...")` and processed by `robotPuPro.runStringCommand`.

| Command format | What Robot PU does |
|----------------|--------------------|
| `#put<words>` | Text-to-speech. For example `#putHello!` makes Robot PU say "Hello!". |
| `#pus<lyric>` | Buffered singing. Robot PU sings the lyric using 6 segments. |
| `#pun<name>` | Update the robot’s name/serial. For example `#punPU`. |
| `#puhi<name>` | Greeting: "My friend <name> is here". |
| `#puc:<sn>:<code>` | Status / confirmation code (sent from the robot, not the gamepad). |

## What the gamepad sends

When you call `robotPuGamepad.start()`, the gamepad starts a background loop.

### Joystick (10 ms)

```typescript
radio.sendValue("#puturn", robotPuGamepad.joystickX())
radio.sendValue("#puspeed", robotPuGamepad.joystickY())
```

- `joystickX()` returns `-1..1` for left/right.
- `joystickY()` returns `-1..1` for backward/forward.

### Tilt (10 ms)

```typescript
radio.sendValue("#pupitch", input.rotation(Rotation.Pitch))
radio.sendValue("#puroll", input.rotation(Rotation.Roll))
```

The gamepad tilt becomes the robot head tilt.

### micro:bit buttons

| Gamepad press | Radio message | Special side effect |
|---------------|---------------|---------------------|
| A | `#puA` | Increase radio channel by 1. |
| B | `#puB` | Decrease radio channel by 1. |
| A+B | `#puAB` and `#pun<name>` | Show and send the current name. |

### External B buttons (P8, P13, P14, P15, P16)

After `robotPuGamepad.start()`, the default mapping sends:

```typescript
radio.sendValue("#puB", 0)  // P8  → B0
radio.sendValue("#puB", 1)  // P13 → B1
radio.sendValue("#puB", 2)  // P14 → B2
radio.sendValue("#puB", 3)  // P15 → B3
radio.sendValue("#puB", 4)  // P16 → B4
```

You can override a button with `onButton(...)` and send any radio command you want.

## Robot PU receiver program

The robot side must forward radio messages to the `robotPuPro` extension:

```typescript
radio.onReceivedString(function (receivedString) {
    robotPuPro.runStringCommand(receivedString)
})

radio.onReceivedValue(function (name, value) {
    robotPuPro.runKeyValueCommand(name, value)
})

robotPuPro.setChannel(166)
```

This is the same receiver used by the `remote-control` tutorial in `pxt-robotpu`.

## Channel pairing

The gamepad uses `radio.setGroup(channel)` to join the robot’s radio group. You can see the current channel with `currentChannel()`:

```typescript
basic.showNumber(robotPuGamepad.currentChannel())
```

Both micro:bits must use the same group. Press **A** / **B** on the gamepad to change channels.

## Custom radio commands

If you do not want to use the built-in gamepad blocks, you can send commands directly with the `radio` blocks, or use the new `send` helpers in the extension:

```typescript
// Using the gamepad helpers
robotPuGamepad.sendSpeed(0.5)
robotPuGamepad.sendTurn(0)
robotPuGamepad.sendButton(robotPuGamepad.GamepadButton.B4)
radio.sendString("#putHello, I am PU")

// Or using raw radio blocks
radio.setGroup(166)
radio.sendValue("#puspeed", 0.5)
radio.sendValue("#puturn", 0)
radio.sendValue("#puB", 4)
```

## Full gamepad example

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")

// B0 says hello instead of the default action
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello!")
})

robotPuGamepad.start()
basic.showNumber(robotPuGamepad.currentChannel())
```

## Try it

1. Load the `Robot PU` receiver program onto the robot micro:bit.
2. Load a gamepad program onto the controller micro:bit.
3. Use the joystick to drive.
4. Tilt the gamepad to move the robot’s head.
5. Press the buttons and watch the robot react.

## Challenge

Can you send a custom radio command from a gamepad button? For example, make **B3** send `#putGood job!` and **B4** send `#purs1` to change the robot’s pose.

## Extending the protocol

The `#pu...` command set is not fixed. You can add new commands at both the gamepad side and the Robot PU side, as long as both sides agree on the command name and value.

### On the gamepad side

Use `robotPuGamepad.onButton(...)` or `radio.sendString` / `radio.sendValue` directly. For example, to add a "beep" command:

```typescript
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B2, function () {
    radio.sendString("#pub")
})
```

### On the Robot PU side

Edit `robotpu.ts` and add the new command to `cmdFuncDict` or to the `runStrCMD` logic. For the `"#pub"` beep example:

```typescript-fragment
this.cmdFuncDict["#pub"] = (v) => {
    music.playTone(Note.C, music.beat(BeatFraction.Quarter))
}
```

If the command takes a value, use a key/value command:

```typescript-fragment
// Gamepad side
radio.sendValue("#pukick", 100)

// Robot PU side
this.cmdFuncDict["#pukick"] = (v) => {
    this.kick(v)
}
```

### Naming convention

- Start every command with `#pu` to keep it clear that it belongs to the Robot PU protocol.
- Use `radio.sendValue` for numbers that vary continuously.
- Use `radio.sendString` for short text or one-shot commands.

### Example: custom action mapping

| Gamepad action | Radio message | Robot PU action |
| -------------- | ------------- | --------------- |
| B0 pressed     | `#pub`        | Beep            |
| B1 pressed     | `#pukick`     | Kick            |
| B2 pressed     | `#pudance`    | Dance           |
| Joystick X     | `#puturn`     | Turn            |
| Joystick Y     | `#puspeed`    | Walk            |

With this approach, each gamepad input can be mapped to exactly one robot action, and new actions can be added without breaking the existing commands.
