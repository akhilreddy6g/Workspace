import featuresTabHook from "./Noncomponents";
import { useContext } from "react";

// Picks a toast style from the message text, so every existing alertMessage() call keeps working.
// "error" is red, "success" is green, anything else keeps the default mustard style.
export function toastKind(message){
    const text = String(message || "").toLowerCase();
    if (/error|unable|invalid|failed|fail\b|cannot|can't|please enter|no previous|already active|must be/.test(text)) {
        return "error";
    }
    if (/^successfully|successful\b|recovered/.test(text)) {
        return "success";
    }
    return "info";
}

export default function Failedaction(){
    const {state, takeAction} = useContext(featuresTabHook);
    const kind = toastKind(state.failedActionMessage);
    return (<div className={`actionContainer ${state.failedAction && "actionContainer1"}`}>
        {state.failedAction && <div className={`failedAction toast-${kind}`} role={kind === "error" ? "alert" : "status"}>{state.failedActionMessage}</div>}
        </div>
    )
}
