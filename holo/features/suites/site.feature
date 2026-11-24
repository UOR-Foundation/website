Feature: site

  The UOR Foundation site as a Prism application, in app/: given a path, the
  model answers the page it holds for that path, as lines of key=value the View
  draws, and refuses every other request. A request is read as its length and
  two numbers: its first eight bytes and its next eight, each in base 256. A
  path of at most sixteen bytes is exactly one such triple.

  @SITE-01 @build
  Scenario: The site routes a request to the home page exactly when the request is the one byte path /
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.home_exactly_root and Site.home_served
    Then a request is the home path exactly when it is one byte long and that byte is 47
    And prism-code build replays the request / answered with the home page

  @SITE-02 @build @rejects
  Scenario: The site answers not found to every request that is not the path of a page it holds
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.unknown_refused
    Then every request that is not the path of the home, about or framework page is routed to no page
    And prism-code build replays the empty request, //, ., 0, /docs/, a zero byte, /about, /about/x and /framework, each answered not found

  @SITE-03 @build
  Scenario: The site routes a request to the about page exactly when the request is the seven byte path /about/
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.about_exactly_path and Site.about_served
    Then a request is the about path exactly when it is seven bytes long and those bytes are /about/
    And prism-code build replays the request /about/ answered with the about page

  @SITE-04 @build
  Scenario: The site routes a request to the framework page exactly when the request is the eleven byte path /framework/
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.framework_exactly_path and Site.framework_served
    Then a request is the framework path exactly when it is eleven bytes long and those bytes are /framework/
    And prism-code build replays the request /framework/ answered with the framework page
