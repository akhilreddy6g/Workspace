import featuresTabHook from "../../Noncomponents";
import { useContext} from "react";
import Activityform from "../../Forms/Activityform";
import axios from "axios";
import { apiUrl } from "../../Noncomponents";

export default function Activitysetup(){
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
            endTime:formData.get("endTime")
        };
        try {
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            const response = await apiUrl.post(`/add-activity/${mail}`, {data})
            if (response.data.flag){
                takeAction({type:"changeActivityState", payload:!state.updateActivity});
                alertMessage("Successfully added the activity");}
            else{
                alertMessage("Unable to add the activity: Start time must be less than current time");
            }
        } catch (error) {
            alertMessage(`Error while adding the activity`);
        };
        event.target.reset();
    };
    
    return <Activityform
        title="Add a daily activity"
        subtitle="Repeats every day as part of your daily schedule."
        existingActivities={state.activityData}
        onSubmit={submitAddActivity}
        onClose={() => takeAction({type:"changeAddDailyActState", payload:false})}
    />;
};
