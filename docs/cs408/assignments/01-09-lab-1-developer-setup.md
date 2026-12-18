---
submission: online_url
---

# 01.09 - Lab 1 - Developer Setup

**Week 1 · 50 points · about 3 to 4 hours**

## Overview

This lab makes sure your machine is ready for the web development in the first half of the
semester. You will fork a starter project, run it in Visual Studio Code (VS Code), poke at it with
the browser developer tools, step through some JavaScript (JS) with the debugger, and run the unit
tests. None of the code is hard. The point is to find out **now** that something is not installed
instead of at 11:45pm the night the next lab is due.

You can use AI on this lab, and I want you to. Whenever you do, say so in your README and explain
briefly how you used it (see Task 5). If an install fails, pasting the error into an AI chat is a
perfectly good first move.

Example repository (yours will have your own name in it): `https://github.com/joestudent/lab1`

::: info

If you want a refresher on how a page gets from a server to your browser, or on the HyperText
Markup Language (HTML) in the starter, the CS208 review notes cover it:
[01.07 CS208 HTML](../notes/01-07-cs208-html.md).

:::

## Task 1 - Fork the starter and run the tests

1. Fork the [web-dev-starter repository](https://github.com/shanep/web-dev-starter) into your own
   GitHub account and name your copy `lab1`. Make sure it is **public**.
2. Install [Node.js](https://nodejs.org/) (the current LTS release is fine) and
   [VS Code](https://code.visualstudio.com/) if you do not have them yet. Clone your fork and open
   the folder in VS Code.
3. VS Code will offer to install the extensions the starter recommends (Live Preview and a spell
   checker). Say yes.
4. In a terminal in the project folder, install the dependencies and run the tests:

```bash
npm install
npm test
```

You should see the QUnit tests for `js/main.js` pass. The starter installs QUnit and Sinon with the
Node Package Manager (npm), so you do not need to load anything from a CDN (content delivery
network).

::: warning

Do not commit `node_modules/`. The starter's `.gitignore` already excludes it, so if it shows up in
`git status` something is wrong.

:::

## Task 2 - Run the site and change it

We use the Live Preview extension as our development server. It reloads the browser tab every time
you save a file, so you can stay in your editor.

1. Open `index.html`, then run **Live Preview: Start Server** from the command palette
   (`Ctrl+Shift+P`, or `Cmd+Shift+P` on a Mac). The site opens on `http://127.0.0.1:3000/`.
2. Change the `<title>` and the `<h1>` so the page says hello to you, for example `Hello, Pat!`.
3. Add an image to the `img/` folder (a photo, a meme, your pet) and show it on the page with an
   `<img>` element. It needs real `alt` text that describes the picture, not the file name.
4. Save and watch the page update on its own. Commit your changes.

## Task 3 - Browser developer tools

Open the page in Chrome, Edge or Firefox and press `F12` (or `Cmd+Option+I` on a Mac). Spend a few
minutes in three panels:

- **Elements** - click your `<h1>` in the tree and change its text. The page changes but your file
  does not, so reload to see it snap back.
- **Console** - click the "Prints Hello World" button on the page and find the message in the
  console. Then type `helloWorld()` in the console and press Enter.
- **Network** - reload the page, then click "Get a Random Joke". Find the request the button made
  and look at its URL, its status code and its response.

You will write down what you found in your README (Task 5).

## Task 4 - Debug JavaScript and add a test

JS is the one part of web development where you can single step through your code in VS Code like
you would in any other language. It is much easier to learn the debugger on a tiny example than on a
bug you cannot find.

1. Start the Live Preview server, then open the Run and Debug panel in VS Code and start the
   **Debug Website** configuration. It is already defined in the starter's `.vscode/settings.json`
   and opens Chrome at the server's address.
2. Open `js/main.js` and set a breakpoint (click in the gutter) on the `return num1 + num2;` line
   of `add()`.
3. In the page, enter two numbers in the form and click **Add Numbers**. VS Code should stop on
   your breakpoint. Look at the **Variables** pane, step over the line, and then continue.
4. Take a screenshot of VS Code stopped on the breakpoint with the Variables pane showing the values
   of `num1` and `num2`. Save it as `img/debugger.png` in your repo.
5. Now add a new function to `js/main.js` and a test for it. Export a function
   `multiply(num1, num2)` that works like `add()`: it throws an `Error` if either argument is
   missing or is not a number, and otherwise returns the product.
6. In `test/test.js`, add at least two tests for `multiply()`: one that checks a normal result and
   one that checks that bad input throws (QUnit's `assert.throws` does that). Run `npm test` and
   make sure everything passes.

## Task 5 - README

Your `README.md` replaces the one from the starter. It has to be good enough that a classmate could
clone your repository and be running the site in a few minutes with no help from you. It needs:

- How to install, run the site and run the tests, in the order you would do them.
- The screenshot from Task 4, shown with `![...](img/debugger.png)` and alt text that says what is in
  it, plus the values of `num1` and `num2` that the debugger showed.
- From Task 3, the URL, the Hypertext Transfer Protocol (HTTP) status code and one field from the response of the joke request you
  found in the Network panel.
- An **AI** section. Either say you did not use AI, or say which tool you used and what for (for
  example, "I pasted the `npm install` error into an AI chat to find out I needed a newer Node").

## Submitting

Make sure all your code is pushed to GitHub, then submit the URL of your public repository in
Canvas (for example `https://github.com/joestudent/lab1`). Open the URL in a private browser window
to make sure it works without you being logged in. A repository I cannot open is a repository I
cannot grade.

## Rubric

| n | description | points |
| --- | --- | --- |
| 1 | Task 1: Forked and tested: The repository is public and is a fork of shanep/web-dev-starter, node_modules is not committed, and npm test passes. | 10 |
| 2 | Task 2: Hello page: index.html has a changed title and h1, and shows an image from img/ that has descriptive alt text. | 5 |
| 3 | Task 4: Debugger evidence: img/debugger.png shows VS Code stopped on a breakpoint in js/main.js with num1 and num2 visible in the Variables pane. | 15 |
| 4 | Task 4: multiply and its tests: js/main.js exports multiply, test/test.js has at least two new tests for it (one that checks a result and one that checks bad input throws), and npm test passes. | 10 |
| 5 | Task 5: README: It has install, run and test steps, the screenshot with alt text and the debugger values, the URL, status code and one response field of the joke request, and an AI section. | 10 |

## Instructor Notes

Instructor note, not shown to students.

- The sandbox version of this lab loaded QUnit 2.19.1 from code.jquery.com inside the page and
  asked students to uncomment a script block. The current starter runs QUnit from npm with
  `npx qunit`, so that task was rewritten. Nothing in the lab depends on the CDN.
- The starter's `index.html` has `script="js/main.js"` on the inline module tag instead of `src`.
  It is harmless because the code is inline.
- The debugger step needs Chrome (the configuration type is `chrome`). A student on Firefox can set
  the breakpoint in the browser's own debugger and take the screenshot there, which is fine for
  row 3 as long as `num1` and `num2` are visible.
