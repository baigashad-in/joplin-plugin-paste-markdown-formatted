import joplin from 'api';
import {
  ContentScriptType,
  MenuItemLocation,
  ToolbarButtonLocation,
} from 'api/types';

const SCRIPT_ID = 'pasteMarkdownFormatted';

const CALLOUT_TYPES = [
  { id: 'INFO', label: 'Info', color: '#086ddd' },
  { id: 'NOTE', label: 'Note', color: '#4c7df0' },
  { id: 'TIP', label: 'Tip', color: '#00a3a3' },
  { id: 'SUCCESS', label: 'Success', color: '#08b94e' },
  { id: 'WARNING', label: 'Warning', color: '#ec7500' },
  { id: 'DANGER', label: 'Danger', color: '#e93147' },
  { id: 'EXAMPLE', label: 'Example', color: '#7852ee' },
  { id: 'QUOTE', label: 'Quote', color: '#808080' },
];

function normalizeLines(text: string) {
  return text.replace(/\r\n/g, '\n');
}

async function insertMarkdown(text: string) {
  if (!text) return;
  await joplin.commands.execute('insertText', normalizeLines(text));
}

function wrapInCallout(text: string, type: string, title: string) {
  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const firstLine = `> [!${type}] ${cleanTitle}`.trim();
  const body = normalizeLines(text)
    .replace(/^\n+|\n+$/g, '')
    .split('\n')
    .map((line) => (line ? `> ${line}` : '>'));
  return [firstLine, ...body].join('\n') + '\n\n';
}

async function createPasteDialog() {
  const dialogs = joplin.views.dialogs;
  const dialog = await dialogs.create('pasteMarkdownDialog');
  await dialogs.addScript(dialog, './dialog.css');

  const chips = CALLOUT_TYPES
    .map(({ id, label, color }) => `
      <label class="chip" style="--chip: ${color}">
        <input type="radio" name="type" value="${id}">
        <span>${label}</span>
      </label>`)
    .join('');

  await dialogs.setHtml(dialog, `
    <form name="paste" class="paste-form">
      <h2>Paste Markdown</h2>
      <div class="chips">
        <label class="chip chip-wide" style="--chip: #808080">
          <input type="radio" name="type" value="" checked>
          <span>No box, only formatting</span>
        </label>
        ${chips}
      </div>
      <label class="title-field">Box title (optional)
        <input type="text" name="title" placeholder="For example: Remember this">
      </label>
    </form>
  `);
  await dialogs.setButtons(dialog, [
    { id: 'ok', title: 'Insert' },
    { id: 'cancel', title: 'Cancel' },
  ]);
  return dialog;
}

joplin.plugins.register({
  onStart: async function () {
    await joplin.contentScripts.register(
      ContentScriptType.MarkdownItPlugin,
      SCRIPT_ID,
      './contentScript.js'
    );

    await joplin.contentScripts.onMessage(SCRIPT_ID, async (message: any) => {
      if (message && message.type === 'paste') {
        await insertMarkdown(message.text);
      }
    });

    await joplin.commands.register({
      name: 'pasteMarkdownFormatted',
      label: 'Paste Markdown (formatted)',
      execute: async () => {
        await insertMarkdown(await joplin.clipboard.readText());
      },
    });

    const dialog = await createPasteDialog();

    await joplin.commands.register({
      name: 'pasteMarkdownOptions',
      label: 'Paste Markdown or callout box',
      iconName: 'fas fa-paste',
      execute: async () => {
        const text = await joplin.clipboard.readText();
        if (!text || !text.trim()) return;

        const result = await joplin.views.dialogs.open(dialog);
        if (result.id !== 'ok') return;

        const { type, title } = result.formData.paste;
        await insertMarkdown(
          type ? wrapInCallout(text, type, title || '') : text
        );
      },
    });

    await joplin.views.toolbarButtons.create(
      'pasteMarkdownOptionsButton',
      'pasteMarkdownOptions',
      ToolbarButtonLocation.NoteToolbar
    );

    await joplin.views.menuItems.create(
      'pasteMarkdownFormattedMenu',
      'pasteMarkdownFormatted',
      MenuItemLocation.Edit
    );

    await joplin.views.menuItems.create(
      'pasteMarkdownOptionsMenu',
      'pasteMarkdownOptions',
      MenuItemLocation.Edit
    );
  },
});