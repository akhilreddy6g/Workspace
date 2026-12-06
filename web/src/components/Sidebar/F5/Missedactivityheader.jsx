import featuresTabHook from "../../Noncomponents";
import { useContext } from "react";

export default function Missedactivityheader(props){
    const {state, takeAction} = useContext(featuresTabHook);
    const options = { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' }; 
    const shortOptions = { month: '2-digit', day: '2-digit', year: '2-digit' };
    const dateStr = props.date;
    const [year, month, day] = dateStr.split('-');
    const dateObj = new Date(year, month - 1, day); 

    return <>
    <div className="missedActivity">
    <div className="activityBar abid"></div>
    <div className="activityBar aba" id="abaElement"> <div className="missedActivityDate" style={{display:"flex", justifyContent:"center", alignItems:"center"}}><p className="missedActivityDateText" title={dateObj.toLocaleDateString('en-US', options)}><span className="dateLong">{dateObj.toLocaleDateString('en-US', options)}</span><span className="dateShort">{dateObj.toLocaleDateString('en-US', shortOptions)}</span></p></div></div>
    <div className="activityBar ab">Start</div>
    <div className="activityBar ab">End</div>
    <div className="activityBar ab">Priority</div>
    </div>
    </>
}