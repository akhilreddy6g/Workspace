import { useContext } from "react"
import featuresTabHook from "./Noncomponents";
import Formmodal from "./Forms/Formmodal";

export default function Disclaimer(props){
    const {state, takeAction} = useContext(featuresTabHook);
    function deleteActivity(event){
        event.preventDefault();
        takeAction({type:"changeActivityState", payload:true});
        takeAction({type:"changeDisclaimerState", payload:false});
        takeAction({type:"changeDisclaimerButtons"});
        state.resolve(true);
    }
    function preventDeleteActivity(event){
        event?.preventDefault();
        takeAction({type:"changeDisclaimerState", payload:false});
        takeAction({type:"changeDisclaimerButtons"});
        state.resolve(false);
    }
    const message = (props.message || "").trim();
    const question = /[?.!]$/.test(message) ? message : `${message}?`;
    const destructive = /delete|remove/i.test(message);

    return ( state.disclaimerState && state.disclaimerButtons &&
        <Formmodal title="Please confirm" onClose={preventDeleteActivity} width="440px">
            <div className="formBody">
                <p className="confirmMessage">{question}</p>
                <div className="formActions">
                    <button type="button" className="formButton formButtonGhost" autoFocus={destructive} onClick={(event) => {preventDeleteActivity(event)}}>No</button>
                    <button type="button" className={`formButton ${destructive ? "formButtonDanger" : "formButtonPrimary"}`} autoFocus={!destructive} onClick={(event) => {deleteActivity(event)}}>Yes</button>
                </div>
            </div>
        </Formmodal>
    );
};
