/**
 * Test file for the pxt-robotpu-gamepad extension.
 *
 * How to run: add this file to a micro:bit MakeCode project together with the
 * extension and flash it to the gamepad micro:bit. `start()` must be called
 * once in the on-start block; it initializes the radio, buttons, and the
 * background loop that sends joystick/tilt data.
 *
 * What to expect (pass criteria):
 * - The LED display scrolls the radio channel (166) then the channel offset (6).
 * - The joystick background loop sends `#puturn` / `#puspeed` values in the
 *   -1..1 range whenever the stick is moved (verify on the Robot PU receiver).
 * - Pressing external button B0 sends `#putHello` as a radio string.
 * - `currentChannel()` returns 166 and `joystickX()`/`joystickY()` return
 *   numbers in -1..1, shown on the display.
 * - The `sendSpeed`/`sendTurn`/`sendPitch`/`sendRoll`/`sendButton` calls
 *   compile and send the matching `#puspeed`, `#puturn`, `#pupitch`, `#puroll`,
 *   and `#puB` radio values without errors.
 *
 * A run is a pass when the program downloads and runs without errors and the
 * expected values appear on the display / are received by the robot.
 */

// Set the radio channel to 166. Expect: gamepad joins radio group 166.
robotPuGamepad.setChannel(166)

// Show the current channel. Expect: the display scrolls 166.
basic.showNumber(robotPuGamepad.currentChannel())

// Set the robot name. Expect: a `#punPU` string is broadcast over radio.
robotPuGamepad.setName("PU")

// Restore B0–B4 to the default actions. Expect: pressing an external button
// sends `#puB` with the matching 0–4 value.
robotPuGamepad.useDefaultButtonControls()

// Override B0 with a custom handler. Expect: pressing B0 sends `#putHello`. It will override the default action of B0 button
robotPuGamepad.onButton(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello")
})

// Send `#puB 0`. Expect: robot triggers the B0 action.
robotPuGamepad.sendButton(robotPuGamepad.GamepadButton.B0)

// Initialize the gamepad. Expect: channel shown on the display, then the
// background loop starts sending joystick/tilt values every ~10 ms.
robotPuGamepad.start()

// Show the current joystick X/Y. Expect: a number in -1..1 on the display.
basic.showNumber(robotPuGamepad.joystickX())
basic.showNumber(robotPuGamepad.joystickY())

// Send `#puspeed 0.5`. Expect: robot moves forward at half speed.
robotPuGamepad.sendSpeed(0.5)

// Send `#puturn 0.5`. Expect: robot turns right.
robotPuGamepad.sendTurn(0.5)

// Send `#pupitch -15`. Expect: robot head tilts up 15 degrees.
robotPuGamepad.sendPitch(-15)

// Send `#puroll 25`. Expect: robot head turns 25 degrees.
robotPuGamepad.sendRoll(25)

