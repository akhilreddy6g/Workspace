import { useContext} from "react";
import featuresTabHook from "../../Noncomponents";
import Currentactivitysetup from "./Currentactivitysetup";

export default function Currentdayactivity(){
    const {state, takeAction} = useContext(featuresTabHook);
    return (<div className="addActivityFrame"> <div className="currentActivities">
        <button className="addCurrentActivityButton" onClick={()=>{takeAction({type:"changeCurrentDayState", payload:true})}}>Add Today's Activities</button> </div>
        {state.addCurrentDayActivity && <Currentactivitysetup></Currentactivitysetup>} </div>
    )
}


