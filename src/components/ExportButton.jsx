import { lazy, Suspense, useState } from 'react';
import { FileDown } from 'lucide-react';
import Button from './Button.jsx';
const ExportModal=lazy(()=>import('./ExportModal.jsx'));
export default function ExportButton({record}) {
  const [open,setOpen]=useState(false);
  return <><Button icon={FileDown} onClick={()=>setOpen(true)}>Download PDF</Button>
    {open&&<Suspense fallback={<span role="status">Loading export settings…</span>}><ExportModal record={record} close={()=>setOpen(false)}/></Suspense>}</>;
}
