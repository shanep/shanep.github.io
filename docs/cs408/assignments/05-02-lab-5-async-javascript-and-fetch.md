---
submission: online_url
---

# 05.02 - Lab 5 - Asynchronous JavaScript and Fetch

**Week 5 · 50 points · about 3 to 4 hours**

## Overview

Asynchronous code is where JavaScript (JS) gets hard to wrap your head around, so take your time
this week. In Part A you make three animations play one after another, and you write it three times:
with nested promises (the promise version of "callback hell"), with a promise chain, and with
`async` and `await`. In Part B you use `fetch()` to load JavaScript Object Notation (JSON) data from a server and show it on a
page, which is the thing you will do most in the final project.

You can use AI on this lab. Say how in your README (see Task 4). Be careful with this one. Async
code that is subtly wrong still tends to work most of the time, so an AI answer you did not
understand can look finished and still fail when the network is slow. If you ask an AI to explain
the difference between the three versions in Part A, check what it says against the readings.

Example repository: `https://github.com/joestudent/lab5`

Read these first. They are the MDN pages the lab is built on:

- [Introducing asynchronous JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing)
- [How to use promises](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Promises)
- [Fetching data from the server](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Network_requests)

If any of the JS is rusty, the CS208 review notes are in
[02.01 CS208 JavaScript](../notes/02-01-cs208-javascript.md).

::: info

Fork the [starter repository](https://github.com/shanep/web-dev-starter), name your copy `lab5`, and
make it public. Put Part A in `animations/` and Part B in `fetch/`.

:::

## Task 1 - Get the animation files

Make a local copy of the four files in the MDN
[sequencing-animations start folder](https://github.com/mdn/learning-area/tree/main/javascript/asynchronous/sequencing-animations/start)
(`alice.svg`, `index.html`, `main.js` and `style.css`) in `animations/`. Open `index.html` with Live
Preview. You will see three images arranged on a diagonal. You only need to edit `main.js`.

Here is the [finished example](https://mdn.github.io/learning-area/javascript/asynchronous/sequencing-animations/finished/)
to see what you are building. The animations only run once, so reload the page to see them again.

## Task 2 - Sequence the animations three ways

We animate the images with the Web Animations Application Programming Interface (API), in particular
[`element.animate()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate). The
animation is already defined in `main.js`: it spins the image and shrinks it until it is gone.

The thing to remember is that `animate()` does **not** return a promise. It returns an
[`Animation`](https://developer.mozilla.org/en-US/docs/Web/API/Animation) object, and that object's
`finished` property is the promise, which is fulfilled when the animation ends. So to know when the
first one is done, you use `alice1.animate(aliceTumbling, aliceTiming).finished`.

Write three functions in `main.js`. Each one animates `alice1`, then `alice2` when `alice1` is done,
then `alice3` when `alice2` is done.

1. `animateWithNestedPromises()` uses `.then()` inside `.then()` inside `.then()`, so the code drifts
   to the right as it goes. This is the version you are not supposed to write in real life, and
   writing it once is how you learn why.
2. `animateWithChain()` is a flat promise chain, one `.then()` after another. There are several forms
   of [arrow function](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Functions#arrow_functions)
   you can use here, so try more than one. Which is the shortest? Which is the easiest to read?
3. `animateWithAwait()` is an `async` function that uses `await`.

The three of them cannot all run in one page load, because each animation only plays once. So make
it possible to pick the one to run **without editing the code**. Either read a `?method=` value from
the URL (`new URLSearchParams(location.search).get("method")`) with the values `nested`, `chain`
and `await`, or add three buttons and make the page reload itself with the choice. If nothing is
selected, run `animateWithAwait()`. Whatever you pick, write down how to use it in your README, since
I will be the one running it.

## Task 3 - Fetch some data

For Part B you build a tiny page in `fetch/` that loads a list of products from a server. We will use
the fake grocery store from the MDN fetching data article. It publishes its product list as JSON at
[MDN's can store `products.json`](https://mdn.github.io/learning-area/javascript/apis/fetching-data/can-store/products.json). Open the
URL in your browser first to see what you get: a list of products, each with a `name`, `price`,
`image` and `type`.

Create `fetch/index.html` and `fetch/main.js`. The page must:

1. Fetch the JSON with `fetch()` inside an `async` function named `loadProducts(url)`, and return
   the parsed list. Check `response.ok` and throw an `Error` that includes the status code when it is
   not ok. The reason this matters is that `fetch()` does **not** fail when the server answers
   `404`. It only fails when the network does.
2. Show the products in a `<ul>`, one `<li>` per product, as the name and the price with two decimal
   places and a dollar sign (`baked beans - $0.40`).
3. Have a `<select>` with a real `<label>` that filters the list by `type` (all, vegetables, meat
   and soup). The filter works on the data you already loaded and does not fetch again.
4. Show a message when something goes wrong, in an element with `role="alert"` so a screen reader
   announces it. To check this works, pass `loadProducts()` a URL that does not exist (add a typo to
   `products.json`) and see your message. In your README, say what the message was.
5. Put "Loading..." on the page before the data arrives, and take it away when it does.

Use `textContent` to put the product names on the page, not `innerHTML`. Data from a server is data
from somebody else, and `innerHTML` runs whatever is in it.

## Task 4 - README

Your `README.md` replaces the starter's and says:

- How to run each of the three animation versions, and which arrow function form you thought was
  the most readable and why.
- What the error message was in Task 3, step 4.
- An **AI** section. Either say you did not use AI, or say which tool you used and what for.

## Submitting

Push everything to GitHub and submit the URL of your public repository in Canvas (for example
`https://github.com/joestudent/lab5`).

## Rubric

| n | description | points |
| --- | --- | --- |
| 1 | Task 2: Nested promises and chain: animations/main.js has animateWithNestedPromises() (a .then() nested inside .then()) and animateWithChain() (a flat chain), each of which animates alice1, then alice2, then alice3 using the finished property, and each can be run without editing the code. | 15 |
| 2 | Task 2: async and await: animateWithAwait() is an async function that awaits the finished property of each animation in turn, it runs when no method is selected, and the README explains how to run all three. | 10 |
| 3 | Task 3: Loading and showing data: fetch/main.js has an async loadProducts(url) that checks response.ok and throws on a bad status, the products are shown in a ul as name and price with two decimals, text goes in with textContent, and Loading... shows and then goes away. | 15 |
| 4 | Task 3: Filter and errors: A labelled select filters the list by type without fetching again, and a bad URL produces a message in a role="alert" element. | 5 |
| 5 | Task 4: README: It explains how to run the three versions, gives the arrow function opinion and the error message, and has an AI section. | 5 |

## Instructor Notes

Instructor note, not shown to students.

- Part A is the sandbox's M10.2, which is MDN's "Sequencing animations" challenge. The page moved
  from `Learn/JavaScript/Asynchronous/Sequencing_animations` to
  `Learn_web_development/Extensions/Async_JS/Sequencing_animations`. Its starting files and the
  finished example on `mdn.github.io` still exist at the same paths under the `main` branch.
- Part B is new. The sandbox's M11.2 was the web storage greeting. The brief asked for a fetch task
  instead. The task is built on the MDN fetching data article's "can store" example. The URL
  answers with `access-control-allow-origin: *`, so a page on Live Preview or on GitHub Pages can
  read it. The JSON has 12 products with the types `meat`, `soup` and `vegetables`.
- The question that decides row 1: if you run `?method=nested`, three images should spin and shrink
  one after the other, not all at once. All at once means the student forgot `.finished` or forgot
  to return the next promise.
- The starter repository already has two `fetch()` examples (a random joke and ten jokes) in
  `js/main.js`, so some students will copy their pattern, which is fine as long as `loadProducts`
  checks `response.ok`.
