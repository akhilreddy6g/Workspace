import {useContext} from "react";
import Feature from "./Feature";
import featuresTabHook from "../Noncomponents";
import Userprofile from "./Userprofile";

export default function Features(){
    let {state, takeAction} = useContext(featuresTabHook);
    return (<div className={`featureContainer ${state.fthState? "featureContainer1" : "featureContainer2"}`}>
        <div className={`background ${state.darkMode && "backgdarkMode"}`}>
    <Userprofile id="0" title="userPicture" src="src/assets/user.svg"></Userprofile>
    <Feature id="1" featureName="currentSchedule" title="Current Schedule" description="What's on today, and what's happening now" show="cs" path="/current-schedule"></Feature>
    <Feature id="2" featureName="dailyActivities" title="Daily Activities" description="Activities that repeat every day" show="da" path="/daily-activities"></Feature>
    <Feature id="3" featureName="quickActivitySession" title="Quick Session" description="One focus block and the activities in it" show="qa" path="/quick-session"></Feature>
    <Feature id="4" featureName="trendsNProgress" title="Trends & Progress" description="Charts of your priorities, skips and streaks" show="tnp" path="/trends-and-progress"></Feature>
    <Feature id="5" featureName="missedActivities" title="Missed Activities" description="Past activities you can add back to today" show="ma" path="/missed-activities"></Feature>
    <Feature id="6" featureName="planAhead" title="Plan Ahead" description="Add activities to the next 7 days" show="pa" path="/plan-ahead"></Feature>
    <Feature id="7" featureName="setYourDay" title="Set Your Day" description="Split a stretch of time into sessions with breaks" show="syd" path="/set-your-day"></Feature>
    </div>
    </div>);
}