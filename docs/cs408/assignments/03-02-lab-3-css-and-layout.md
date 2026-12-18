---
submission: online_url
---

# 03.02 - Lab 3 - CSS and Layout

**Week 3 · 50 points · about 3 to 4 hours**

## Overview

Last week you picked elements for what content means. This week you make the content look like
something. You will do two things with Cascading Style Sheets (CSS). First you add the structural
HyperText Markup Language (HTML) to a birdwatching home page so a stylesheet can lay it out. Then
you build a real page layout with flexbox, grid, floats and positioning, which is how almost every
site you use is put together.

I want this one to be creative. The fun part of web development is that it is part engineering and
part design, so once the layout works, make it yours.

AI is fine on this lab. Say how you used it in your README (see Task 4). One warning from
experience: AI is very good at producing a layout that looks right at your window size and falls
apart when you narrow it, so test it by dragging the window edge.

Example repository: `https://github.com/joestudent/lab3`

The CS208 review notes on
[CSS and accessibility](../notes/01-08-cs208-css-and-accessibility.md) list the readings for this
lab. The box model, backgrounds and borders, and sizing are the ones that matter for Tasks 1 and 3,
and the layout readings (flexbox, grid, floats, positioning) matter for Task 2.

::: info

Fork the [starter repository](https://github.com/shanep/web-dev-starter), name your copy `lab3`, and
make it public. Put the birdwatching page in `birds/` and the layout challenge in `layout/`.

:::

## Task 1 - Structure the birdwatching page

Download [lab-3-birdwatching-files.zip](../files/lab-3-birdwatching-files.zip), unzip it, and copy
what is inside `assets/` into `birds/`. It has an `index.html` with no structure, a `style.css`, and
the images. If you open the page now, it has plain text and a lot of red.

The red is on purpose. The CSS paints any element that sits directly in `<body>` red, and paints the
structural elements green, so you can see when you have used the right ones. Your job is to wrap the
content so that **no red is left** and the page looks like this:

- A header across the full width of the site, with the page title and the logo side by side and the
  navigation menu below them.
- Below the header, a main content area with two columns: a main block holding the welcome text,
  and a sidebar holding the image thumbnails.
- A footer with the copyright information and credits.

That means you need a wrapper for each of these: the header, the navigation menu, the main content,
the welcome text, the image sidebar and the footer. Pick the element that fits each one, which is
the whole point of last week.

Then link the stylesheet by adding `<link rel="stylesheet" href="style.css">` in the head, just
below the existing `<link>`.

::: tip

If you cannot see what goes where, draw a rough box diagram of the page on paper and write the
element name on each box. It works better than it sounds.

:::

Run the page through the [W3C Nu HTML Checker](https://validator.w3.org/nu/) before you move on.

## Task 2 - Fundamental layout

Now do the MDN challenge
[Fundamental layout comprehension](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Fundamental_Layout_Comprehension),
in `layout/`. Follow the Starting point steps on that page: create `layout/index.html` and
`layout/style.css` from the code on the page, and save the six placeholder images into
`layout/images/`. Do **not** change the HTML. All of these have to be done in the CSS:

1. The navigation items are in a row, with an equal amount of space between them and a smaller
   amount at either end of the row.
2. The navigation bar scrolls with the page, then sticks to the top of the viewport when it gets
   there.
3. The feature image inside the article has the text wrapped around it, to the right and below, with
   a sensible gap between the image and the text.
4. The `<article>` and `<aside>` are two columns, the article three times as wide as the aside, with
   a 20 pixel gap. The columns are flexible, so they get narrower when the window does.
5. The photographs are a two column grid with equal columns and a 5 pixel gap.

There is more than one way to do most of these, and it is worth trying a couple. Put a short comment
in your CSS above each of the five that says which technique you used (flexbox, grid, float or
positioning) and why.

## Task 3 - Make the bird page yours

Go back to the birdwatching page. The red and green are for debugging, so take them out.

- Replace the debugging colors with a design of your own. The header needs a background that is a
  gradient or an image, and a border. Everything else is up to you.
- All text has to have at least 4.5 to 1 contrast against its background. Check with a contrast
  checker, and put the ratio of your worst pair in your README.
- It still has to look right if the window is narrower than the desktop width the starter assumes.
  The starter sets a minimum body width of 800 pixels, so you will have to change that.

## Task 4 - README

Your `README.md` replaces the starter's and says:

- How to open `birds/` and `layout/`.
- For each of the five items in Task 2, which technique you used.
- The contrast ratio of your worst text and background pair from Task 3.
- An **AI** section. Either say you did not use AI, or say which tool you used and what for.

## Submitting

Push everything to GitHub and submit the URL of your public repository in Canvas (for example
`https://github.com/joestudent/lab3`).

## Rubric

| n | description | points |
| --- | --- | --- |
| 1 | Task 1: Birdwatching structure: birds/index.html links style.css and wraps the content in header, nav, main, article, aside and footer elements, with the title and logo in the header and the thumbnails in the aside. | 15 |
| 2 | Task 2: Navigation: In layout/, the nav items are a row with equal space between them and smaller space at the ends, and the bar sticks to the top of the viewport when scrolled, with no change to the HTML. | 10 |
| 3 | Task 2: Columns, float and grid: In layout/, the article and aside are flexible columns in a 3 to 1 ratio with a 20 pixel gap, the feature image has text wrapped around it with a margin, and the photographs are a two column grid with equal columns and a 5 pixel gap. | 15 |
| 4 | Task 3: Your own design: The red and green debugging colors are gone from birds/style.css, the header has a gradient or image background and a border, the minimum body width is gone, and the worst text contrast in the README is at least 4.5 to 1. | 5 |
| 5 | Task 4: README: It says how to open both pages, names the technique used for each of the five layout items, gives the contrast ratio, and has an AI section. | 5 |

## Instructor Notes

Instructor note, not shown to students.

- This lab merges the sandbox's M4.2 (structure the bird watching page), M6.2 (letterheaded paper)
  and M7.2 (fundamental layout). I dropped M6.2 as a separate task. Its starting files
  (`css/styling-boxes/letterheaded-paper-start` in `mdn/learning-area`) and its MDN page no longer
  exist, and MDN replaced it with a content panel challenge. Task 3 keeps what that task taught
  (backgrounds with a gradient, borders) and ties it to contrast and a narrow window.
- The M4.2 files are the sandbox's `week4-files.zip` unchanged except that the macOS junk folder
  is gone. It still loads the Roboto Condensed and Cinzel Decorative fonts from Google Fonts. The
  current MDN version of that challenge (Structuring a page of content) has the HTML inline and
  loads the images from `mdn.github.io/shared-assets`, so the zip is the easier route.
- The M7.2 starting point is now pasted into the MDN page instead of being a folder in
  `learning-area`, and its brief changed: the sandbox said a two column layout with no ratio and a
  1 pixel grid gap, and MDN now says 3 to 1, a 20 pixel gap and a 5 pixel grid gap. The rubric
  uses the current numbers.
