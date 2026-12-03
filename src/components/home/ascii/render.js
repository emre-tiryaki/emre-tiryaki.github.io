export function gridToHtml(grid) {
  let html = '';
  for (let r = 0; r < grid.length; r++) {
    let curColor = null;
    let curText = '';
    for (let c = 0; c < grid[0].length; c++) {
      const cell = grid[r][c];
      if (cell.color !== curColor) {
        if (curText) {
          html += curColor ? `<span style="color:${curColor}">${curText}</span>` : curText;
          curText = '';
        }
        curColor = cell.color;
      }
      curText += cell.ch;
    }
    if (curText) {
      html += curColor ? `<span style="color:${curColor}">${curText}</span>` : curText;
    }
    html += '\n';
  }
  return html;
}
