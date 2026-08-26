# Gamepad Controls

This tutorial explains how to use the **Robot PU Gamepad** extension to read the joystick, handle buttons, and control the robot with gestures.

## What you need

- A **Robot PU** with a micro:bit installed
- A second micro:bit for the **gamepad**
- The `pxt-robotpu-gamepad` extension loaded in the gamepad project

## Start the gamepad

Every gamepad program should begin with `robotPuGamepad.start()`. This sets up the radio channel, button pull-ups, default button handlers, and the background loop that sends joystick and tilt data.

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")
robotPuGamepad.start()
```

## Joystick

The joystick uses the analog pins **P1** (up/down) and **P2** (left/right). The extension automatically sends `#puturn` and `#puspeed` to the robot in the background.

You can also read the joystick values at any time with:

```typescript
let x = robotPuGamepad.joystickX()
let y = robotPuGamepad.joystickY()
basic.showNumber(x)
basic.showNumber(y)
```

- `joystickX()` returns a number from `-1` (left) to `1` (right).
- `joystickY()` returns a number from `-1` (backward) to `1` (forward).

Try this in a `basic.forever` loop to watch the values change:

```typescript
basic.forever(function () {
    basic.showNumber(robotPuGamepad.joystickX())
    basic.pause(500)
})
```

## Buttons

### Default button controls

The five external buttons on **P8, P13, P14, P15, and P16** are mapped to B0–B4. After `start()`, they send the default `#puB` commands:

| Pin | Button | `#puB` value | Common action |
|-----|--------|--------------|---------------|
| P8  | B0     | 0            | jump / action 0 |
| P13 | B1     | 1            | autopilot |
| P14 | B2     | 2            | jump |
| P15 | B3     | 3            | soccer kick |
| P16 | B4     | 4            | dance |

If you override a button with `onButton`, you can reset it to the default action with `useDefaultButtonControls`:

```typescript
robotPuGamepad.useDefaultButtonControls()
```

### Custom button mapping

You can make a button run your own code. This example makes **B0** send a custom string:

```typescript
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello!")
})
```

Note: this replaces the default action for that button. Call `useDefaultButtonControls` to restore the default mapping.

## Gesture control

When `start()` runs, a background loop continuously reads the gamepad tilt:

- **Roll** (left/right tilt) → sent as `#puroll` to control the robot's head yaw.
- **Pitch** (forward/back tilt) → sent as `#pupitch` to control the robot's head pitch.

You do not need to write code for this; it works automatically after `start()`. Try tilting the gamepad left/right and up/down while the robot is in walk mode.

If you want to read the raw tilt values yourself, use the `input.rotation` blocks:

```typescript
let roll = input.rotation(Rotation.Roll)
let pitch = input.rotation(Rotation.Pitch)
```

## Send raw radio commands

The gamepad normally sends joystick, button, and tilt data automatically. You can also send these commands manually with the new `send` blocks:

```typescript
robotPuGamepad.sendSpeed(0.5)
robotPuGamepad.sendTurn(-0.5)
robotPuGamepad.sendPitch(15)
robotPuGamepad.sendRoll(15)
robotPuGamepad.sendButton(robotPuGamepad.GamepadButton.B0)
```

- `sendSpeed` sends `#puspeed` (`-1` to `1`).
- `sendTurn` sends `#puturn` (`-1` is left, `1` is right, `0` is straight).
- `sendPitch` sends `#pupitch` in degrees.
- `sendRoll` sends `#puroll` in degrees.
- `sendButton` sends a `#puB` action for `B0`–`B4`.

These are useful when you want to drive the robot from code instead of the joystick.

## Channel and name

You can change the radio channel and name at any time:

```typescript
robotPuGamepad.setName("PU")
robotPuGamepad.setChannel(166)
basic.showNumber(robotPuGamepad.currentChannel())
```

`setChannel` also updates `radio.setGroup` so the gamepad and robot stay paired. `currentChannel` returns the current channel number.

## Full example

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")

// Make B0 say a greeting instead of the default action. You have to write code to handle the #putHello command on the robot side, otherwise it will be ignored.
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello, I am PU")
})


robotPuGamepad.start()

basic.forever(function () {
    // Display the joystick x value on the LED screen
    basic.showNumber(robotPuGamepad.joystickX())
    basic.pause(200)
})
```

## Try it

1. Load the example onto the gamepad micro:bit.
2. Move the joystick and watch the `joystickX` value change.
3. Press **B0** and listen to what Robot Pu says.
4. Tilt the gamepad and watch the robot's head move.

## Challenge

Can you make **B1** display the current `joystickY` value on the LED screen, and **B2** restore the default button controls? Try combining `onButton`, `joystickY`, and `useDefaultButtonControls`.
