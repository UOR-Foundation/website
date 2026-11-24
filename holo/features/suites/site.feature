Feature: site

  The UOR Foundation site as a Prism application, in app/: given a path, the
  model answers the page it holds for that path, as lines of key=value the View
  draws and, for a blog post, the post's text after an empty line. It refuses
  every other request. A request is read as its length and six numbers: each
  next eight bytes, in base 256. A path of at most forty eight bytes is exactly
  one such reading. Each page has a flag that its path sets; the router picks
  the page whose flag is set.

  @SITE-01 @build
  Scenario: The site answers the home page exactly at its own path /: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.home_exactly_root, Site.home_alone and Site.home_picked
    Then the home flag is set exactly when the request is the one byte /
    And prism-code build replays the request / answered with the home page

  @SITE-02 @build @rejects
  Scenario: The site answers not found to a request that is no page's path: with no flag set the router picks no page, and a flag is set only at its own page's path
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.none_picked and the exactly theorem of every page
    Then a request that is no page's path sets no flag, and with no flag set the router picks no page
    And prism-code build replays requests that are near a path but not one, such as /about, /blog/x/ and a post path with a byte added, each answered not found

  @SITE-03 @build
  Scenario: The site answers the about page exactly at its own path /about/: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.about_exactly_path, Site.about_alone and Site.about_picked
    Then the about flag is set exactly when the request is the seven bytes /about/
    And prism-code build replays the request /about/ answered with the about page

  @SITE-04 @build
  Scenario: The site answers the framework page exactly at its own path /framework/: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.framework_exactly_path, Site.framework_alone and Site.framework_picked
    Then the framework flag is set exactly when the request is the eleven bytes /framework/
    And prism-code build replays the request /framework/ answered with the framework page

  @SITE-05 @build
  Scenario: The site answers the agents page exactly at its own path /agents/: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.agents_exactly_path, Site.agents_alone and Site.agents_picked
    Then the agents flag is set exactly when the request is the eight bytes /agents/
    And prism-code build replays the request /agents/ answered with the agents page

  @SITE-06 @build
  Scenario: The site answers the blog index exactly at its own path /blog/: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex
    When prism-code check has Lean's kernel prove Site.blog_exactly_path, Site.blog_alone and Site.blog_picked
    Then the blog flag is set exactly when the request is the six bytes /blog/
    And prism-code build replays the request /blog/ answered with the blog index

  @SITE-07 @build
  Scenario: The site answers each of the eleven blog posts it holds exactly at that post's own path: that path alone sets its flag, no other page's flag is set with it, and the router picks it when its flag alone is set
    Given the site model in app/src/Site.lex.tex and the posts in app/src/Blog.lex.tex
    When prism-code check has Lean's kernel prove the exactly, alone and picked theorems of each post
    Then a post's flag is set exactly when the request is that post's path
    And prism-code build replays each post's path answered with that post
