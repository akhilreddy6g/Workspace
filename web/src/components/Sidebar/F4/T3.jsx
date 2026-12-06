import React, { useEffect, useContext, useState } from 'react';
import featuresTabHook from '../../Noncomponents';
import { apiUrl, themeColor } from '../../Noncomponents';
import { BarChart } from '@mui/x-charts/BarChart';

export default function T3() {
    const [actData, changeData] = useState([]);
    const [actDates, changeDates] = useState([]);
    const { state } = useContext(featuresTabHook);
    const [filter, changeFilter] = useState(7);
    const [activity, changeActivity] = useState(null);
    const [actStreaks, changeStreak] = useState(null);
    const [loading, setLoading] = useState(true); 

    function alertMessage(message){
        takeAction({type:"changeFailedAction", payload:message});
        setTimeout(() => {
            takeAction({type:"changeFailedAction"});
        }, 3500);
      }
    
    async function alterData(days) {
        try {
            setLoading(true); 
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId || sessionMail;
            const response = await apiUrl.get(`/user-da-progress/${mail}?days=${days}`);
            const unqDates = response.data.distDates;
            const lastDate = response.data.lastDate;
            const unqActivities = response.data.distActivities;
            const allActivities = response.data.all;
            const streaks = calculateStreaks(unqActivities, allActivities);
            changeStreak(streaks);
            let finalData = new Map();
            changeData(unqActivities);
            let unqActBook = {};
            unqActivities.forEach((element, index) => {
                unqActBook[element.activity_name] = index + 1;
            });
            allActivities.forEach(element => {
                const index = unqActBook[element.activity_name];
                const dateKey = element.date_completed.split("T")[0];
                if (!finalData.has(dateKey)) {
                    finalData.set(dateKey, []);
                }
                finalData.get(dateKey).push(index);
            });
            const sortedData = Array.from(finalData, ([date, activities]) => ({ date, activities })).sort((a, b) => new Date(b.date) - new Date(a.date));
            changeDates(sortedData);
        } catch (error) {
            alertMessage("Error while fetching daily progress");
        } finally {
            setLoading(false); 
        } 
    }

    function calculateStreaks(unqActivities, allActivities) {
        const streaks = {};
        unqActivities.forEach(activity => {
            streaks[activity.activity_name] = { currentStreak: 0, maxStreak: 0 };
        });
        const activityDates = {};
        allActivities.forEach(activity => {
            const { activity_name, date_completed } = activity;
            if (!activityDates[activity_name]) {
                activityDates[activity_name] = [];
            }
            activityDates[activity_name].push(new Date(date_completed));
        });
        Object.keys(activityDates).forEach(activityName => {
            const dates = activityDates[activityName].sort((a, b) => b - a);
            let currentStreak = 0;
            let maxStreak = 0;
            let streakCount = 1;
            let now = new Date();
            let currDate = null;
            let prevDate = null;
            let currDay = null;
            let prevDay = null;
            now.setHours(now.getHours()-4);
            now.setDate(now.getDate()-1);
            let yesterday = now;
            let flag = false;
            if (yesterday.getUTCDate() == dates[0].getUTCDate()){
                flag = true
            } else {
                currentStreak = 0
            }
            for (let i = 0; i < dates.length; i++) {
                if(i==0){
                    prevDate = dates[i];
                }
                else{
                    currDate = new Date(dates[i]);
                    currDate.setDate(currDate.getDate()+1);
                    currDay = currDate.getUTCDate();
                    prevDay = prevDate.getUTCDate();
                    if(prevDay==currDay){
                        streakCount++;
                    } else{
                        if(flag){
                            currentStreak = streakCount;
                            flag = false;
                        }
                        maxStreak = Math.max(maxStreak, streakCount);
                        streakCount = 1; 
                    }
                    prevDate = dates[i];
                }
            }
            maxStreak = Math.max(maxStreak, streakCount);
            streaks[activityName].maxStreak = maxStreak;
            streaks[activityName].currentStreak = flag? maxStreak : currentStreak;
        });
        return streaks;
    };
    
    function changeNo(newNo){
        if (newNo==activity){
            changeActivity(null);
        } else {
            changeActivity(newNo);
        }
    }

    function streakTabMapping(element, index){
        return <div key={`activity-${index}-${element}`} className={`activity-${index}-${element} ${element==activity && "specialTab1"} defaultSTM`} onClick={()=>{changeNo(element)}} style={{border: '1px solid var(--border-strong)'}}>{element}</div>
    }

    function datesMapping(element, index) {
        return (
            <div key={"dateTab" + element.date} className={`dateTab${element.date} ${element.activities.includes(activity) && "specialTab2"} defaultDT`} style={{border: '0.1px solid var(--border-strong)'}}>
                <div key={"dindex" + index} className={`dindex-${index} defaultDI`} style={{color: 'var(--text)'}}>{index + 1} </div>
                <div key={"date"+ element.date} className={`date-${element.date} defaultD`} style={{color: 'var(--text)'}} title={element.date}>{element.date}</div>
                <div key={"streakOn" + element.date} className={`streakOn-${element.date} streakActNum`} style={{color: 'var(--text)'}}>{element.activities.map(streakTabMapping)}</div>
            </div>
        );
    }

    function activitiesMapping(element, index){
        return (<div key={"streakTab" + index} className={`streakTab-${index} ${index+1==activity && "specialTab1"} defaultST`} onClick={()=>{changeNo(index+1)}} style={{border: '0.1px solid var(--border-strong)'}}>
        <div key={'aindex' + index} className={`aindex-${index} defaultAI`} style={{color: 'var(--text)'}}>{index+1}</div>
        <div key={'activityElement' + index} className={`activityElement-${index} defaultAE`} style={{color: 'var(--text)'}} title={element.activity_name}>{element.activity_name}</div>
        </div>)
    }

    useEffect(() => {
        if (state.trend === "2") {
            alterData(filter);
        }
    }, [state.trend, filter]);

    if (loading) {
        return <div className={`loadingSpinner ${state.fthState ? "scheduleDisclaimer1" : "scheduleDisclaimer2"}`} ><p className="loadingText" style={{color: 'var(--text)'}}>Loading, please wait...</p></div>;
    }

    return (
        state.trend === "2" && (actData && actData.length > 0 ? (
                <>
                <div className='trendsBody'>
                    <section className='trendCard'>
                    <div className='trendCardHeader'>
                        <div>
                            <h2 className='trendCardTitle'>Daily activity streaks</h2>
                            <p className='trendCardCaption'>Each date lists the daily activities you completed, by their number on the right. Pick an activity to highlight its days and see its streak.</p>
                        </div>
                            <select className='trendSelect' name="t3Filter" value={filter} id="t3FilterIpBox" aria-label="Date range" onChange={(e) => {
                                const value = e.target.value;
                                changeFilter(value);
                            }}>
                                <option value={7}>Last week</option>
                                <option value={30}>Last month</option>
                                <option value={90}>Last 3 months</option>
                                <option value={180}>Last 6 months</option>
                                <option value={365}>Last year</option>
                                <option value="Max">Max</option>
                            </select>
                    </div>
                    <div className='tnpT3'>
                        <div className='streakContainer-1'>
                            <div className='headingContainerInitial'>
                                <div className='headingElement-1'>S.No</div>
                                <div className='headingElement-2'>Date</div>
                                <div className='headingElement-3'>Activities Completed</div>
                            </div>
                            {actDates!=null && actDates.length>0 && actDates.map(datesMapping)}
                        </div>
                        <div className='streakContainer-2'>
                            <div className='headingContainerFinal'>
                                <div className='headingElement-4'>S.No</div>
                                <div className='headingElement-5'>Activity Name</div>
                            </div>
                            {actData!=null && actData.length>0 && actData.map(activitiesMapping)}
                        </div>
                    </div>
                    {activity==null && <p className='trendCardCaption streakHint'>Select an activity to see its current and max streak.</p>}
                    { activity!=null &&
                        <div className='streakStats' style={{color: 'var(--text)'}}>
                            <p className='streakElements' style={{border: '0.1px solid var(--border)', backgroundColor: actStreaks[actData[activity-1].activity_name].currentStreak>0 && 'var(--success)'}}> Current Streak : {actStreaks!=null && actData!=null && activity!= null && actStreaks[actData[activity-1].activity_name].currentStreak} </p>
                            <p className='streakElements' style={{border: '0.1px solid var(--border)'}}> Max Streak : {actStreaks!=null && actData!=null && activity!= null && actStreaks[actData[activity-1].activity_name].maxStreak} </p>
                        </div>
                    }
                    </section>
                    <section className='trendCard'>
                    <div className='trendCardHeader'>
                        <div>
                            <h2 className='trendCardTitle'>Max vs current streak</h2>
                            <p className='trendCardCaption'>Longest run of consecutive days, and the run you're on now.</p>
                        </div>
                    </div>
                    <div
                        className='t3barChart'
                        >
                        <BarChart
                            xAxis={[
                                {
                                    scaleType: 'band',
                                    data: Object.keys(actStreaks),
                                    label: 'Activities',
                                    labelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                    tickLabelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                }
                            ]}
                            yAxis={[
                                {
                                    label: "No of Days",
                                    labelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                    tickLabelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                }
                            ]}
                            series={[
                                {
                                    label: "Max Streak",
                                    labelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                    name: 'Max Streak',
                                    data: Object.keys(actStreaks).map((key) => actStreaks[key].maxStreak), 
                                    color: themeColor('--chart-2', state.darkMode),
                                },
                                {
                                    label: "Current Streak",
                                    labelStyle: { fill:themeColor('--text', state.darkMode) }, 
                                    name: 'Current Streak',
                                    data: Object.keys(actStreaks).map((key) => actStreaks[key].currentStreak),
                                    color: themeColor('--chart-1', state.darkMode),
                                }
                            ]}
                            slotProps={{ legend: { labelStyle: { fill: themeColor('--text', state.darkMode) } } }}
                            height={300}
                        />
                    </div>
                    </section>
                </div>
            </>
            ) : ( <>
                    <div className='trendsBody'>
                        <p className="trendEmpty">Schedule daily activities regularly to view this trend.</p>
                    </div>
            </> ))
    );
}
