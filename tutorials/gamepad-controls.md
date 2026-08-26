# Gamepad Controls

This tutorial explains how to use the **Robot PU Gamepad** extension to read the joystick, handle buttons, and control the robot with gestures.

Overall, the gamepad sends commands to the robot via radio. The robot receives these commands, executes them, and echoes status information back to the gamepad via radio. This requires a gamepad program running on one micro:bit and a robot program running on another micro:bit.

## What you need

- A **Robot PU** with a micro:bit installed
- A second micro:bit for the **gamepad**
- The `pxt-robotpu-gamepad` extension loaded in the gamepad project

## Start the gamepad

Every gamepad program should begin with `robotPuGamepad.start()`. This sets up the radio channel, button pull-ups, default button handlers, and the background loop that sends joystick and tilt data.

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.start()
```

This is the minimum setup required to get the gamepad working to control the robot PU using default button mappings.


## Joystick

The joystick uses the analog pins **P1** (up/down) and **P2** (left/right). The extension automatically sends `#puturn` and `#puspeed` to the robot in the background.

You can also read the joystick values at any time with `joystickX()` and `joystickY()`. Inside these functions, the raw 0–1023 analog values are converted to the `-1 .. 1` range:

```typescript
// P2 (left/right) is mapped to x
export function joystickX(): number {
    return (512 - pins.analogReadPin(AnalogPin.P2)) / 512
}

// P1 (up/down) is mapped to y
export function joystickY(): number {
    return (512 - pins.analogReadPin(AnalogPin.P1)) / 512
}
```

Then call these functions to get the joystick values:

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

If you want to control the robot's head yourself, send the tilt values with `sendRoll` and `sendPitch`:

```typescript
basic.forever(function () {
    let roll = input.rotation(Rotation.Roll)
    let pitch = input.rotation(Rotation.Pitch)
    robotPuGamepad.sendRoll(roll)
    robotPuGamepad.sendPitch(pitch)
    basic.pause(10)
})
```

- `sendRoll` sends `#puroll` to control the robot's head yaw (left/right).
- `sendPitch` sends `#pupitch` to control the robot's head pitch (up/down).

On the Robot PU side, `runKeyValueCommand` maps these to `robotPuPro.roll()` and `robotPuPro.pitch()`, which control the robot's head movements.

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

These blocks simply wrap `radio.sendValue`. For example, the extension does:

```typescript
export function sendSpeed(speed: number): void {
    radio.sendValue("#puspeed", speed)
}

export function sendTurn(turn: number): void {
    radio.sendValue("#puturn", turn)
}
```

## Control the robot movements with the joystick

`start()` already runs a background loop that sends joystick values. If you want to drive the robot from your own code, read the joystick and send `turn` and `speed` directly:

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")

basic.forever(function () {
    let x = robotPuGamepad.joystickX()
    let y = robotPuGamepad.joystickY()
    robotPuGamepad.sendTurn(x)
    robotPuGamepad.sendSpeed(y)
    basic.pause(10)
})
```
Don't forget to add the `basic.pause(10)` to avoid overwhelming the radio channel.

### Joystick to robot movement

- Push the joystick forward → `joystickY()` is positive → robot moves forward.
- Pull the joystick back → `joystickY()` is negative → robot moves backward.
- Push the joystick right → `joystickX()` is positive → robot turns right.
- Push the joystick left → `joystickX()` is negative → robot turns left.

All these commands are automatically handled on the Robot PU side — you don't need to map the radio commands to robot actions yourself. `runKeyValueCommand` maps `#puspeed` to `robotPuPro.speed()` and `#puturn` to `robotPuPro.turn()`.

If you want to handle them yourself, here is a minimal custom handler in robot PU's code:

```typescript
robotPuPro.setChannel(166)

radio.onReceivedValue(function (name, value) {
    if (name == "#puspeed") {
        // joystickY: -1..1  → sets the backward/forward speed
        robotPuPro.speed(value)
    } else if (name == "#puturn") {
        // joystickX: -1..1  → sets the turn / side-step direction
        robotPuPro.turn(value)
    }
})

// Handle walking logic in main loop
basic.forever(function () {
    // Hard left/right stick while almost stopped = side step
    if (Math.abs(robotPuPro.walkDirection) > 0.9 && Math.abs(robotPuPro.walkSpeed) < 0.2) {
        robotPuPro.sideStep(robotPuPro.walkDirection)
    } else {
        // Normal walking with turn / direction
        robotPuPro.walk(robotPuPro.walkSpeed, robotPuPro.walkDirection)
    }
    basic.pause(20)
})
```

- `speed()` sets `walkSpeed` from `#puspeed` (`-1..1`).
- `turn()` sets `walkDirection` from `#puturn` (`-1..1`).
- `walk(speed, direction)` drives forward/backward and turns at the same time.
- If the stick is pushed far left/right while not moving, `sideStep(direction)` moves the robot sideways.

In `robotPuPro.walk`, the speed controls how fast the legs move, and the turn controls the left/right leg turning angles. If the turn is 0, both legs use the same turning angle. If asked to turn left, the left leg turns less; if asked to turn right, the right leg turns less. This creates a walking-and-turning motion. The more the joystick is pushed forward, the faster the robot moves. The more the joystick is pushed to the side, the more the legs turn. By combining joystick push and tilt angle, the robot can achieve different walking and turning speeds.

Robot PU also handles balance, so the actual `robotPuPro.walk` code is more complex than this simplified example.

## Custom gamepad command example

On the gamepad, you can make a button send a custom string:

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")

// Make B0 send a custom string instead of the default action.
// You have to write code on the robot side to handle the #putHello command,
// otherwise it will be ignored.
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

On the Robot PU side, intercept the `#putHello` string and turn it into a jump action:

```typescript
robotPuPro.setChannel(166)

radio.onReceivedString(function (receivedString) {
    if (receivedString == "#putHello, I am PU") {
        // Trigger the jump action
        robotPuPro.jump()
    } else {
        // Pass all other strings to the default handler
        robotPuPro.runStringCommand(receivedString)
    }
})

radio.onReceivedValue(function (name, value) {
    robotPuPro.runKeyValueCommand(name, value)
})
```

Now pressing **B0** on the gamepad makes Robot PU jump.

## Try it

1. Load the gamepad example onto the gamepad micro:bit.
2. Load the robot example onto the Robot PU micro:bit.
3. Move the joystick and watch the `joystickX` value change.
4. Press **B0** and watch Robot PU jump.
5. Tilt the gamepad and watch the robot's head move.

## Challenge

Can you make **B1** display the current `joystickY` value on the LED screen, and **B2** restore the default button controls? Try combining `onButton`, `joystickY`, and `useDefaultButtonControls`.
