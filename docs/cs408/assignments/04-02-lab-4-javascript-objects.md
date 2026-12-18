---
submission: online_url
---

# 04.02 - Lab 4 - JavaScript Objects

**Week 4 · 50 points · about 3 to 4 hours**

## Overview

In this lab you add an evil circle to a bouncing balls demo. You steer it around a canvas with the
keyboard, and it eats the balls it catches. Underneath, this is a lab about JavaScript (JS) classes:
you pull the code that a ball and the evil circle share into a `Shape` class, and both of them
inherit from it. This is also the first lab where the code is long enough that you can get lost in
it, so read the whole page before you start, and commit every time you get a stage working. Then
when stage four breaks stage two, you have somewhere to go back to.

You can use AI on this lab. Say how in your README (see Task 6). The classes are easy enough for an
AI to write that the only thing left for you to learn is whether you understand them, so make sure
you could explain every line you submit. I ask about that in the README.

Example repository: `https://github.com/joestudent/lab4`

The readings are in the CS208 review notes:
[02.01 CS208 JavaScript](../notes/02-01-cs208-javascript.md). The ones that matter here are
[Classes in JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects/Classes_in_JavaScript)
and the MDN challenge this lab is built on,
[Adding features to our bouncing balls demo](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects/Adding_bouncing_balls_features).

## Task 1 - Get the starting files

1. Fork the [starter repository](https://github.com/shanep/web-dev-starter), name your copy `lab4`
   and make it public.
2. Make a folder named `bouncing-balls/` in it, and save these three files from the MDN learning
   area into the folder. Use the **Raw** button on each one, so you save the code and not the
   GitHub page around it.
   - [index-finished.html](https://github.com/mdn/learning-area/blob/main/javascript/oojs/bouncing-balls/index-finished.html)
   - [style.css](https://github.com/mdn/learning-area/blob/main/javascript/oojs/bouncing-balls/style.css)
   - [main-finished.js](https://github.com/mdn/learning-area/blob/main/javascript/oojs/bouncing-balls/main-finished.js)
3. Rename `index-finished.html` to `index.html` and `main-finished.js` to `main.js`, and change the
   `<script>` tag in the HTML to match. Open it with Live Preview. You should see balls bouncing
   around and changing color when they collide.
4. Commit this as your starting point.

## Task 2 - Create a Shape class

Create a `Shape` class that has only a constructor. It sets `x`, `y`, `velX` and `velY` the same way
the `Ball` constructor does now, and **not** `color` or `size`.

Change `Ball` so it uses `extends Shape`. Its constructor:

- takes the same arguments it takes now, in the same order,
- calls `super()` with `x`, `y`, `velX` and `velY`,
- sets its own `color` and `size`,
- and sets a new boolean property, `exists`, to `true`. It records whether the evil circle has eaten
  the ball.

Update `collisionDetect()` in `Ball` so that a ball only looks at the other balls that exist. In
other words, the `if` that skips itself also needs `ball.exists`. The `draw()` and `update()`
methods stay as they are.

Reload. Nothing should look different. If it does, fix that before you go on.

## Task 3 - Create the EvilCircle class

`EvilCircle` also extends `Shape`. Its constructor:

- takes only `x` and `y`,
- calls `super(x, y, 20, 20)`, so `velX` and `velY` are both 20,
- sets `color` to `"white"` and `size` to `10`,
- and adds a `keydown` listener on `window` that moves the circle: `a` left, `d` right, `w` up and
  `s` down, by `velX` or `velY`. You can read how `e.key` works in the
  [KeyboardEvent key documentation](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key).

## Task 4 - Write the EvilCircle methods

`EvilCircle` has three methods.

**draw()** works like the one in `Ball`, with two changes. The circle is an outline instead of a
filled shape, so use `strokeStyle` and `stroke()` in place of `fillStyle` and `fill()`. Set
`lineWidth` to 3, after `beginPath()`, so you can see it.

**checkBounds()** works like the first half of `update()` in `Ball`, which checks whether the shape
is about to leave the screen. There are two differences. It does **not** move the circle, because
the keyboard does that. And when the circle hits an edge, it does not flip a velocity: it moves
`x` or `y` back onto the screen by its `size`.

**collisionDetect()** works like the one in `Ball`, with two differences. It only looks at balls
that exist, and there is no need to check whether a ball is itself. And when it finds a collision,
it sets that ball's `exists` to `false` instead of changing any colors.

## Task 5 - Bring it into the program and add a score

In `loop()`:

- Create **one** `EvilCircle` before the loop starts. If you create it inside the loop you will get
  a new circle on every frame, and a very confusing afternoon.
- Where the loop calls `draw()`, `update()` and `collisionDetect()` on each ball, only do that for
  balls that exist.
- On every frame, call the evil circle's `draw()`, `checkBounds()` and `collisionDetect()`.

Then add a score counter:

1. In `index.html`, add a `<p>` below the `<h1>` that reads `Ball count: `.
2. At the bottom of `style.css`, add this rule:

   ```css
   p {
     position: absolute;
     margin: 0;
     top: 35px;
     right: 5px;
     color: #aaa;
   }
   ```

3. In `main.js`, keep a reference to the paragraph and a count of the balls on screen. Update the
   text each time a ball is added to the scene, and each time the evil circle eats one, so the page
   shows the number of balls left.

## Task 6 - README

Your `README.md` replaces the starter's, and it says:

- How to run the program (it is a short answer, but write it).
- In your own words, in two or three sentences, what `extends` and `super()` do in your `Ball` and
  `EvilCircle` classes. No one can grade code by watching it run, so I read this.
- An **AI** section. Either say you did not use AI, or say which tool you used and what for.

## Submitting

Push everything to GitHub and submit the URL of your public repository in Canvas (for example
`https://github.com/joestudent/lab4`). Check that the repository is public before you submit.

## Rubric

| n | description | points |
| --- | --- | --- |
| 1 | Task 2: Shape and Ball: bouncing-balls/main.js has a Shape class with only a constructor that sets x, y, velX and velY, Ball extends Shape and calls super(), Ball has an exists property that starts true, and Ball.collisionDetect() skips balls that do not exist. | 10 |
| 2 | Task 3: EvilCircle class: EvilCircle extends Shape and calls super(x, y, 20, 20), sets color to white and size to 10, and has a keydown listener on window that moves it with a, d, w and s. | 10 |
| 3 | Tasks 4 and 5: Methods and loop: EvilCircle has draw() (stroke and lineWidth 3), checkBounds() (moves back by size, does not move the circle) and collisionDetect() (sets exists to false), one EvilCircle is created outside the loop, and loop() only updates balls that exist and calls the three evil circle methods every frame. | 15 |
| 4 | Task 5: Score counter: index.html has the p element, style.css has the rule, and main.js keeps a count that goes up when a ball is added and down when one is eaten, so the page shows the correct number. | 10 |
| 5 | Task 6: README: It says how to run the program, explains extends and super() in the student's own words, and has an AI section. | 5 |

## Instructor Notes

Instructor note, not shown to students.

- The sandbox lab was MDN's "Adding features to our bouncing balls demo" challenge with the three
  `-finished` files as the starting point (that is what MDN does too, since the challenge builds on
  the previous article). The `learning-area` default branch is `main`. The sandbox's blob links
  already used `main`, so none of them changed. The repository still has a `master` branch that
  answers, but nothing here uses it.
- The balls are created in a `while` loop near the bottom of `main-finished.js`, so the count
  goes up there, once per ball.
- The constructor argument order in the finished `Ball` is `x, y, velX, velY, color, size`, while the
  MDN prose says `size, color`. The lab says "the same order it takes now" to avoid that trap.
- Rows 1 to 3 can be checked by reading `main.js`. Row 4 is quicker to check by running the page.
