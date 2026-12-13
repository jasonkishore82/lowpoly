Drop generated turnaround sheets here with any file name.

Run `npm run watch:refs` to have a watchdog move each image to
`public/references/medieval-market/<model-id>.png` automatically (it guesses the model from
words in the file name and marks the row in `REFERENCE_QUEUE.md`). Anything it cannot
identify is listed in `UNIDENTIFIED.md` here, and Claude sorts it out on request.
