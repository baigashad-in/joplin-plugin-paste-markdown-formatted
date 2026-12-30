# Paste Markdown Formatted

A Joplin desktop plugin. In the Rich Text Editor, Ctrl+V turns copied
Markdown into formatted text instead of plain symbols or a code block.

## Use

- **Ctrl+V:** pastes Markdown as formatted text
- **Ctrl+Shift+V:** pastes the symbols as plain text
- **Clipboard button:** pastes formatted text, or puts it all in one
  colored callout box
- **Edit menu:** has the same commands, if the window is too small to
  show the button

Colored callouts need the "Markdown Alerts and Formatting Commands"
plugin, version 1.8.2 or newer.

## Limits

- Tested only on Windows with Joplin 3.7.27
- Desktop only
- Plain text lines that start with # may become headings
- Text copied with real formatting, such as links or lists, is pasted
  by Joplin as usual, unless it has a callout
- A callout's icon may appear only after you revisit the note

## Install

In Joplin, open Tools > Options > Plugins, search for
"Paste Markdown Formatted", and click Install.

You can also download the .jpl file from Releases and use
gear icon > Install from file.

## License

License: MIT