import React, { useEffect, useMemo, useRef, useState } from "react";

export type ProductType = "Aggregates" | "Blocks" | "Pavers" | "Kerbs" | "Flagstone" | "Dynamic";
export type StatusType = "Draft" | "Submitted" | "Approved";

export type MemoForm = {
  id?: string;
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
  standard: string;
  samplingMethod: string;
  remarks: string;
  status: StatusType;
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

export default function MemoEditModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: MemoForm;
  onClose: () => void;
  onSave: (data: MemoForm) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<MemoForm>(initial);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (open) {
      setForm(initial);
      setTouched({});
      setTimeout(() => dialogRef.current?.querySelector<HTMLInputElement>("input[name='testRef']")?.focus(), 50);
    }
  }, [open, initial]);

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
    if (req(form.testRef)) e.testRef = "Required";
    if (req(form.dateOfSampling)) e.dateOfSampling = "Required";
    if (req(form.sitePlant)) e.sitePlant = "Required";
    if (req(form.officerInCharge)) e.officerInCharge = "Required";
    if (form.productType !== "Dynamic") { if (req(form.testType)) e.testType = "Required"; } else { if (!form.testType?.trim()) e.testType = "Enter a test name"; }
    if (form.quantity && Number.isNaN(Number(form.quantity))) e.quantity = "Must be a number";
    return e;
  }, [form]);

  function set<K extends keyof MemoForm>(k: K, v: MemoForm[K]) { setForm((f) => ({ ...f, [k]: v })); }
  function save() {
    setTouched({ testRef: true, dateOfSampling: true, sitePlant: true, officerInCharge: true, testType: true });
    if (Object.keys(errors).length) return;
    onSave(form);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={dialogRef} className="relative g-card w-full max-w-4xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: "var(--g-border)" }}>
          <div className="text-sm font-semibold">Edit Memo</div>
          <div className="text-[12px] g-muted">{form.memoRef}</div>
        </header>
        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <section>
            <div className="text-sm font-semibold mb-3">Basic Info</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><label className="g-label">Memo Ref</label><input className="g-input w-full" value={form.memoRef} readOnly /></div>
              <div><label className="g-label">Test Ref<span className="text-red-500">*</span></label>
                <input name="testRef" className={`g-input w-full ${touched.testRef && errors.testRef ? "g-input-error" : ""}`} value={form.testRef} onChange={(e) => set("testRef", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, testRef: true }))}/>
                {touched.testRef && errors.testRef && <p className="g-error">{errors.testRef}</p>}
              </div>
              <div><label className="g-label">Report Ref</label><input className="g-input w-full" value={form.reportRef} onChange={(e) => set("reportRef", e.target.value)} /></div>
              <div><label className="g-label">Date of Sampling<span className="text-red-500">*</span></label>
                <input type="date" className={`g-input w-full ${touched.dateOfSampling && errors.dateOfSampling ? "g-input-error" : ""}`} value={form.dateOfSampling} onChange={(e) => set("dateOfSampling", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, dateOfSampling: true }))}/>
                {touched.dateOfSampling && errors.dateOfSampling && <p className="g-error">{errors.dateOfSampling}</p>}
              </div>
              <div><label className="g-label">Site / Plant<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${touched.sitePlant && errors.sitePlant ? "g-input-error" : ""}`} value={form.sitePlant} onChange={(e) => set("sitePlant", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, sitePlant: true }))}/>
                {touched.sitePlant && errors.sitePlant && <p className="g-error">{errors.sitePlant}</p>}
              </div>
              <div><label className="g-label">Officer in Charge<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${touched.officerInCharge && errors.officerInCharge ? "g-input-error" : ""}`} value={form.officerInCharge} onChange={(e) => set("officerInCharge", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, officerInCharge: true }))}/>
                {touched.officerInCharge && errors.officerInCharge && <p className="g-error">{errors.officerInCharge}</p>}
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Product Details</div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2"><label className="g-label">Product Type<span className="text-red-500">*</span></label>
                <select className="g-input w-full" value={form.productType} onChange={(e) => { const pt = e.target.value as ProductType; set("productType", pt); set("testType", pt === "Dynamic" ? form.testType : (PRODUCT_TESTS[pt][0] ?? "")); }}>
                  {(Object.keys(PRODUCT_TESTS) as ProductType[]).map((p) => (<option key={p} value={p}>{p}</option>))}
                </select>
              </div>
              <div><label className="g-label">Mix Code</label><input className="g-input w-full" value={form.mixCode} onChange={(e) => set("mixCode", e.target.value)} /></div>
              <div><label className="g-label">Batch No.</label><input className="g-input w-full" value={form.batchNo} onChange={(e) => set("batchNo", e.target.value)} /></div>
              <div><label className="g-label">Quantity</label><input className="g-input w-full" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="e.g., 30" /></div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Testing Details</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><label className="g-label">Test Type<span className="text-red-500">*</span></label>
                {form.productType === "Dynamic" ? (
                  <input className="g-input w-full" value={form.testType} onChange={(e) => set("testType", e.target.value)} placeholder="Enter test type" />
                ) : (
                  <select className="g-input w-full" value={form.testType} onChange={(e) => set("testType", e.target.value)}>
                    {testOptions.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                )}
              </div>
              <div><label className="g-label">Standard / Specification</label>
                <select className="g-input w-full" value={form.standard} onChange={(e) => set("standard", e.target.value)}>
                  {STANDARDS.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>
              <div><label className="g-label">Sampling Method</label>
                <select className="g-input w-full" value={form.samplingMethod} onChange={(e) => set("samplingMethod", e.target.value)}>
                  {SAMPLING_METHODS.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Remarks</div>
            <textarea className="g-input w-full min-h-[100px]" value={form.remarks} onChange={(e) => set("remarks", e.target.value)} />
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Status</div>
            <div className="flex flex-wrap gap-2">
              {(["Draft", "Submitted", "Approved"] as StatusType[]).map((s) => (
                <button key={s} type="button" onClick={() => set("status", s)} className={`px-3 py-1 rounded-md text-sm border ${form.status === s ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300"}`}>{s}</button>
              ))}
            </div>
          </section>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: "var(--g-border)" }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save}>Save Changes</button>
        </footer>
      </div>
    </div>
  );
}
