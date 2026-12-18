---
submission: online_url
---

# 02.04 - Lab 2 - HTML and Accessibility

**Week 2 · 50 points · about 3 to 4 hours**

## Overview

You have two jobs in this lab. First you mark up a plain text letter with the right HyperText
Markup Language (HTML) elements. Then you fix the accessibility of a nature site that was built to
be bad at it. Both jobs come from the Mozilla Developer Network (MDN) Web Docs, and both are about
the same idea: the element you pick tells the browser, a search engine and a screen reader what the
content **is**, so pick the one that is true.

You are free to use AI on this lab. When you do, say so in your README and explain briefly how you
used it (see Task 3). A screen reader report written by an AI that never ran a screen reader is
not going to be much use to you, so do that part yourself.

Example repository: `https://github.com/joestudent/lab2`

Before you start, skim the CS208 review notes on
[HTML](../notes/01-07-cs208-html.md) and on
[CSS and accessibility](../notes/01-08-cs208-css-and-accessibility.md). The accessibility section
of the second note has the readings for Task 2.

::: info

Setup is the same as Lab 1. Fork the
[starter repository](https://github.com/shanep/web-dev-starter), name your copy `lab2`, and make it
public. Put the letter in a folder named `letter/` and the bears site in a folder named `bears/`,
so the starter files in the root stay as they are.

:::

## Task 1 - Mark up a letter

Open the MDN challenge
[Marking up a letter](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Marking_up_a_letter)
and copy the letter text from its Starting point section into a new file, `letter/index.html`.
Then do everything in its Project brief. The checks are:

### Structure

- The page has a doctype, `<html lang="en-US">`, `<head>` and `<body>`.
- There is one `<h1>` (the "Re:" line) and three `<h2>` headings, and everything else is headings
  and paragraphs, except the addresses.
- Both addresses are in `<address>` elements, with each line on its own line but not in a new
  paragraph.
- The start dates, the study subjects and the dances are each in the right kind of list. The dances
  have definitions, so think about which list type has a term and a description.

### Inline elements

- The names of the sender and receiver, plus "Tel" and "Email", are marked as strong importance.
- All four dates are wrapped in an element with a machine-readable `datetime` value.
- The first address and the first date have the class `sender-column`.
- "PhD", "HTML", "CSS", "BCE" and "Esq." each have an expansion.
- All six subscripts and superscripts are marked up (the chemical formula and the two powers of 10).
- At least two other words carry strong importance or emphasis.
- The university motto is marked up as a quotation with its citation.

### Head

- `<meta charset="utf-8">`, a `<meta>` that names the author, and the title "Awesome science
  application correspondence".
- The CSS from the challenge sits inside a `<style>` element in the head.

Run your page through the [W3C Nu HTML Checker](https://validator.w3.org/nu/). A page with no
errors is the goal, and it is the fastest way to find a missed closing tag.

## Task 2 - Fix the accessibility of the bears site

Download [lab-2-accessibility-files.zip](../files/lab-2-accessibility-files.zip), unzip it, and
copy what is inside `assessment-files/` into `bears/` in your repository. Open `bears/index.html` in
Live Preview. It is a fictional nature site with an article about bears, and it is full of
accessibility problems on purpose. This is MDN's
[accessibility troubleshooting challenge](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/Accessibility_troubleshooting),
so you can read its brief there too. Fix each of the following in the files themselves, and answer
the questions in your README (Task 3).

### Color and structure

1. Measure the contrast between the text and the background with a contrast checker (the
   [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/) or the browser
   developer tools). Write down the ratio before and after. The text must reach at least 4.5 to 1.
2. Try to read the page with a screen reader (VoiceOver on a Mac, NVDA on Windows, Orca on Linux),
   and write down what happened. All three are free. If you cannot get one working, open the
   Accessibility pane in your browser's developer tools instead, look at the accessibility tree
   for the article, and write down what it shows a screen reader would get. Then change the article so it works better: real headings and
   paragraphs instead of whatever is there now. You will have to update the CSS selectors to match.
3. The navigation menu is wrapped in a `<div class="nav">`. Put it in the semantic element that
   it should be.
4. Fix the images so a screen reader user gets something useful from them.

### Audio, forms, button and table

1. Give deaf and hard of hearing users a way to get the audio. A transcript works. Also give people
   whose browser has no `<audio>` support a link to the file.
2. The search input has no label, and a visible one would spoil the design. Add a label that only
   screen readers announce.
3. The two inputs in the comment form have visible text, but it is not tied to them. Associate each
   label with its input so clicking the label focuses the field.
4. The show and hide comments control must work from the keyboard: you can reach it with Tab and
   activate it with Enter.
5. Make the data table understandable: header cells that say which rows or columns they head, and
   something that says what the table is about.

## Task 3 - README

Your `README.md` has the following sections, and each one is something a grader looks for:

- **Run it.** Where the letter and the bears site are and how to view them.
- **Letter.** Whether it validated. If the checker still reports something, say what and why.
- **Bears.** The contrast ratio before and after, the screen reader you used and what happened with
  the original page, and the **two other ideas** from MDN's last question for making the site more
  accessible.
- **AI.** Either say you did not use AI, or say which tool you used and what for.

## Submitting

Push everything to GitHub and submit the URL of your public repository in Canvas (for example
`https://github.com/joestudent/lab2`). Open the URL in a private browser window first to make sure
anyone can see it.

## Rubric

| n | description | points |
| --- | --- | --- |
| 1 | Task 1: Letter structure and head: letter/index.html has the doctype, lang="en-US", charset, author meta, the title, the CSS in a style element, one h1 and three h2 headings, both addresses in address elements, and a list for each of the start dates, subjects and dances (the dances in a description list). | 10 |
| 2 | Task 1: Letter inline markup: The names, Tel and Email are strong, all four dates use time with datetime, sender-column is on the first address and date, all five abbreviations have expansions, all six sub and superscripts are marked up, the motto is a quotation with a citation, and at least two other words are strong or emphasized. | 10 |
| 3 | Task 2: Color, headings, navigation and images: The bears text reaches 4.5 to 1 contrast, the article uses real headings and paragraphs with the CSS updated to match, the menu is in a nav element, and every image has descriptive alt text. | 10 |
| 4 | Task 2: Audio, forms, button and table: There is a transcript and a fallback link for the audio, the search input has a screen reader only label, each comment input is tied to its label with for and id, the show and hide control is a real button, and the table has a caption and header cells with scope. | 15 |
| 5 | Task 3: README: It has the contrast ratio before and after, the screen reader used and what happened, two further accessibility ideas, whether the letter validated, and an AI section. | 5 |

## Instructor Notes

Instructor note, not shown to students.

- This lab merges the sandbox's M3.2 (marking up a letter) and M5.2 (fixing the bears site). Both
  pointed at MDN pages that have moved. The old starting files for the letter on GitHub are gone
  from `mdn/learning-area`, and the letter text is now a code sample on the MDN page, so the lab
  tells students to copy it from there. MDN's list of abbreviations changed too: "BC" became "BCE".
- The bears zip is the same content as `accessibility/assessment-start/assessment-files.zip` in
  `mdn/learning-area`, repackaged without the macOS junk folder.
- MDN's worked solution is at
  [accessibility/assessment-finished](https://github.com/mdn/learning-area/tree/main/accessibility/assessment-finished),
  with a `marking-guide.md`. Do not link it for students.
- In the starting files the show and hide control is a `<div class="show-hide">`. The fix is to make
  it a `<button>` (keeping the class so `main.js` and the CSS still find it), or to give the div
  `tabindex`, a role and a key handler. A real button is the answer MDN's own solution points to,
  and `onclick` on a button already fires on Enter.
