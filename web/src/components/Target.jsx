import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title} from 'chart.js';
import featuresTabHook from './Noncomponents';
import { useContext, useEffect, useState} from 'react';
import { Doughnut } from 'react-chartjs-2';
import { timeToMinutes, currentTimeInMinutes } from './Noncomponents';
import { apiUrl, themeColor } from './Noncomponents';
import { convertTimeToAmPm } from './Noncomponents';

ChartJS.register(ArcElement, Tooltip, Legend, Title);

function alertMessage(message){
    takeAction({type:"changeFailedAction", payload:message});
    setTimeout(() => {
        takeAction({type:"changeFailedAction"});
    }, 3500);
  }

function getColor(status, startTime, endTime, statusList, darkMode) {
    if (status == 0) {
        statusList.push("Skipped");
        return themeColor('--danger', darkMode);
    } else if (status == 1) {
        statusList.push("Completed");
        return themeColor('--success', darkMode);
    } else if (status == null && startTime < currentTimeInMinutes() && currentTimeInMinutes() < endTime) {
        statusList.push("In Progress");
        return themeColor('--warning', darkMode);
    } else if (status == null) {
        statusList.push("Not Started Yet");
        return themeColor('--status-idle', darkMode);
    }
}

export function Target() {
    const {state, takeAction} = useContext(featuresTabHook);
    const actdata = state.combinedActivityData;
    const actNames = [];
    const actColors = [];
    const actStatus = [];
    const actTime = [];
    const timePeriod = [];
    const borderColors = [];
    var count = 0;
    const [loading, setLoading] = useState(true); 

    actdata.forEach((element, index) => {
        actNames.push((index+1) + ". " + element.activity_name);
        actColors.push(getColor(element.activity_status, timeToMinutes(element.activity_start_time), timeToMinutes(element.activity_end_time), actStatus, state.darkMode));
        actTime.push(timeToMinutes(element.activity_end_time) - timeToMinutes(element.activity_start_time));
        if(element.activity_status==1){
            count+=1;
        };
        let t1 = convertTimeToAmPm(element.activity_start_time);
        let t2 = convertTimeToAmPm(element.activity_end_time);
        timePeriod.push(`${t1} - ${t2}`);
        element.activity_type=='c'? borderColors.push(themeColor('--status-idle', state.darkMode)) : borderColors.push(themeColor('--primary', state.darkMode))
    });

    async function alterData(){
        try {
            setLoading(true); 
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId? state.emailId : sessionMail
            const combinedAct = await apiUrl.get(`/combined-activities/${mail}`);
            takeAction({type:"changeCombinedActivityData", payload: combinedAct.data})
        } catch (error) {
            alertMessage("Error while fetching the activities");
        } finally {
            setLoading(false); 
        }
      };

    const data = {
        labels: timePeriod, 
        datasets: [
            {
                label: 'Activities',
                data: actTime,
                backgroundColor: actColors, 
                borderWidth: 4,

            }
        ]
    };
    
    const options = {
        responsive: true,
        cutout: "0%",
        plugins: {
            title: {
                display: true,
                position: 'bottom',
                text: `${count}/${state.combinedActivityData.length} Completed`,
                color:themeColor('--text', state.darkMode),
                font: {
                    size: 24,  
                    align: 'center',
                    family: 'serif'
                }},
            legend: {
                display: true,
                position: 'bottom',
                labels: {
                    generateLabels: function (chart) {
                        const labels = [
                            { text: 'Completed', fillStyle: themeColor('--success', state.darkMode), fontColor:themeColor('--text', state.darkMode), padding: 20, borderColor:themeColor('--success', state.darkMode)},
                            { text: 'Skipped', fillStyle: themeColor('--danger', state.darkMode), fontColor:themeColor('--text', state.darkMode), padding: 20, borderColor:themeColor('--danger', state.darkMode)},
                            { text: 'Not Started Yet', fillStyle: themeColor('--status-idle', state.darkMode), fontColor:themeColor('--text', state.darkMode), padding: 20, borderColor:''},
                            { text: 'In Progress', fillStyle: themeColor('--warning', state.darkMode), fontColor:themeColor('--text', state.darkMode), padding: 20, borderColor:themeColor('--warning', state.darkMode)}
                        ];
                        return labels;
                    },
                    fontColor: themeColor('--on-strong', state.darkMode),
                }
            },
            tooltip: {
                callbacks: {
                    label: function (tooltipItem) {
                        return ` ${actNames[tooltipItem.dataIndex]} -> ${actStatus[tooltipItem.dataIndex]}`;
                    }
                }
            },
            datalabels: {
                display: false
            }
        },
        elements: {
            arc: {
                borderColor : themeColor('--surface', state.darkMode)
            }
        },
    };

    useEffect(() => {
          alterData();
        },[]);  

    if (loading) {
        return <div className="loadingSpinner" ><p className="loadingText" style={{color: 'var(--text)'}}>Loading, please wait...</p></div>;
    }

    return (
        <div className="currentTarget">
            <div className="targetContainer" style={{width:"80vw", height:"80vh", display:"flex", justifyContent:"center", alignItems:"center"}}>
                <Doughnut
                    data={data}
                    options={options}
                />
            </div>
        </div>
    );
};