import { CaptureTools,useCapture,useRestored } from '../components/CalculationCapture.jsx';
import { useEffect,useState } from 'react';
import PageIntro from '../components/PageIntro.jsx';
import MatrixDraft, { Dimension, useDraft } from '../components/MatrixDraft.jsx';
import RowWorkbench from '../components/RowWorkbench.jsx';
import Button from '../components/Button.jsx';
import { readMatrix } from '../utils/matrixInput.js';
import { startSession } from '../utils/rowSession.js';
import '../styles/rowOperations.css';

export default function RowOperations({ tool, session, setSession }) {
  const restored=useRestored('rows'),history=useCapture('rows');
  useEffect(()=>{
    if(restored?.session)setSession(restored.session);
  },[restored,setSession]);
  const [rows,setRows] = useState(3), [cols,setCols] = useState(3);
  const [augmented,setAugmented] = useState(false);
  const [error,setError] = useState('');
  const draft = useDraft(()=>setError(''));
  const width = cols + Number(augmented);
  function start() {
    const parsed = readMatrix(draft.cells,rows,width,augmented);
    if (!parsed.matrix) { setError(Object.values(parsed.errors)[0]); return; }
    setSession(startSession(parsed.matrix,augmented));
    draft.clear();
  }
  return <><PageIntro page={tool} description={tool.description} />
    {session ? <><RowWorkbench session={session} setSession={setSession} />
      <Button disabled={history.record?.solution===session && !history.notice.startsWith('History could') && !history.notice.includes('full')} onClick={()=>history.capture(session,{session})}>Save Session</Button>
      {history.record?.solution===session&&<CaptureTools capture={history}/>}</> :
      <section className="panel row-setup"><h2>Starting matrix</h2>
        <div className="dimension-row"><Dimension label="Rows" value={rows} onChange={n=>{setRows(n);setError('');}} />
          <Dimension label="Coefficient columns" value={cols} onChange={n=>{setCols(n);setError('');}} /></div>
        <label><input type="checkbox" checked={augmented} onChange={e=>{setAugmented(e.target.checked);setError('');}} /> Augmented matrix (add RHS)</label>
        <MatrixDraft label={augmented?'Augmented matrix [A | b]':'Matrix A'} rows={rows} cols={width} augmented={augmented} draft={draft} />
        <p className="matrix-hint">Enter integers, decimals, or fractions, or paste a spreadsheet block. Blank cells mean zero.</p>
        <div className="actions"><Button onClick={()=>draft.randomize(rows,width,augmented)}>Randomize</Button>
          <Button onClick={draft.clear}>Clear matrix</Button><Button primary onClick={start}>Start row operations</Button></div>
        {error && <p role="alert">{error}</p>}
      </section>}
  </>;
}
