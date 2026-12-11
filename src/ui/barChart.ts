export interface Bar {
  label: string;
  value: number;
  /** The value as shown above the bar. */
  text: string;
  highlight?: boolean;
}

export interface BarChartData {
  title: string;
  bars: Bar[];
}

/** A small bar chart built from plain elements. Bars start at zero, so heights compare honestly. */
export function barChart({ title, bars }: BarChartData): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = 'bars';
  const heading = document.createElement('figcaption');
  heading.className = 'label';
  heading.textContent = title;
  const row = document.createElement('div');

  const top = Math.max(...bars.map((bar) => bar.value), 0) || 1;
  for (const bar of bars) {
    const column = document.createElement('div');
    column.className = bar.highlight ? 'column highlight' : 'column';
    const value = document.createElement('span');
    value.textContent = bar.text;
    const fill = document.createElement('i');
    fill.style.height = `${(bar.value / top) * 64}px`;
    const label = document.createElement('small');
    label.textContent = bar.label;
    column.append(value, fill, label);
    row.append(column);
  }
  figure.append(heading, row);
  return figure;
}
