import joplin from 'api';
import { ContentScriptType, ToolbarButtonLocation } from 'api/types';

const SCRIPT_ID = 'pasteMarkdownFormatted';

async function insertMarkdown(text: string) {
  if (!text) return;
  const clean = text.replace(/\r\n/g, '\n');
  await joplin.commands.execute('insertText', clean);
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
      iconName: 'fas fa-paste',
      execute: async () => {
        await insertMarkdown(await joplin.clipboard.readText());
      },
    });

    await joplin.views.toolbarButtons.create(
      'pasteMarkdownFormattedButton',
      'pasteMarkdownFormatted',
      ToolbarButtonLocation.NoteToolbar
    );
  },
});