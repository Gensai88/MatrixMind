import Button from './Button.jsx';

export default function StepControls({ cursor, total, onStep, all, onAll, onRestart, start = 0 }) {
  if (!total) return null;
  return <div className="actions">
    <Button disabled={cursor === 1} onClick={() => onStep(1)}>First step</Button>
    <Button disabled={cursor <= start} onClick={() => onStep(cursor-1)}>Previous step</Button>
    <Button disabled={cursor === total} onClick={() => onStep(cursor+1)}>Next step</Button>
    <Button disabled={cursor === total} onClick={() => onStep(total)}>Last step</Button>
    <Button onClick={onRestart}>Restart solution</Button>
    <Button aria-expanded={all} onClick={() => onAll(!all)}>{all ? 'Hide all steps' : 'Show all steps'}</Button>
  </div>;
}
