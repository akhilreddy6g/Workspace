import { useState } from "react";
import Formmodal from "./Formmodal";
import { convertTimeToAmPm } from "../Noncomponents";

const NAME_MAX = 40;
const NOTES_MAX = 200;
const priorities = Array.from({ length: 10 }, (_, i) => i + 1);

// Returns the activities whose time range overlaps start-end (both "HH:MM"), skipping ignoreId.
function findOverlaps(activities, start, end, ignoreId) {
    if (!Array.isArray(activities)) return [];
    return activities.filter((a) => {
        if (!a || !a.activity_start_time || !a.activity_end_time) return false;
        if (ignoreId && a.activity_uuid === ignoreId) return false;
        const aStart = a.activity_start_time.slice(0, 5);
        const aEnd = a.activity_end_time.slice(0, 5);
        return start < aEnd && end > aStart;
    });
}

// Activity form used to add and edit activities (Daily Activities, Current Schedule, Plan Ahead, Missed Activities).
// Field names (info, desc, priority, startTime, endTime) match what each onSubmit handler reads.
// Pass initialValues ({ name, notes, startTime, endTime, priority }) to open it prefilled for editing.
// Pass existingActivities (rows with activity_uuid, activity_name, activity_start_time, activity_end_time)
// to warn about overlapping times; editingId leaves the activity being edited out of that check.
// The warning does not block: submitting again with the same times goes ahead.
export default function Activityform({ title, subtitle, submitLabel = "Add activity", submittingLabel = "Adding...", initialValues = {}, existingActivities, editingId, onSubmit, onClose }) {
    const initialName = initialValues.name || "";
    const initialNotes = initialValues.notes || "";
    const [nameLength, setNameLength] = useState(initialName.length);
    const [notesLength, setNotesLength] = useState(initialNotes.length);
    const [timeError, setTimeError] = useState("");
    const [overlaps, setOverlaps] = useState([]);
    const [confirmedTimes, setConfirmedTimes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function clearTimeMessages() {
        setTimeError("");
        setOverlaps([]);
        setConfirmedTimes("");
    }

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
        const times = `${start}-${end}`;
        if (confirmedTimes !== times) {
            const found = findOverlaps(existingActivities, start, end, editingId);
            if (found.length > 0) {
                setOverlaps(found);
                setConfirmedTimes(times);
                return;
            }
        }
        setSubmitting(true);
        try {
            await onSubmit(event);
        } finally {
            setSubmitting(false);
        }
    }

    function handleReset() {
        setNameLength(initialName.length);
        setNotesLength(initialNotes.length);
        clearTimeMessages();
    }

    const showOverlapWarning = overlaps.length > 0;

    return (
        <Formmodal title={title} subtitle={subtitle} onClose={onClose}>
            <form className="formBody" onSubmit={handleSubmit} onReset={handleReset} noValidate={false}>
                <div className="formField">
                    <div className="formLabelRow">
                        <label className="formLabel" htmlFor="formActName">Activity name <span className="formRequired">*</span></label>
                        <span className="formCounter">{nameLength}/{NAME_MAX}</span>
                    </div>
                    <input required autoFocus type="text" id="formActName" name="info" defaultValue={initialName} maxLength={NAME_MAX} className="formInput" placeholder="e.g. Morning run" onChange={(e) => setNameLength(e.target.value.length)} />
                </div>

                <div className="formField">
                    <div className="formLabelRow">
                        <label className="formLabel" htmlFor="formActDesc">Notes <span className="formOptional">(optional)</span></label>
                        <span className="formCounter">{notesLength}/{NOTES_MAX}</span>
                    </div>
                    <textarea id="formActDesc" name="desc" defaultValue={initialNotes} rows={3} maxLength={NOTES_MAX} className="formInput formTextarea" placeholder="Anything you want to remember about this activity" onChange={(e) => setNotesLength(e.target.value.length)} />
                </div>

                <div className="formRow">
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActStart">Start <span className="formRequired">*</span></label>
                        <input required type="time" id="formActStart" name="startTime" defaultValue={initialValues.startTime || ""} className="formInput" onChange={clearTimeMessages} />
                    </div>
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActEnd">End <span className="formRequired">*</span></label>
                        <input required type="time" id="formActEnd" name="endTime" defaultValue={initialValues.endTime || ""} className={`formInput ${timeError ? "formInputError" : ""}`} aria-invalid={!!timeError} onChange={clearTimeMessages} />
                    </div>
                    <div className="formField">
                        <label className="formLabel" htmlFor="formActPriority">Priority</label>
                        <select id="formActPriority" name="priority" className="formInput formSelect" defaultValue={String(initialValues.priority || 1)}>
                            {priorities.map((p) => (
                                <option key={p} value={p}>{p}{p === 1 ? " (highest)" : p === 10 ? " (lowest)" : ""}</option>
                            ))}
                        </select>
                    </div>
                </div>
                {timeError && <p className="formError" role="alert">{timeError}</p>}
                {showOverlapWarning && (
                    <div className="formWarning" role="alert">
                        <p className="formWarningTitle">This overlaps with {overlaps.length === 1 ? "another activity" : `${overlaps.length} other activities`}:</p>
                        <ul className="formWarningList">
                            {overlaps.slice(0, 4).map((a) => (
                                <li key={a.activity_uuid}>
                                    {a.activity_name} ({convertTimeToAmPm(a.activity_start_time.slice(0, 5))} to {convertTimeToAmPm(a.activity_end_time.slice(0, 5))})
                                </li>
                            ))}
                            {overlaps.length > 4 && <li>and {overlaps.length - 4} more</li>}
                        </ul>
                        <p className="formWarningHint">Change the times, or choose "{submitLabel} anyway" to keep both.</p>
                    </div>
                )}

                <div className="formActions">
                    <button type="button" className="formButton formButtonGhost" onClick={onClose}>Cancel</button>
                    <button type="submit" className="formButton formButtonPrimary" disabled={submitting}>{submitting ? submittingLabel : showOverlapWarning ? `${submitLabel} anyway` : submitLabel}</button>
                </div>
            </form>
        </Formmodal>
    );
}
