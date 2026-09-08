# Hello Robot PU — Gamepad Remote Control

This tutorial shows how to use the **Robot PU Gamepad** extension to control a Robot PU robot with a second micro:bit.

## What you need

- A **Robot PU** with a micro:bit installed
- A second micro:bit for the **gamepad**
- Both micro:bits set to the same radio channel

## Part 1 — Gamepad micro:bit

1. Create a new micro:bit MakeCode project.
2. Add the `pxt-robotpu-gamepad` extension.
3. In the **on start** block add:

```typescript
robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")
robotPuGamepad.start()
```

This starts the gamepad on channel `166` and name `PU`.

Then upload the program to the gamepad micro:bit.

### Default controls

After `start()`, the gamepad sends these radio values to the robot:

- Joystick left/right on P1/P2 → `#puturn` and `#puspeed`
- Gamepad tilt → `#pupitch` and `#puroll`
- External buttons B0–B4 (P8, P13–P16) → `#puB` with values `0`–`4`
- On-board **A** / **B** / **AB** buttons → channel change, name, and status

You can restore the default button actions at any time with:

```typescript
robotPuGamepad.useDefaultButtonControls()
```

### Custom button mapping

Use the `on gamepad button` block to run your own code. This example makes **B0** send a different radio message:

```typescript
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello!")
})
```
Note: this will override the default button action for B0. The `#put...` prefix is already understood by the robot; if you invent a new command you must also add a handler for it on the robot side.

You can use `useDefaultButtonControls()` to restore the default button actions.

## Manual radio commands

If you want to control the robot without the joystick, you can send raw commands directly:

```typescript
robotPuGamepad.sendSpeed(0.5)
robotPuGamepad.sendTurn(0.5)
robotPuGamepad.sendPitch(15)
robotPuGamepad.sendRoll(15)
robotPuGamepad.sendButton(robotPuGamepad.GamepadButton.B0)
```

- `sendSpeed` sends `#puspeed` (`-1` to `1`).
- `sendTurn` sends `#puturn` (`-1` is left, `1` is right, `0` is straight).
- `sendPitch` sends `#pupitch` (degrees).
- `sendRoll` sends `#puroll` (degrees).
- `sendButton` sends `#puB` with a `B0`–`B4` value.

## Part 2 — Robot PU micro:bit

1. Create a second micro:bit project.
2. Add the `pxt-robotpu` extension.
3. Set the same channel and forward the radio commands:

```typescript
robotPuPro.setChannel(166)
radio.onReceivedValue(function (name, value) {
    robotPuPro.runKeyValueCommand(name, value)
})
radio.onReceivedString(function (receivedString) {
    robotPuPro.runStringCommand(receivedString)
})
```

The `runKeyValueCommand` and `runStringCommand` functions pass the gamepad messages to the Robot PU controller.

Then upload the program to the robot micro:bit.

## Try it

1. Flash the gamepad program to the gamepad micro:bit if you haven't already.
2. Flash the robot program to the Robot PU micro:bit if you haven't already.
3. Move the joystick — the robot should walk and turn.
4. Press B1–B4 to trigger the default actions (e.g., jump, dance, kick).

## Optional V2 feature

If your gamepad micro:bit is V2, you can add the logo-touch sentence picker shown in `gesture-pointer-chatbox.md`.
