import featuresTabHook from "../../Noncomponents";
import { useContext} from "react";
import Activityform from "../../Forms/Activityform";
import { apiUrl } from "../../Noncomponents";

export default function Currentactivitysetup(){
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
        };
        try {
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            const response = await apiUrl.post(`/add-current-day-activity/${mail}`, {data})
            if (response.data.flag){
                takeAction({type:"changeActivityState", payload:!state.updateActivity});
                alertMessage("Successfully added the activity");
            } else {
                alertMessage("Unable to add the activity: Start time must be ahead of current time");
            }
        } catch (error) {
            alertMessage(`Error while adding the activitiy`);
        };
    event.target.reset();
    };
    
    return <Activityform
        title="Add an activity for today"
        subtitle="Added to today's schedule only."
        existingActivities={state.combinedActivityData}
        onSubmit={submitAddActivity}
        onClose={() => takeAction({type:"changeCurrentDayState", payload:false})}
    />;
};
