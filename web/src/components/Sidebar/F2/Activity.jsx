import React, { useContext, useRef, useState } from 'react';
import featuresTabHook from "../../Noncomponents";
import Activityform from '../../Forms/Activityform';
import { apiUrl } from '../../Noncomponents';
import { convertTimeToAmPm } from "../../Noncomponents";

export default function Activity(props) {
  const { state, takeAction } = useContext(featuresTabHook);
  const activityRef = useRef(null);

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
      await apiUrl.patch(`/edit-activity/${mail}`, { data });
      alertMessage("Successfully edited the activity");
      setEditing(false);
      takeAction({ type: "changeActivityState" });
    } catch (error) {
      alertMessage("Error while editing the activity: Enter unique activity name");
    }
  }

  const editForm = editing && <Activityform
    title="Edit daily activity"
    subtitle="Repeats every day as part of your daily schedule."
    submitLabel="Save changes"
    submittingLabel="Saving..."
    initialValues={{ name: props.activity, notes: props.description, startTime: props.startTime, endTime: props.endTime, priority: props.priority }}
    existingActivities={state.activityData}
    editingId={props.id}
    onSubmit={submitEdit}
    onClose={() => setEditing(false)}
  />;

  async function deleteActivity(event, id) {
    event.preventDefault();
    const activityElement = activityRef.current;
    document.body.style.overflow = "hidden";
    activityElement.style.backgroundImage = 'var(--accent-gradient)';
    takeAction({ type: "changeCurrentAction", payload: "delete the activity"});
    const userResponse = await new Promise((resolve) => {
      takeAction({ type: "changeDisclaimerState", payload: true });
      takeAction({ type: "changeDisclaimerButtons" });
      takeAction({ type: "setResolve", payload: resolve });
    });
    document.body.style.overflow = "auto";
    activityElement.style.backgroundImage = "none";
    if (userResponse) {
      try {
        const sessionMail = sessionStorage.getItem('email');
        const mail = state.emailId? state.emailId : sessionMail
        await apiUrl.delete(`/delete-activity/${mail}?id=${id}`);
        takeAction({ type: "changeActivityState", payload: false });
        alertMessage("Successfully deleted the activity");
      } catch (error) {
        alertMessage("Error while deleting the activity");
      }
    }
  }

  const getBackgroundColor = () => {
    const item = sessionStorage.getItem(props.id);
    if (item) {
        const parsedItem = JSON.parse(item);
        if (parsedItem.action === "complete") {
            return 'var(--success)';
        } else if (parsedItem.action === "skip") {
            return 'var(--danger)';
        }
    }
    if (props.status == "0") {
        return 'var(--danger)';
    } else if (props.status == "1") {
        return 'var(--success)';
    }
    return 'var(--surface-accent)'
};

  // Tooltip text for the status bar, matching getBackgroundColor()
  const statusLabel = () => {
    const color = getBackgroundColor();
    if (color === 'var(--success)') return 'Completed today';
    if (color === 'var(--danger)') return 'Skipped or missed today';
    return 'Not done yet today';
  };

  return (<>
    {editForm}
    <div className={`soloActivityBar ${state.darkMode ? "soloActivityBarDark" : "soloActivityBarNormal"}`} id={`activity-${props.id}`} ref={activityRef}>
      <div className="activity abid" id="actNo"> <p className="activityContent">{props.sno}</p></div>
      <div className="activity aba" id="actName"> <p className="activityContent editable" id='specialElement'>{props.activity}</p> </div>
      <div className="activity ab" id="actStart"> <p className="activityContent editable">{convertTimeToAmPm(props.startTime)}</p> </div>
      <div className="activity ab" id="actEnd"> <p className="activityContent editable">{convertTimeToAmPm(props.endTime)}</p> </div>
      <div className="activity ab" id="actPriority"> <p className="activityContent editable">{props.priority}</p> </div>
      <div className="activity ab abstatus"> <div className="activityStatus" style={{backgroundColor:getBackgroundColor()}} title={statusLabel()} aria-label={statusLabel()}></div></div>
      <button className="modifyIcon" id="editButton" title="Edit activity" aria-label="Edit activity" onClick={openEditForm}>
        <img id="editButtonImg" className="asset" src="./assets/edit.svg" alt=""/>
      </button>
      <button type="button" className="modifyIcon" id="deleteButton" title="Delete activity" aria-label="Delete activity" onClick={(event) => deleteActivity(event, props.id)}>
        <img id="deleteButtonImg" className="asset" src="./assets/trash.svg" alt=""/>
      </button>
    </div>
  </>);
}