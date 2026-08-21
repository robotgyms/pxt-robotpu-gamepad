robotPuGamepad.setChannel(166)
robotPuGamepad.setName("PU")
robotPuGamepad.useDefaultButtonControls()
robotPuGamepad.onButtonB(robotPuGamepad.GamepadButton.B0, function () {
    radio.sendString("#putHello")
})
robotPuGamepad.start()
basic.showNumber(robotPuGamepad.currentChannel())
