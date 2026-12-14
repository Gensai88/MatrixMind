import katex from 'katex';
import { memo } from 'react';
import 'katex/dist/katex.min.css';

// Callers supply only internal templates, integer indices, and validated fractions.
export default memo(function MathLine({ children }) {
  return <div className="math-line" dangerouslySetInnerHTML={{ __html: katex.renderToString(children) }} />;
});
