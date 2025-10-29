import { useEffect, useMemo, useState } from "react";
import SectionHeader from "@/components/genesis/SectionHeader";
import Toolbar from "@/components/genesis/Toolbar";
import Card from "@/components/genesis/Card";
import TableLite from "@/components/genesis/TableLite";
import MemoCreateModal from "@/components/memos/MemoCreateModal";
import MemoEditModal, { MemoForm as EditMemoForm } from "@/components/memos/MemoEditModal";
import { useToast } from "@/components/genesis/Toast";
import { useConfirm } from "@/components/genesis/ConfirmDialog";
import { badgesStore } from "@/store/badges";
import { addMemo, listMemos, removeMemo, updateMemo, Memo as StoreMemo } from "@/data/memos";

type Row = StoreMemo;

export default function Memos(){
  const [openCreate,setOpenCreate]=useState(false);
  const [edit,setEdit]=useState<Row|null>(null);
  const [data,setData]=useState<Row[]>([]);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setData(await listMemos()))(); }, []);

  useEffect(() => {
    const inbox = data.filter(x => x.status === "Submitted").length;
    badgesStore.set("inbox", inbox);
  }, [data]);

  const cols = useMemo(() => ([
    { key:"memoRef", label:"Memo Ref" },
    { key:"productType", label:"Product" },
    { key:"testType", label:"Test Type" },
    { key:"status", label:"Status" },
    { key:"actions", label:"Actions", render: (row: Row) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={()=>setEdit(row)}>Edit</button>
        <button className="g-btn-ghost" onClick={async()=>{
          if(await confirm({ title:"Delete memo?", message:`${row.memoRef} will be removed. This cannot be undone.`, tone:"danger", confirmText:"Delete"})){
            await removeMemo(row.id);
            setData(await listMemos());
            addToast({ variant:"success" as any, title:"Deleted", message:`${row.memoRef} removed.` });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  return (
    <div className="space-y-5">
      <SectionHeader title="Memo Management" sub="Create, edit and manage lab memos" />
      <Toolbar right={<>
        <button className="g-btn-ghost" onClick={()=>addToast({ title:"Export", message:"Coming soon" })}>Export</button>
        <button onClick={()=>setOpenCreate(true)} className="g-btn-primary">New Memo</button>
      </>} />
      <Card>
        <TableLite columns={cols as any} rows={data as any} />
      </Card>

      <MemoCreateModal open={openCreate} onClose={()=>setOpenCreate(false)} onCreate={async (m)=>{
        const item: Row = {
          id: cryptoRandom(),
          memoRef: m.memoRef,
          testRef: m.testRef,
          reportRef: m.reportRef,
          dateOfSampling: m.dateOfSampling,
          sitePlant: m.sitePlant,
          officerInCharge: m.officerInCharge,
          productType: m.productType,
          mixCode: m.mixCode,
          batchNo: m.batchNo,
          quantity: m.quantity,
          testType: m.testType,
          standard: m.standard,
          samplingMethod: m.samplingMethod,
          remarks: m.remarks,
          status: m.status,
          files: [],
          createdAt: new Date().toISOString(),
        };
        await addMemo(item);
        setData(await listMemos());
        addToast({ variant:"success" as any, title:"Memo Created", message:item.memoRef });
      }}/>

      {edit && (
        <MemoEditModal open={!!edit} initial={{
          id: edit.id, memoRef: edit.memoRef, testRef: edit.testRef, reportRef: edit.reportRef || "",
          dateOfSampling: edit.dateOfSampling, sitePlant: edit.sitePlant, officerInCharge: edit.officerInCharge,
          productType: edit.productType, mixCode: edit.mixCode || "", batchNo: edit.batchNo || "", quantity: edit.quantity || "",
          testType: edit.testType, standard: edit.standard || "", samplingMethod: edit.samplingMethod || "", remarks: edit.remarks || "",
          status: edit.status
        } as EditMemoForm} onClose={()=>setEdit(null)} onSave={async (u)=>{
          await updateMemo(edit.id, {
            testRef: u.testRef, reportRef: u.reportRef, dateOfSampling: u.dateOfSampling, sitePlant: u.sitePlant,
            officerInCharge: u.officerInCharge, productType: u.productType, mixCode: u.mixCode, batchNo: u.batchNo,
            quantity: u.quantity, testType: u.testType, standard: u.standard, samplingMethod: u.samplingMethod,
            remarks: u.remarks, status: u.status
          });
          setData(await listMemos());
          addToast({ variant:"success" as any, title:"Memo Updated", message:u.memoRef });
        }}/>
      )}
    </div>
  );
}

function cryptoRandom(){
  try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); }
}
