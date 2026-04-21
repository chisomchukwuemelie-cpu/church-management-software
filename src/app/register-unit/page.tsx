"use client";

import { useState, useTransition } from "react";
import { searchUnits, registerNewUnit } from "@/app/actions/hierarchy";
import { getUnitTypeLabel } from "@/lib/permissions";

// Selectable unit types for registration
const UNIT_TYPE_OPTIONS = [
  { value: "LOCAL_CHURCH", label: "⛪ Local Church" },
  { value: "ZONE",         label: "📍 Zone" },
  { value: "DISTRICT",     label: "🏙️ District" },
  { value: "REGION",       label: "🗺️ Region" },
];

// Which parent types are valid per registration type
const PARENT_TYPE_MAP: Record<string, string[]> = {
  LOCAL_CHURCH: ["ZONE", "DISTRICT", "REGION", "HQ"],
  ZONE:         ["DISTRICT", "REGION", "HQ"],
  DISTRICT:     ["REGION", "HQ"],
  REGION:       ["HQ"],
};

export default function RegisterUnitPage() {
  const [step, setStep]     = useState<1 | 2 | 3>(1);
  const [isPending, start]  = useTransition();
  const [error, setError]   = useState("");
  const [success, setSuccess] = useState(false);

  // Form state
  const [unitType,     setUnitType]     = useState("LOCAL_CHURCH");
  const [parentSearch, setParentSearch] = useState("");
  const [parentResults, setParentResults] = useState<any[]>([]);
  const [selectedParent, setSelectedParent] = useState<any>(null);
  const [searching,    setSearching]    = useState(false);

  const [form, setForm] = useState({
    name:        "",
    leaderName:  "",
    leaderPhone: "",
    leaderEmail: "",
    address:     "",
  });

  async function handleSearch(q: string) {
    setParentSearch(q);
    if (q.length < 2) { setParentResults([]); return; }
    setSearching(true);
    const validParents = PARENT_TYPE_MAP[unitType] ?? [];
    const results = await searchUnits(q, validParents);
    setParentResults(results);
    setSearching(false);
  }

  async function handleSubmit() {
    if (!selectedParent) { setError("Please select a parent unit."); return; }
    if (!form.name || !form.leaderName || !form.leaderPhone || !form.leaderEmail) {
      setError("Please fill in all required fields.");
      return;
    }
    setError("");

    start(async () => {
      try {
        await registerNewUnit({
          name:        form.name,
          unitType,
          parentId:    selectedParent.id,
          leaderName:  form.leaderName,
          leaderPhone: form.leaderPhone,
          leaderEmail: form.leaderEmail,
          address:     form.address,
        });
        setSuccess(true);
      } catch (e: any) {
        setError(e.message ?? "Registration failed. Please try again.");
      }
    });
  }

  if (success) {
    return (
      <div className="register-page">
        <style>{registerStyles}</style>
        <div className="success-box">
          <div className="success-icon">🎉</div>
          <h2>Registration Submitted!</h2>
          <p>
            Your unit has been registered and is now <strong>pending verification</strong>.
            Your parent unit admin will review and approve your application. You will
            receive confirmation once verified.
          </p>
          <a href="/login" className="back-btn">→ Go to Login</a>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page">
      <style>{registerStyles}</style>

      {/* Header */}
      <div className="reg-hero">
        <div className="reg-logo">⛪</div>
        <h1>Join the Rhema Network</h1>
        <p>Register your church or unit to connect with the Rhema Ministries family</p>
      </div>

      {/* Step Indicator */}
      <div className="step-bar">
        {["Unit Type", "Find Parent", "Details"].map((label, i) => (
          <div key={i} className={`step-item ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}>
            <div className="step-circle">{step > i + 1 ? "✓" : i + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="reg-card">
        {/* ── Step 1: Unit Type ── */}
        {step === 1 && (
          <div className="reg-step">
            <h2>What type of unit are you registering?</h2>
            <p className="step-desc">Select the level that best describes your unit within the church hierarchy.</p>
            <div className="type-grid">
              {UNIT_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setUnitType(opt.value)}
                  className={`type-btn ${unitType === opt.value ? "selected" : ""}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button className="next-btn" onClick={() => setStep(2)}>
              Continue →
            </button>
          </div>
        )}

        {/* ── Step 2: Find Parent ── */}
        {step === 2 && (
          <div className="reg-step">
            <h2>Search for your parent unit</h2>
            <p className="step-desc">
              Your <strong>{getUnitTypeLabel(unitType)}</strong> must be linked to an existing{" "}
              {(PARENT_TYPE_MAP[unitType] ?? []).map(getUnitTypeLabel).join(" or ")}.
            </p>

            <div className="search-wrap">
              <input
                type="text"
                placeholder={`Search by unit name (e.g. Lagos Region...)`}
                value={parentSearch}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
              />
              {searching && <div className="search-hint">Searching...</div>}
              {parentResults.length > 0 && (
                <div className="search-results">
                  {parentResults.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => { setSelectedParent(r); setParentResults([]); setParentSearch(r.name); }}
                      className="result-item"
                    >
                      <span className="result-name">{r.name}</span>
                      <span className="result-type">{getUnitTypeLabel(r.unitType)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedParent && (
              <div className="selected-parent">
                ✅ Selected: <strong>{selectedParent.name}</strong> ({getUnitTypeLabel(selectedParent.unitType)})
              </div>
            )}

            <div className="btn-row">
              <button className="back-btn-sm" onClick={() => setStep(1)}>← Back</button>
              <button
                className="next-btn"
                onClick={() => setStep(3)}
                disabled={!selectedParent}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Details ── */}
        {step === 3 && (
          <div className="reg-step">
            <h2>Enter your unit details</h2>
            <p className="step-desc">All fields marked * are required.</p>

            {error && <div className="error-box">{error}</div>}

            <div className="form-fields">
              {[
                { key: "name",        label: `${getUnitTypeLabel(unitType)} Name *`, placeholder: "e.g. Trinity Haven Church" },
                { key: "leaderName",  label: "Leader / Pastor Name *",               placeholder: "e.g. Pastor John Doe" },
                { key: "leaderPhone", label: "Leader Phone *",                        placeholder: "+234 800 000 0000" },
                { key: "leaderEmail", label: "Leader Email *",                        placeholder: "pastor@church.com" },
                { key: "address",     label: "Address",                              placeholder: "Physical address of the unit" },
              ].map(({ key, label, placeholder }) => (
                <div key={key} className="field-row">
                  <label>{label}</label>
                  <input
                    type={key === "leaderEmail" ? "email" : key === "leaderPhone" ? "tel" : "text"}
                    placeholder={placeholder}
                    value={(form as any)[key]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>

            <div className="btn-row">
              <button className="back-btn-sm" onClick={() => setStep(2)}>← Back</button>
              <button
                className="submit-btn"
                onClick={handleSubmit}
                disabled={isPending}
              >
                {isPending ? "Submitting..." : "Submit Registration"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const registerStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  body { margin: 0; background: #020617; }

  .register-page {
    min-height: 100vh;
    background: radial-gradient(ellipse at top, #0f172a 0%, #020617 70%);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 2rem 1rem 4rem;
    font-family: 'Inter', sans-serif;
  }

  .reg-hero {
    text-align: center;
    margin-bottom: 2rem;
  }

  .reg-logo {
    font-size: 3rem;
    margin-bottom: 0.75rem;
  }

  .reg-hero h1 {
    font-size: 1.75rem;
    font-weight: 700;
    color: #f1f5f9;
    margin: 0 0 0.4rem;
  }

  .reg-hero p {
    color: #64748b;
    margin: 0;
    font-size: 0.9rem;
  }

  /* Step Bar */
  .step-bar {
    display: flex;
    align-items: center;
    gap: 0;
    margin-bottom: 2rem;
    width: 100%;
    max-width: 540px;
    justify-content: center;
  }

  .step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    flex: 1;
    position: relative;
  }

  .step-item:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 14px;
    left: 60%;
    width: 80%;
    height: 2px;
    background: rgba(255,255,255,0.1);
  }

  .step-item.done:not(:last-child)::after { background: #6366f1; }

  .step-circle {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 700;
    background: rgba(255,255,255,0.06);
    color: #64748b;
    border: 2px solid rgba(255,255,255,0.1);
    z-index: 1;
  }

  .step-item.active .step-circle {
    background: #6366f1;
    color: white;
    border-color: #6366f1;
  }

  .step-item.done .step-circle {
    background: rgba(52,211,153,0.2);
    color: #34d399;
    border-color: #34d399;
  }

  .step-label {
    font-size: 0.68rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .step-item.active .step-label { color: #a5b4fc; }

  /* Card */
  .reg-card {
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 16px;
    padding: 2rem;
    width: 100%;
    max-width: 540px;
    backdrop-filter: blur(12px);
  }

  .reg-step h2 {
    font-size: 1.2rem;
    font-weight: 700;
    color: #f1f5f9;
    margin: 0 0 0.4rem;
  }

  .step-desc { color: #64748b; font-size: 0.85rem; margin: 0 0 1.5rem; }

  /* Type Selector */
  .type-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
  }

  .type-btn {
    padding: 0.9rem;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    color: #94a3b8;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    text-align: center;
    transition: all 0.15s;
  }

  .type-btn:hover { border-color: rgba(99,102,241,0.4); color: #f1f5f9; }
  .type-btn.selected { border-color: #6366f1; background: rgba(99,102,241,0.12); color: #a5b4fc; font-weight: 600; }

  /* Search */
  .search-wrap { position: relative; margin-bottom: 1rem; }

  .search-input {
    width: 100%;
    padding: 0.7rem 1rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    color: #f1f5f9;
    font-size: 0.875rem;
    font-family: 'Inter', sans-serif;
  }

  .search-input:focus { outline: none; border-color: rgba(99,102,241,0.5); }

  .search-hint { font-size: 0.75rem; color: #64748b; margin-top: 0.4rem; }

  .search-results {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: #0f172a;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    overflow: hidden;
    z-index: 10;
    box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  }

  .result-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    background: none;
    border: none;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    cursor: pointer;
    width: 100%;
    color: #f1f5f9;
    font-family: 'Inter', sans-serif;
  }

  .result-item:hover { background: rgba(99,102,241,0.1); }
  .result-name { font-size: 0.875rem; font-weight: 500; }
  .result-type { font-size: 0.72rem; color: #64748b; }

  .selected-parent {
    padding: 0.75rem 1rem;
    background: rgba(52,211,153,0.08);
    border: 1px solid rgba(52,211,153,0.25);
    border-radius: 8px;
    color: #6ee7b7;
    font-size: 0.85rem;
    margin-bottom: 1.25rem;
  }

  /* Form Fields */
  .form-fields { display: flex; flex-direction: column; gap: 0.9rem; margin-bottom: 1.5rem; }

  .field-row { display: flex; flex-direction: column; gap: 0.35rem; }
  .field-row label { font-size: 0.8rem; color: #94a3b8; }
  .field-row input {
    padding: 0.65rem 0.9rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    color: #f1f5f9;
    font-size: 0.875rem;
    font-family: 'Inter', sans-serif;
  }
  .field-row input:focus { outline: none; border-color: rgba(99,102,241,0.5); }

  /* Buttons */
  .btn-row { display: flex; gap: 0.75rem; align-items: center; }
  .back-btn-sm { padding: 0.6rem 1rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #94a3b8; font-size: 0.85rem; cursor: pointer; }
  .next-btn { flex: 1; padding: 0.7rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 8px; color: white; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
  .next-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .submit-btn { flex: 1; padding: 0.7rem; background: linear-gradient(135deg, #10b981, #059669); border: none; border-radius: 8px; color: white; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
  .submit-btn:disabled { opacity: 0.5; }

  .error-box { padding: 0.75rem 1rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius: 8px; color: #f87171; font-size: 0.85rem; margin-bottom: 1rem; }

  /* Success */
  .success-box { background: rgba(15,23,42,0.8); border: 1px solid rgba(52,211,153,0.3); border-radius: 16px; padding: 2.5rem 2rem; text-align: center; max-width: 480px; width: 100%; }
  .success-icon { font-size: 3rem; margin-bottom: 1rem; }
  .success-box h2 { font-size: 1.4rem; color: #f1f5f9; margin: 0 0 0.75rem; }
  .success-box p { color: #94a3b8; font-size: 0.875rem; line-height: 1.6; }
  .back-btn { display: inline-block; margin-top: 1.25rem; padding: 0.6rem 1.25rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 8px; color: white; font-size: 0.875rem; font-weight: 600; text-decoration: none; }
`;
