# The Basic Gamepad Idea

This is the original gamepad program that shows how a second micro:bit can be turned into a radio controller for **Robot Pu**. It reads a joystick, external buttons, and on-board buttons, then sends the values to the robot over the micro:bit radio.

## What you will learn

- How the radio channel is set and changed
- How the joystick values are converted and sent
- How external buttons send commands
- How the micro:bit A / B / AB buttons work

## The full program

```typescript

let y = 0
let x = 0
let pitch = 0
let roll = 0    
let my_word = ""
let c = 0
let r = 0
let cmd_count = 0
let ack_count = 0
let name = ""
let hidden = 0
let channel = 0

pins.onPulsed(DigitalPin.P16, PulseValue.High, function () {
    radio.sendValue("#puB", 4)
})

pins.onPulsed(DigitalPin.P13, PulseValue.High, function () {
    radio.sendValue("#puB", 1)
})

pins.onPulsed(DigitalPin.P14, PulseValue.High, function () {
    radio.sendValue("#puB", 2)
})

input.onButtonPressed(Button.A, function () {
    radio.sendValue("#puA", 1)
    channel += 1
    if (channel > 255) {
        channel = 0
    }
    radio.setGroup(channel)
    basic.showNumber(channel - hidden)
})

pins.onPulsed(DigitalPin.P15, PulseValue.High, function () {
    radio.sendValue("#puB", 3)
})

input.onButtonPressed(Button.AB, function () {
    basic.showNumber(channel)
    radio.sendValue("#puAB", 1)
    radio.sendString("#pun" + name)
    basic.showString(name)
    basic.showNumber(channel - hidden)
})

radio.onReceivedString(function (receivedString) {
    if (receivedString == "#puack") {
        ack_count += 1
    }
})

input.onButtonPressed(Button.B, function () {
    radio.sendValue("#puB", 1)
    channel += -1
    if (channel < 0) {
        channel = 255
    }
    radio.setGroup(channel)
    basic.showNumber(channel - hidden)
})

pins.onPulsed(DigitalPin.P8, PulseValue.High, function () {
    radio.sendValue("#puB", 0)
    cmd_count += 1
})

function init_radio () {
    channel = 174
    hidden = 160
    radio.setGroup(channel)
    basic.showNumber(channel - hidden)
}

function Init_robot () {
    name = "Bob"
    init_radio()
    ack_count = 1
    cmd_count = 1
}

function init_buttons () {
    pins.setPull(DigitalPin.P8, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P13, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P14, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P15, PinPullMode.PullUp)
    pins.setPull(DigitalPin.P16, PinPullMode.PullUp)
}

function read_joytick(){
    x = (512 - pins.analogReadPin(AnalogPin.P2)) / 512
    y = (512 - pins.analogReadPin(AnalogPin.P1)) / 512
    radio.sendValue("#puspeed", y)
    radio.sendValue("#puturn", x)
}

function read_gesture(){
    pitch = input.rotation(Rotation.Pitch)
    roll = input.rotation(Rotation.Roll)
    radio.sendValue("#pupitch", pitch)
    radio.sendValue("#puroll", roll)
}

Init_robot()
init_buttons()
basic.forever(function () {
    read_joytick()
    read_gesture()
    basic.pause(10)
})
```

## How the software works

### 1. Variables

At the bottom of the program, several variables are declared:

- `channel` — the current radio group.
- `hidden` — an offset so the LED display shows a small number.
- `name` — the gamepad name, broadcast with the `#pun` command.
- `x` and `y` — the joystick values, mapped from the analog pins.
- `pitch` and `roll` — the gamepad tilt values used for head control.

### 2. `init_radio()` / `initRadio()`

The original program sets the default radio group to `174` and `hidden` to `160`. The radio group tells the micro:bit which "channel" to use. The LED display shows `channel - hidden` (so `174 - 160 = 14` at start). Both the gamepad and the robot must use the same radio group to talk.

In the `pxt-robotpu-gamepad` extension, `setChannel()` stores the channel value and `initRadio()` uses it when `start()` runs. This means you can call `robotPuGamepad.setChannel(166)` before `start()` and the gamepad will honor your choice instead of resetting it.

### 3. `init_buttons()`

External buttons are connected to **P8, P13, P14, P15, and P16**. The micro:bit enables internal pull-up resistors on these pins so each pin is high until the button pulls it low.

| Pin | Button | `#puB` value |
|-----|--------|--------------|
| P8  | B0     | 0            |
| P13 | B1     | 1            |
| P14 | B2     | 2            |
| P15 | B3     | 3            |
| P16 | B4     | 4            |

### 4. `Init_robot()`

This is the startup function. It sets the gamepad name to `"Bob"`, runs `init_radio()`, and initializes the command and acknowledge counters.

### 5. The main `basic.forever` loop

This runs forever in the background. It calls two helper functions — one for the joystick and one for the gamepad tilt:

- `read_joytick()` — reads the joystick and sends `#puturn` and `#puspeed`.
- `read_gesture()` — reads the gamepad tilt and sends `#pupitch` and `#puroll`.
- `basic.pause(10)` — adds a small delay to prevent the loop from overwhelming the radio.

### 6. External buttons (P8, P13–P16)

Each button sends a `#puB` value when pressed:

| Pin | `#puB` value | Common use |
|-----|--------------|------------|
| P8  | 0 | B0 action |
| P13 | 1 | B1 action |
| P14 | 2 | B2 action |
| P15 | 3 | B3 action |
| P16 | 4 | B4 action |

These are action buttons. The robot can map each value to a behavior such as jump, dance, kick, or rest.

### 7. `read_joytick()` / `readJoystick()`

This function reads the analog joysticks on **P1** and **P2** and converts their 0–1023 values to a `–1` to `1` range. It then sends:

- `#puturn` — how much the player wants to turn (left/right)
- `#puspeed` — how fast the player wants to move (forward/backward)

In the extension, these are split into `robotPuGamepad.sendTurn()` and `robotPuGamepad.sendSpeed()`. You can also call them directly from your own code.

### 8. `read_gesture()` / `readGesture()`

This function reads the current tilt of the gamepad using `input.rotation`. It sends:

- `#pupitch` — the up/down tilt, controlling the head pitch
- `#puroll` — the left/right tilt, controlling the head yaw

In the extension, this becomes `robotPuGamepad.sendPitch()` and `robotPuGamepad.sendRoll()`.

### 9. A / B / AB buttons

- **Button A** increases the radio `channel` by one, wraps around from `255` to `0`, and shows the new channel.
- **Button B** decreases the channel.
- **A + B together** show the current channel, send the name as `#punBob`, and send a status `#puAB 1`.

### 10. `radio.onReceivedString`

The gamepad listens for the string `#puack`. Each time it receives one, it increments `ack_count`. This can be used to confirm the robot is receiving the commands.


### 11. How the extension wraps this code

The current `pxt-robotpu-gamepad` extension turns the original program into these helpers:

- `robotPuGamepad.start()` — sets up radio, buttons, and the background loop.
- `robotPuGamepad.setChannel()` and `robotPuGamepad.setName()` — set the channel and name before `start()`.
- `robotPuGamepad.joystickX()` and `robotPuGamepad.joystickY()` — read the analog joysticks.
- `robotPuGamepad.sendSpeed()`, `sendTurn()`, `sendPitch()`, `sendRoll()`, `sendButton()` — wrap `radio.sendValue`.

When you use the extension, `start()` calls `initRadio()`, `initButtons()`, and `useDefaultButtonControls()` for you.

## Radio commands and protocols

The gamepad and Robot Pu communicate over the micro:bit **radio** protocol. They must be on the same **radio group** (the same `channel` value). The gamepad sends two kinds of messages:

### Value messages

`radio.sendValue(name, value)` sends a number with a name tag. Robot Pu uses these for joystick-style control and action codes.

| Key | Value range | What it does |
|-----|-------------|--------------|
| `#puspeed` | `-1 .. 1` | Forward / backward walking speed. Negative = backward. |
| `#puturn` | `-1 .. 1` | Left / right turning. `-1` is full left, `1` is full right. |
| `#pupitch` | `-90 .. 90` (degrees) | Up / down tilt of the gamepad; controls head pitch. |
| `#puroll` | `-90 .. 90` (degrees) | Left / right tilt of the gamepad; controls head yaw. |
| `#puB` | `0 .. 4` | Action buttons: B0, B1, B2, B3, B4. |
| `#puAB` | `1` | A + B status trigger. |
| `#puA` | `1` | A button status trigger. |

### String messages

`radio.sendString(text)` sends a text string. Robot Pu uses these for text-to-speech, singing, and name commands.

| Format | Meaning |
|--------|---------|
| `#put<text>` | Robot Pu says `<text>` out loud. |
| `#pun<name>` | Set the gamepad / robot name string to `<name>`. |
| `#pus<song>` | Robot Pu sings `<song>`. |
| `#pulogo` | Trigger logo-related behavior. |

### How the robot receives the commands

On the **Robot Pu** micro:bit, forward the radio packets to the `robotPuPro` extension:

```typescript
radio.onReceivedValue(function (name, value) {
    robotPuPro.runKeyValueCommand(name, value)
})

radio.onReceivedString(function (text) {
    robotPuPro.runStringCommand(text)
})
```

`runKeyValueCommand(key, value)` handles the joystick and action commands.
`runStringCommand(text)` handles the text, song, and name commands.

### Channel / pairing

Both devices must use the same radio group:

```typescript
radio.setGroup(channel)
```

The gamepad uses `channel = 174` by default. Use the **A** and **B** buttons to change the channel, then make sure Robot Pu is set to the same group with `robotPuPro.setChannel(channel)` or `radio.setGroup(channel)`.

### BLE to radio bridge

You can also control Robot Pu from a phone or app over **BLE**:

1. A controller micro:bit connects to the phone over BLE.
2. The controller receives BLE events and converts them to `radio.sendValue(...)` or `radio.sendString(...)`.
3. The Robot Pu micro:bit receives the radio packets and calls `robotPuPro.runKeyValueCommand(...)` or `robotPuPro.runStringCommand(...)`.

This lets you use the same `#pu` command set from any Bluetooth controller.

## Try it

1. Upload the program to the gamepad micro:bit.
2. Make sure Robot Pu is using the same radio channel.
3. Move the joystick and watch Robot Pu move.
4. Press external buttons and watch the corresponding actions.
