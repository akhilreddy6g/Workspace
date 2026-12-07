import {useContext, useEffect, useState} from "react";
import featuresTabHook from "../../Noncomponents";
import { apiUrl } from "../../Noncomponents";
import { isValidSessionStartTime } from "../../Noncomponents";

export default function Sessionsetup(){
    const {state, takeAction} = useContext(featuresTabHook);

    // A session can only be recovered when the saved one is an old version ('o'),
    // which the nightly reset sets. If there is none, keep the button disabled.
    const [canRecover, setCanRecover] = useState(false);
    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const sessionMail = sessionStorage.getItem('email');
                const mail = state.emailId? state.emailId : sessionMail;
                const response = await apiUrl.get(`/session-details/${mail}?sessionType=d`);
                if (active) setCanRecover(response.data.length > 0 && response.data[0].session_version == 'o');
            } catch (error) {
                if (active) setCanRecover(false);
            }
        })();
        return () => { active = false; };
    }, []);

    function alertMessage(message){
        takeAction({type:"changeFailedAction", payload:message});
        setTimeout(() => {
            takeAction({type:"changeFailedAction"});
        }, 3500);
      }
      
    const handleSubmit = async(e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            startTime:formData.get("startTime"),
            endTime:formData.get("endTime"),
            totalSessions:formData.get("sessions"),
            breakTime:formData.get("breakTime"),
            sessionType:'d',
            sessionVersion:'n'
        };
        if(isValidSessionStartTime(data.startTime, data.endTime, data.breakTime, data.totalSessions)){
            try {
                const sessionMail = sessionStorage.getItem('email');
                const mail = state.emailId? state.emailId : sessionMail;
                const currActivities = await apiUrl.post(`/setup-sessions/${mail}`, {data});
                alertMessage("Session setup successful");
            } catch (error) {
                alertMessage(`Error while setting up sessions`);
            };
            takeAction({ type: "changeActivityState"});
        } else {
            alertMessage(`Invalid session start time. Each Session must be atleast 2 minutes and Start time and end time must be in the future and before 11:59 pm EST.`);
        };
        takeAction({type: "changeStdState", payload:false});
    };

    async function restoreLastVersion(e){
        e.preventDefault();
        takeAction({type: "changeStdState", payload: false})
        takeAction({ type: "changeCurrentAction", payload: "recover the last session?"});
        const userResponse = await new Promise((resolve) => {
          takeAction({ type: "changeDisclaimerState", payload: true });
          takeAction({ type: "changeDisclaimerButtons" });
          takeAction({ type: "setResolve", payload: resolve });
        });
        if(userResponse){
            try {
                const sessionMail = sessionStorage.getItem('email');
                const mail = state.emailId? state.emailId : sessionMail
                const response = await apiUrl.patch(`/recover-last-session/${mail}?sessionType=d`);
                takeAction({ type: "changeActivityState"});
                alertMessage(response.data.message)
            } catch (error) {
                alertMessage(error.response?.data?.message || "Error while recovering the last session");
                takeAction({type: "changeStdState", payload: true});
            }
        } else{
            takeAction({type: "changeStdState", payload: true});
        }
    }

    return <form className="formBody" onSubmit={handleSubmit}>
        <div className="formRow formRow2">
            <div className="formField">
                <label className="formLabel" htmlFor="sessStart">Start time <span className="formRequired">*</span></label>
                <input className="formInput" required autoFocus type="time" name="startTime" id="sessStart"/>
            </div>
            <div className="formField">
                <label className="formLabel" htmlFor="sessEnd">End time <span className="formRequired">*</span></label>
                <input className="formInput" required type="time" name="endTime" id="sessEnd"/>
            </div>
        </div>
        <div className="formRow formRow2">
            <div className="formField">
                <label className="formLabel" htmlFor="sessCount">Number of sessions <span className="formRequired">*</span></label>
                <input className="formInput" required type="number" min={1} name="sessions" id="sessCount" placeholder="e.g. 4"/>
            </div>
            <div className="formField">
                <label className="formLabel" htmlFor="sessBreakTime">Break length <span className="formRequired">*</span></label>
                <div className="formInputSuffix">
                    <input className="formInput" required type="number" min={2} name="breakTime" id="sessBreakTime" placeholder="e.g. 5" defaultValue={state.settings?.breakLength}/>
                    <span className="formSuffix">min</span>
                </div>
            </div>
        </div>
        <p className="formHint">Each session must be at least 2 minutes, and both times must be later today, before 11:59 PM EST.</p>
        <div className="formActions">
            <button type="button" className="formButton formButtonGhost formButtonLeft" disabled={!canRecover} title={canRecover ? "Restore the session you set up last time" : "No previous session to recover"} onClick={(e)=>{restoreLastVersion(e)}}>Recover last session</button>
            <button type="submit" className="formButton formButtonPrimary">Create sessions</button>
        </div>
    </form>
}