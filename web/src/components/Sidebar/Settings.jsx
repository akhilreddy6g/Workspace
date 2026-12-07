import { useContext } from "react";
import featuresTabHook, { saveSettings, dayStatus } from "../Noncomponents";

// Settings page: preferences are saved in this browser (localStorage) as soon as they change.
export default function Settings() {
    const { state, takeAction } = useContext(featuresTabHook);
    const settings = state.settings;
    const email = state.emailId || sessionStorage.getItem('email') || "";

    function alertMessage(message) {
        takeAction({ type: "changeFailedAction", payload: message });
        setTimeout(() => {
            takeAction({ type: "changeFailedAction" });
        }, 2500);
    }

    function update(changes) {
        const next = { ...settings, ...changes };
        saveSettings(next);
        takeAction({ type: "changeSettings", payload: next });
        if (changes.theme) {
            takeAction({ type: "setDarkMode", payload: changes.theme === "dark" ? true : changes.theme === "light" ? false : dayStatus() });
        }
        alertMessage("Settings saved");
    }

    function updateBreak(event) {
        const value = Number(event.target.value);
        if (Number.isInteger(value) && value >= 2 && value <= 120) {
            update({ breakLength: value });
        }
    }

    return (
        <div className="settingsPage">
            <section className="settingsCard">
                <p className="settingsEyebrow">Signed in as</p>
                <h2 className="settingsTitle settingsEmail" title={email}>{email}</h2>
                <p className="settingsCaption">Preferences below are saved in this browser as soon as you change them.</p>

                <div className="settingsRow">
                    <div>
                        <p className="settingsLabel">Time format</p>
                        <p className="settingsHint">How times show across the app.</p>
                    </div>
                    <div className="settingsSegment" role="radiogroup" aria-label="Time format">
                        <button type="button" role="radio" aria-checked={settings.timeFormat === "12"} className={settings.timeFormat === "12" ? "selected" : ""} onClick={() => update({ timeFormat: "12" })}>12-hour (2:30 PM)</button>
                        <button type="button" role="radio" aria-checked={settings.timeFormat === "24"} className={settings.timeFormat === "24" ? "selected" : ""} onClick={() => update({ timeFormat: "24" })}>24-hour (14:30)</button>
                    </div>
                </div>

                <div className="settingsRow">
                    <div>
                        <p className="settingsLabel">Theme</p>
                        <p className="settingsHint">Auto uses night mode from 7 PM to 6 AM. The sun/moon icon still switches it for now.</p>
                    </div>
                    <div className="settingsSegment" role="radiogroup" aria-label="Theme">
                        {[["auto", "Auto"], ["light", "Day"], ["dark", "Night"]].map(([value, label]) => (
                            <button key={value} type="button" role="radio" aria-checked={settings.theme === value} className={settings.theme === value ? "selected" : ""} onClick={() => update({ theme: value })}>{label}</button>
                        ))}
                    </div>
                </div>

                <div className="settingsRow">
                    <div>
                        <label className="settingsLabel" htmlFor="settingsBreak">Default break length</label>
                        <p className="settingsHint">Pre-filled when you set up a Quick Session or Set Your Day. At least 2 minutes.</p>
                    </div>
                    <div className="formInputSuffix settingsBreak">
                        <input className="formInput" type="number" id="settingsBreak" min={2} max={120} defaultValue={settings.breakLength} onBlur={updateBreak} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
                        <span className="formSuffix">min</span>
                    </div>
                </div>
            </section>
        </div>
    );
}
