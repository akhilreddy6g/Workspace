import { useState } from "react";
import Formmodal from "./Formmodal";

const NAME_MAX = 40;
const NOTES_MAX = 200;
const priorities = Array.from({ length: 10 }, (_, i) => i + 1);

// Add-activity form used by Daily Activities, Current Schedule and Plan Ahead.
// Field names (info, desc, priority, startTime, endTime) match what each onSubmit handler reads.
export default function Activityform({ title, subtitle, submitLabel = "Add activity", onSubmit, onClose }) {
    const [nameLength, setNameLength] = useState(0);
    const [notesLength, setNotesLength] = useState(0);
    const [timeError, setTimeError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const start = form.startTime.value;
        const end = form.endTime.value;
        if (start && end && end <= start) {
            setTimeError("End time must be after the start time.");
            form.endTime.focus();
            return;
        }
        setTimeError("");
        setSubmitting(true);
        try {
            await onSubmit(event);
        } finally {
            setSubmitting(false);
        }
    }

    function handleReset() {
        setNameLength(0);
        setNotesLength(0);
        setTimeError("");
    }

    return (
        <Formmodal title={title} subtitle={subtitle} onClose={onClose}>
            <form className="formBody" onSubmit={handleSubmit} onReset={handleReset} noValidate={false}>
                <div className="formField">
                    <div className="formLabelRow">
                        <label className="formLabel" htmlFor="formActName">Activity name <span className="formRequired">*</span></label>
                        <span className="formCounter">{nameLength}/{NAME_MAX}</span>
                    </div>
                    <input required autoFocus type="text" id="formActName" name="info" maxLength={NAME_MAX} className="formInput" placeholder="e.g. Morning run" onChange={(e) => setNameLength(e.target.value.length)} />
                </div>

                <div className="formField">
                    <div className="formLabelRow">
                        <label className="formLabel" htmlFor="formActDesc">Notes <span className="formOptional">(optional)</span></label>
                        <span className="formCounter">{notesLength}/{NOTES_MAX}</span>
                    </div>
                    <textarea id="formActDesc" name="desc" rows={3} maxLength={NOTES_MAX} className="formInput formTextarea" placeholder="Anything you want to remember about this activity" onChange={(e) => setNotesLength(e.target.value.length)} />
                </div>

                <div className="formRow">
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActStart">Start <span className="formRequired">*</span></label>
                        <input required type="time" id="formActStart" name="startTime" className="formInput" onChange={() => setTimeError("")} />
                    </div>
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActEnd">End <span className="formRequired">*</span></label>
                        <input required type="time" id="formActEnd" name="endTime" className={`formInput ${timeError ? "formInputError" : ""}`} aria-invalid={!!timeError} onChange={() => setTimeError("")} />
                    </div>
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActPriority">Priority</label>
                        <select id="formActPriority" name="priority" className="formInput formSelect" defaultValue="1">
                            {priorities.map((p) => (
                                <option key={p} value={p}>{p}{p === 1 ? " (highest)" : p === 10 ? " (lowest)" : ""}</option>
                            ))}
                        </select>
                    </div>
                </div>
                {timeError && <p className="formError" role="alert">{timeError}</p>}

                <div className="formActions">
                    <button type="button" className="formButton formButtonGhost" onClick={onClose}>Cancel</button>
                    <button type="submit" className="formButton formButtonPrimary" disabled={submitting}>{submitting ? "Adding..." : submitLabel}</button>
                </div>
            </form>
        </Formmodal>
    );
}
