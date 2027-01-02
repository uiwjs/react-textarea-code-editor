import React from 'react';
import { stopPropagation } from './utils';
import { SelectionText } from './SelectionText';

export default function shortcuts(e: React.KeyboardEvent<HTMLTextAreaElement>, indentWidth: number = 2) {
  // Enter and Tab belong to the input method while it composes text.
  // Safari has already ended the composition when it sends the Enter, but the key code is still 229.
  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
  const api = new SelectionText(e.target as HTMLTextAreaElement);
  /**
   * Support of shortcuts for React v16
   * https://github.com/uiwjs/react-textarea-code-editor/issues/128
   * https://blog.saeloun.com/2021/04/23/react-keyboard-event-code.html
   */
  const code = (e.code || e.nativeEvent.code).toLocaleLowerCase();
  const indent = ' '.repeat(indentWidth);

  /** `(` and `<` need the shift key, and "`" is `~` with it */
  const pairs = e.shiftKey ? /^(quote|bracketleft|digit9|comma)$/ : /^(quote|backquote|bracketleft)$/;

  if (code === 'tab') {
    stopPropagation(e);
    if (e.shiftKey) {
      api.lineStarRemove(indent);
    } else if (api.start === api.end) {
      api.insertText(indent).position(api.start + indentWidth, api.end + indentWidth);
    } else if (api.getSelectedValue().indexOf('\n') > -1) {
      api.lineStarInstert(indent);
    } else {
      api.insertText(indent).position(api.start + indentWidth, api.end);
    }
    api.notifyChange();
  } else if (code === 'enter') {
    stopPropagation(e);
    const indent = `\n${api.getIndentText()}`;
    // Unlike setRangeText, insertText keeps the edit in the browser's undo history and fires input.
    const doc = api.elm.ownerDocument;
    if (doc.activeElement === api.elm && doc.execCommand?.('insertText', false, indent)) return;
    api.insertText(indent).position(api.start + indent.length, api.start + indent.length);
    api.notifyChange();
  } else if (!e.ctrlKey && !e.metaKey && !e.altKey && pairs.test(code) && api.getSelectedValue()) {
    stopPropagation(e);
    const val = api.getSelectedValue();
    let txt = '';
    switch (code) {
      case 'quote':
        txt = `'${val}'`;
        if (e.shiftKey) {
          txt = `"${val}"`;
        }
        break;
      case 'backquote':
        txt = `\`${val}\``;
        break;
      case 'bracketleft':
        txt = `[${val}]`;
        if (e.shiftKey) {
          txt = `{${val}}`;
        }
        break;
      case 'digit9':
        txt = `(${val})`;
        break;
      case 'comma':
        txt = `<${val}>`;
        break;
    }
    api.insertText(txt);
    api.notifyChange();
  }
}
