// jQuery 3.5+ does not expand XHTML-style non-void tags. Such tags can
// swallow Knockout virtual-element closing comments when parsed as HTML.
const fs = require('fs');
const path = require('path');
const voidElements = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const failures = [];
function checkDirectory(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') checkDirectory(file);
    else if (entry.isFile() && file.endsWith('.html')) {
      const html = fs.readFileSync(file, 'utf8');
      let foreignDepth = 0;
      const tags = /<!--[\s\S]*?-->|<\/?([A-Za-z][\w:-]*)(?:[^"'<>]|"[^"]*"|'[^']*')*>/g;
      let match;
      while ((match = tags.exec(html))) {
        if (!match[1]) continue;
        const name = match[1].toLowerCase();
        const closing = match[0].startsWith('</');
        const selfClosing = /\/\s*>$/.test(match[0]);
        if (name === 'svg' || name === 'math') {
          if (closing) foreignDepth--;
          else if (!selfClosing) foreignDepth++;
        } else if (!foreignDepth && !closing && selfClosing && !voidElements.has(name)) {
          const line = html.slice(0, match.index).split('\n').length;
          failures.push(`${file}:${line}: use an explicit closing tag for <${name}>`);
        }
      }
    }
  }
}
checkDirectory(path.join(__dirname, '..', 'js'));
if (failures.length) throw new Error('Invalid self-closing HTML tags:\n' + failures.join('\n'));
