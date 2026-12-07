import { useContext, useRef, useState } from "react";
import featuresTabHook from "../../Noncomponents";
import { timeToMinutes } from "../../Noncomponents";
import { apiUrl } from "../../Noncomponents";
import Activityform from "../../Forms/Activityform";
import { convertTimeToAmPm } from "../../Noncomponents";

export default function Futureactivity(props){
  const activityRef = useRef(null);
  const {state, takeAction} = useContext(featuresTabHook);

  function alertMessage(message){
    takeAction({type:"changeFailedAction", payload:message});
    setTimeout(() => {
        takeAction({type:"changeFailedAction"});
    }, 3500);
  }

  const [editing, setEditing] = useState(false);

  function openEditForm(event) {
    event.preventDefault();
    setEditing(true);
  }

  async function submitEdit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = {
      actName: formData.get("info").trim(),
      actDescr: formData.get("desc").trim(),
      actStart: formData.get("startTime"),
      actEnd: formData.get("endTime"),
      actPriority: Number(formData.get("priority")),
      id: props.id
    };
    if (!data.actName) {
      alertMessage("Please enter an activity name");
      return;
    }
    try {
      const sessionMail = sessionStorage.getItem('email');
      const mail = state.emailId? state.emailId : sessionMail;
      await apiUrl.patch(`/edit-upcoming-activity/${mail}`, { data });
      alertMessage("Successfully edited the activity");
      setEditing(false);
      takeAction({type:"changeUpcActivityState", payload: !state.updateUpcomActivity});
    } catch (error) {
      alertMessage("Error while editing the activity: Enter unique activity name");
    }
  }

  const editForm = editing && <Activityform
    title="Edit planned activity"
    subtitle={`For ${state.actDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`}
    submitLabel="Save changes"
    submittingLabel="Saving..."
    initialValues={{ name: props.activity, notes: props.description, startTime: props.startTime, endTime: props.endTime, priority: props.priority }}
    existingActivities={state.upcomActivityData}
    editingId={props.id}
    onSubmit={submitEdit}
    onClose={() => setEditing(false)}
  />;

  async function deleteActivity(e, id){
    e.preventDefault();
    const activityElement = activityRef.current;
    document.body.style.overflow = "hidden";
    activityElement.style.backgroundImage = 'var(--accent-gradient)';
    takeAction({ type: "changeCurrentAction", payload: "delete the activity"});
    if(state.fthState){
      takeAction({type: "changeFthState"})
    }
    const userResponse = await new Promise((resolve) => {
      takeAction({ type: "changeDisclaimerState", payload: true });
      takeAction({ type: "changeDisclaimerButtons"});
      takeAction({ type: "setResolve", payload: resolve });
    });
    document.body.style.overflow = "auto";
    activityElement.style.backgroundImage = "none";
    if (userResponse) {
        try {
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            await apiUrl.delete(`/delete-upcoming-activity/${mail}?id=${id}&date=${state.actDate}`);
            takeAction({type:"changeUpcActivityState", payload: !state.updateUpcomActivity});
            alertMessage("Successfully deleted the activity")
        } catch (error) {
            alertMessage("Error while deleting the missed activitiy")
        };
    }
  };

  async function addActivityBack(e, id){
    e.preventDefault();
    const activityElement = activityRef.current;
    document.body.style.overflow = "hidden";
    activityElement.style.backgroundImage = 'var(--accent-gradient)';
    const now = new Date();
    const currentTimeMinutes = now.getHours() * 60 + now.getMinutes(); 
    const startTimeMinutes =  timeToMinutes(props.startTime); 
    if(state.fthState){
      takeAction({type: "changeFthState"})
    }
    takeAction({ type: "changeCurrentAction", payload: "add the activity to current schedule?"});
        const userResponse = await new Promise((resolve) => {
          takeAction({ type: "changeDisclaimerState", payload: true });
          takeAction({ type: "changeDisclaimerButtons" });
          takeAction({ type: "setResolve", payload: resolve });
        });
    document.body.style.overflow = "auto";
    activityElement.style.backgroundImage = "none";
    if(userResponse){
      if (currentTimeMinutes<startTimeMinutes){
        try {
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            await apiUrl.post(`/add-upcoming-activity/${mail}?date=${state.actDate}&id=${id}`);
            await apiUrl.delete(`/delete-upcoming-activity/${mail}?date=${state.actDate}&id=${id}`)
            takeAction({type:"changeUpcActivityState", payload: !state.updateUpcomActivity});
            alertMessage("Successfully added the missed activity to current schedule");
        } catch (error) {
            alertMessage("Error while adding upcoming activity to current schedule");
        }
      } else{
          alertMessage("Unable to add the missed activity back to current schedule: start time must be less than current time")
      };
    }
    
}

    return (
        <> {editForm}
      <div className={`soloActivityBar ${state.darkMode ? "soloActivityBarDark" : "soloActivityBarNormal"}`} id={`activity-${props.id}`} ref={activityRef}>
      <div className="activity abid" id="actNo"> <p className="activityContent">{props.sno}</p></div>
      <div className="activity aba" id="actName"> <p className="activityContent editable" id="specialElement">{props.activity}</p> </div>
      <div className="activity ab" id="actStart"> <p className="activityContent editable">{convertTimeToAmPm(props.startTime)}</p> </div>
      <div className="activity ab" id="actEnd"> <p className="activityContent editable">{convertTimeToAmPm(props.endTime)}</p> </div>
      <div className="activity ab" id="actPriority"> <p className="activityContent editable">{props.priority}</p> </div>
      <button className="modifyIcon" id="editButton" title="Edit activity" aria-label="Edit activity" onClick={openEditForm}>
        <img id="editButtonImg" className="asset" src="./assets/edit.svg" alt=""/>
      </button>
      <button type="button" className="modifyIcon" id="deleteButton" title="Delete activity" aria-label="Delete activity" onClick={(event) => deleteActivity(event, props.id)}>
        <img id="deleteButtonImg" className="asset" src="./assets/trash.svg" alt=""/>
      </button>
      <button className="modifyIcon" id="addButton" title="Add to today's schedule" aria-label="Add to today's schedule" onClick={(event)=>{addActivityBack(event, props.id)}}>
      <img id="editButtonImg" className="asset" src="./assets/plus.svg" alt=""/>
    </button>
    </div> </>
    );
};