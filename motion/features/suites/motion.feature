Feature: motion

  How uor.foundation moves: one braille loader and one decode sweep, as total
  functions on natural numbers. The site draws exactly what this app answers.

  @MO-01 @build
  Scenario: Every frame of the loader is one braille cell with at least one dot
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.loaderCell
    Then for every tick the loader's dots are a number from 1 to 255
    And prism-code build replays ticks 0 to 8, 15, 16 and 255, each answered with one cell of three bytes

  @MO-02 @build
  Scenario: The loader repeats every eight ticks: a frame depends on the tick only through its phase, and the phase of a tick eight later is the same
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.phaseBounded and Motion.loaderRepeats
    Then the phase of every tick is below eight and equals the phase of the tick eight later
    And prism-code build replays ticks 0 and 8, answered with the same cell

  @MO-03 @build
  Scenario: A sweep never changes the length of a line: the characters shown, coded and hidden always add up to it
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.sweepKeepsLength
    Then for every length, start and front the three parts add up to the length

  @MO-04 @build
  Scenario: Under a sweep the shown part never passes the coded part, the coded part never passes the end of the line, and at most thirteen characters are coded at once
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.sweepOrder
    Then shown is at most coded, coded is at most the length, and coded less shown is at most 13

  @MO-05 @build
  Scenario: A sweep never takes back what it has shown or decoded as its front advances
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.shownNeverTakenBack and Motion.codedNeverTakenBack
    Then a later front never shows fewer characters and never codes up to an earlier one

  @MO-06 @build
  Scenario: A sweep shows nothing of a line before its front reaches it, and all of it once the front has passed its end by the width of the front
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.sweepStartsHidden and Motion.sweepEnds
    Then a front at or before the start of a line leaves it all hidden
    And a front at the end of a line plus 13 or later leaves it all shown

  @MO-07 @build
  Scenario: Every byte is drawn as a cell of its own between U+2800 and U+28FF, and two bytes never share a cell
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.cellIsBraille and Motion.cellKeepsByte
    Then the cell of a byte is the code point 10240 plus the byte
    And prism-code build replays bytes 0, 1, 32, 63, 64, 97, 115, 127, 128 and 255, each answered with its cell in UTF-8

  @MO-08 @build
  Scenario: A sweep lasts at least 233 and at most 610 milliseconds, and a longer line never takes less time
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.durationBounded and Motion.durationNeverShorter
    Then a line of no characters takes 233 milliseconds and a line of 377 or more takes 610

  @MO-09 @build @rejects
  Scenario: The app answers invalid request to a request whose first byte names no motion or whose length is not that motion's
    Given the motion model in app/src/Motion.lex.tex
    When prism-code check has Lean's kernel prove Motion.acceptsOnlyKnown and Motion.acceptsOnlySized
    Then a request is accepted only when its first byte is 1 to 5 and its length is 2, 2, 7, 3 or 1 for that byte
    And prism-code build replays an empty request, unknown first bytes and requests one byte short or long, each answered invalid request

  @MO-10 @open
  Scenario: In the site's preview a loader frame lasts 89 milliseconds and no line moves during a sweep, measured in a browser and recorded in docs/verification.md
    Given the site's local preview in a browser
    When the time between loader frames and the position of every line under a sweep are measured
    Then the figures are recorded in docs/verification.md and nothing here asserts them
