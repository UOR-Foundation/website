Feature: site

  The UOR Foundation site as a Prism application, in app/: given a path, the
  model answers the page it holds for that path, as lines of key=value the View
  draws, and refuses every other request.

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
    Then every request that is not the home path is routed to no page
    And prism-code build replays the empty request, //, ., 0, /docs/ and a zero byte, each answered not found
