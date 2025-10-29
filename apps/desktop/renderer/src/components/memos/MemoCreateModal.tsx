import React, { useEffect, useMemo, useRef, useState } from "react";

export type ProductType = "Aggregates" | "Blocks" | "Pavers" | "Kerbs" | "Flagstone" | "Dynamic";
export type StatusType = "Draft" | "Submitted" | "Approved";

export type MemoForm = {
  memoRef: string;
  testRef: string;
  reportRef: string;
  dateOfSampling: string; // YYYY-MM-DD
  sitePlant: string;
  officerInCharge: string;
  productType: ProductType;
  mixCode: string;
  batchNo: string;
  quantity: string;
  testType: string;
  standard: string;        // e.g., BS/EN
  samplingMethod: string;
  remarks: string;
  status: StatusType;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (data: MemoForm) => void;
};

const PRODUCT_TESTS: Record<ProductType, string[]> = {
  Aggregates: ["Sieve Analysis", "Flakiness Index", "Elongation Index", "Water Absorption", "Specific Gravity"],
  Blocks: ["Compression", "Density", "Dimensions", "Water Absorption"],
  Pavers: ["Compression", "Dimensions", "Abrasion", "Water Absorption"],
  Kerbs: ["Compression", "Dimensions", "Flexural Strength"],
  Flagstone: ["Flexural Strength", "Dimensions", "Water Absorption"],
  Dynamic: ["Custom"],
};

const STANDARDS = [
  "BS EN 12390 (Concrete)",
  "BS EN 1338 (Concrete paving blocks)",
  "BS EN 1097 (Aggregates tests)",
  "BS 812 (Aggregates testing)",
  "ASTM (Other)",
  "Other",
];

const SAMPLING_METHODS = ["Random Sampling", "Batch Sampling", "Spot Sampling", "On-Site Sampling", "Other"];

function pad4(n: number) { return n.toString().padStart(4, "0"); }
function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = `${d.getMonth() + 1}`.padStart(2, "0");
  const dd = `${d.getDate()}`.padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function nextMemoRef(): string {
  const year = new Date().getFullYear();
  const key = `memo-seq-${year}`;
  const last = Number(localStorage.getItem(key) || "0");
  const next = last + 1;
  localStorage.setItem(key, String(next));
  return `MEMO-${year}-${pad4(next)}`;
}

export default function MemoCreateModal({ open, onClose, onCreate }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<MemoForm>(() => ({
    memoRef: nextMemoRef(),
    testRef: "",
    reportRef: "",
    dateOfSampling: todayISO(),
    sitePlant: "",
    officerInCharge: "",
    productType: "Blocks",
    mixCode: "",
    batchNo: "",
    quantity: "",
    testType: PRODUCT_TESTS["Blocks"][0],
    standard: STANDARDS[0],
    samplingMethod: SAMPLING_METHODS[0],
    remarks: "",
    status: "Draft",
  }));

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        memoRef: nextMemoRef(),
        dateOfSampling: todayISO(),
        status: "Draft",
      }));
      setTouched({});
      setSubmitting(false);
      setTimeout(() => {
        dialogRef.current?.querySelector<HTMLInputElement>('input[name="testRef"]')?.focus();
      }, 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const testOptions = useMemo(() => PRODUCT_TESTS[form.productType] ?? ["Custom"], [form.productType]);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof MemoForm, string>> = {};
    const req = (v: string) => (v?.trim().length ? "" : "Required");
    if (!form.memoRef) e.memoRef = "Required";
    if (req(form.testRef)) e.testRef = "Required";
    if (req(form.dateOfSampling)) e.dateOfSampling = "Required";
    if (req(form.sitePlant)) e.sitePlant = "Required";
    if (req(form.officerInCharge)) e.officerInCharge = "Required";
    if (form.productType !== "Dynamic") {
      if (req(form.testType)) e.testType = "Required";
    } else {
      if (!form.testType?.trim()) e.testType = "Enter a test name";
    }
    if (form.quantity && Number.isNaN(Number(form.quantity))) e.quantity = "Must be a number";
    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;
  function set<K extends keyof MemoForm>(key: K, value: MemoForm[K]) { setForm((f) => ({ ...f, [key]: value })); }
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) { /* placeholder for attachments */ }

  async function submit() {
    setTouched({
      memoRef: true, testRef: true, dateOfSampling: true, sitePlant: true, officerInCharge: true, productType: true, testType: true,
    });
    if (hasErrors) return;
    try {
      setSubmitting(true);
      await new Promise((r) => setTimeout(r, 50));
      onCreate(form);
      onClose();
    } finally { setSubmitting(false); }
  }

  if (!open) return null;

  return (
    <div aria-modal="true" role="dialog" aria-labelledby="memo-modal-title" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={dialogRef} className="relative z-10 w-full max-w-4xl rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl">
        <header className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 id="memo-modal-title" className="text-lg font-semibold">Create Test Memo</h2>
            <p className="text-xs text-gray-500">Fill the fields below. Required fields are marked.</p>
          </div>
          <button className="g-btn-ghost" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <section>
            <div className="text-sm font-semibold mb-3">Basic Info</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><label className="g-label">Memo Ref</label><input className="g-input w-full" value={form.memoRef} readOnly /></div>
              <div><label className="g-label">Test Ref<span className="text-red-500">*</span></label>
                <input name="testRef" className={`g-input w-full ${touched.testRef && errors.testRef ? "g-input-error" : ""}`} value={form.testRef} onChange={(e) => set("testRef", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, testRef: true }))} />
                {touched.testRef && errors.testRef && <p className="g-error">{errors.testRef}</p>}
              </div>
              <div><label className="g-label">Report Ref</label><input className="g-input w-full" value={form.reportRef} onChange={(e) => set("reportRef", e.target.value)} /></div>
              <div><label className="g-label">Date of Sampling<span className="text-red-500">*</span></label>
                <input type="date" className={`g-input w-full ${touched.dateOfSampling && errors.dateOfSampling ? "g-input-error" : ""}`} value={form.dateOfSampling} onChange={(e) => set("dateOfSampling", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, dateOfSampling: true }))} />
                {touched.dateOfSampling && errors.dateOfSampling && <p className="g-error">{errors.dateOfSampling}</p>}
              </div>
              <div><label className="g-label">Site / Plant<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${touched.sitePlant && errors.sitePlant ? "g-input-error" : ""}`} value={form.sitePlant} onChange={(e) => set("sitePlant", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, sitePlant: true }))} />
                {touched.sitePlant && errors.sitePlant && <p className="g-error">{errors.sitePlant}</p>}
              </div>
              <div><label className="g-label">Officer in Charge<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${touched.officerInCharge && errors.officerInCharge ? "g-input-error" : ""}`} value={form.officerInCharge} onChange={(e) => set("officerInCharge", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, officerInCharge: true }))} />
                {touched.officerInCharge && errors.officerInCharge && <p className="g-error">{errors.officerInCharge}</p>}
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Product Details</div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2"><label className="g-label">Product Type<span className="text-red-500">*</span></label>
                <select className="g-input w-full" value={form.productType} onChange={(e) => { const pt = e.target.value as ProductType; set("productType", pt); set("testType", pt === "Dynamic" ? "" : PRODUCT_TESTS[pt][0] ?? ""); }} onBlur={() => setTouched((t) => ({ ...t, productType: true }))}>
                  {(Object.keys(PRODUCT_TESTS) as ProductType[]).map((p) => (<option key={p} value={p}>{p}</option>))}
                </select>
              </div>
              <div><label className="g-label">Mix Code</label><input className="g-input w-full" value={form.mixCode} onChange={(e) => set("mixCode", e.target.value)} /></div>
              <div><label className="g-label">Batch No.</label><input className="g-input w-full" value={form.batchNo} onChange={(e) => set("batchNo", e.target.value)} /></div>
              <div><label className="g-label">Quantity</label>
                <input className={`g-input w-full ${touched.quantity && errors.quantity ? "g-input-error" : ""}`} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, quantity: true }))} placeholder="e.g., 30" />
                {touched.quantity && errors.quantity && <p className="g-error">{errors.quantity}</p>}
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Testing Details</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1"><label className="g-label">Test Type<span className="text-red-500">*</span></label>
                {form.productType === "Dynamic" ? (
                  <input className={`g-input w-full ${touched.testType && errors.testType ? "g-input-error" : ""}`} value={form.testType} onChange={(e) => set("testType", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, testType: true }))} placeholder="Enter test type" />
                ) : (
                  <select className="g-input w-full" value={form.testType} onChange={(e) => set("testType", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, testType: true }))}>
                    {testOptions.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                )}
                {touched.testType && errors.testType && <p className="g-error">{errors.testType}</p>}
              </div>
              <div className="md:col-span-1"><label className="g-label">Standard / Specification</label>
                <select className="g-input w-full" value={form.standard} onChange={(e) => set("standard", e.target.value)}>
                  {STANDARDS.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>
              <div className="md:col-span-1"><label className="g-label">Sampling Method</label>
                <select className="g-input w-full" value={form.samplingMethod} onChange={(e) => set("samplingMethod", e.target.value)}>
                  {SAMPLING_METHODS.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Remarks & Attachments</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2"><label className="g-label">Remarks</label>
                <textarea className="g-input w-full min-h-[100px]" value={form.remarks} onChange={(e) => set("remarks", e.target.value)} placeholder="Any special notes or instructions…" />
              </div>
              <div><label className="g-label">Attach Files</label>
                <input type="file" multiple onChange={handleFile} className="block w-full text-sm file:mr-3 file:px-3 file:py-2 file:rounded-md file:border file:bg-gray-50 dark:file:bg-gray-800 file:border-gray-200 dark:file:border-gray-700" />
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Status</div>
            <div className="flex flex-wrap gap-2">
              {(["Draft", "Submitted", "Approved"] as StatusType[]).map((s) => (
                <button key={s} type="button" onClick={() => set("status", s)} className={`px-3 py-1 rounded-md text-sm border ${form.status === s ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300"}`}>
                  {s}
                </button>
              ))}
            </div>
          </section>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-200 dark:border-gray-800">
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-ghost" onClick={() => { set("status", "Draft"); setTouched({ memoRef: true, testRef: true, dateOfSampling: true, sitePlant: true, officerInCharge: true, productType: true, testType: true, }); }}>Save as Draft</button>
          <button className="g-btn-primary" onClick={submit} disabled={submitting}>{submitting ? "Submitting…" : "Submit"}</button>
        </footer>
      </div>
    </div>
  );
}
