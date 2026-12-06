import featuresTabHook from "../../Noncomponents";
import { useContext} from "react";
import Activityform from "../../Forms/Activityform";
import { apiUrl } from "../../Noncomponents";

export default function Addactivitybar(){
    const {state, takeAction} = useContext(featuresTabHook);
    function alertMessage(message){
        takeAction({type:"changeFailedAction", payload:message});
        setTimeout(() => {
            takeAction({type:"changeFailedAction"});
        }, 3500);
      }
    const submitAddActivity = async (event) => {
        event.preventDefault();
        const formData = new FormData(event.target);
        const data = {
            actName:formData.get("info"),
            actDescr:formData.get("desc"),
            priority:formData.get("priority"),
            startTime:formData.get("startTime"),
            endTime:formData.get("endTime"),
            actDate:state.actDate
        };
        try {
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            const response = await apiUrl.post(`/add-upcoming-activities/${mail}`, data);
            if (response.data.flag){
            takeAction({type:"changeUpcActivityState", payload:!state.updateUpcomActivity});
            alertMessage("Successfully added the activity");}
            else {
                alertMessage("Please enter valid information. Start time must be less than current time");
            }
        } catch (error) {
            alertMessage("Please enter valid information. Start time must be less than end time")
        };
        event.target.reset();
    };
    
    return <Activityform
        title="Plan an activity"
        subtitle={`For ${state.actDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`}
        existingActivities={state.upcomActivityData}
        onSubmit={submitAddActivity}
        onClose={() => takeAction({type:"changeAddUpcActState", payload:false})}
    />;
};
