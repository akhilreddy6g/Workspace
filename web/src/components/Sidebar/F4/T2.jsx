import React, { useEffect, useContext, useState } from 'react';
import featuresTabHook from '../../Noncomponents';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { apiUrl, themeColor } from '../../Noncomponents';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function T2() {
    const [statData, changeData] = useState([]);
    const { state, takeAction } = useContext(featuresTabHook);
    const [filter, changeFilter] = useState(7);
    const [loading, setLoading] = useState(true); 

    function alertMessage(message){
        takeAction({type:"changeFailedAction", payload:message});
        setTimeout(() => {
            takeAction({type:"changeFailedAction"});
        }, 3500);
      }

    const options = {
        plugins: {
            title: {
                display: false,
            },
            legend: {
                display: true,
                position: 'top',
                labels: {
                    color:themeColor('--text', state.darkMode)
                }
            },
            datalabels: {
                display: false
            }
        },
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Date',
                    color:themeColor('--text', state.darkMode),
                },
                grid: {
                    display: false,
                },
                ticks: {
                    color:themeColor('--text', state.darkMode)
                },
                border: {
                    display: true,
                    color:themeColor('--text', state.darkMode),
                    width: 0.5
                }
            },
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'No of Activities',
                    color:themeColor('--text', state.darkMode)
                },
                grid: {
                    display: false
                },
                ticks: {
                    color:themeColor('--text', state.darkMode)
                },
                border: {
                    display: true,
                    color:themeColor('--text', state.darkMode),
                    width: 0.5
                }
            },
        },
    };

    async function alterData(days) {
        try {
            setLoading(true); 
            const sessionMail = sessionStorage.getItem('email');
            const mail = state.emailId || sessionMail;
            const response = await apiUrl.get(`/user-statistics/${mail}?days=${days}`);
            if (response.data.length > 0) {
                // Oldest date first, so the chart reads left to right.
                changeData([...response.data].sort((a, b) => new Date(a.date) - new Date(b.date)));
            }
        } catch (error) {
            alertMessage("Error while fetching statistics");
        } finally {
            setLoading(false); 
        }
    }

    const chartData = {
        labels: statData.map(item => new Date(item.date.split('T')[0] + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
        datasets: [
            {
                label: 'Skipped',
                data: statData.map(item => item.skipped_activities),
                backgroundColor: themeColor('--danger', state.darkMode),
                borderColor: themeColor('--danger', state.darkMode),
                borderWidth: 1,
            },
            {
                label: 'Completed',
                data: statData.map(item => item.completed_activities),
                backgroundColor: themeColor('--success', state.darkMode),
                borderColor: themeColor('--success', state.darkMode),
                borderWidth: 1,
            },
        ],
    };

    useEffect(() => {
        if (state.trend === "1"){
            alterData(filter);
        }
    }, [state.trend, filter]);

    if (loading) {
        return <div className="loadingSpinner" ><p className="loadingText" style={{color: 'var(--text)'}}>Loading, please wait...</p></div>;
    }

    return (
        state.trend === "1" && (statData.length > 0 ? (
            <div className='trendsBody'>
                <section className='trendCard'>
                    <div className='trendCardHeader'>
                        <div>
                            <h2 className='trendCardTitle'>Skipped vs completed</h2>
                            <p className='trendCardCaption'>How many activities you skipped and completed each day.</p>
                        </div>
                        <select className='trendSelect' name="t2Filter" value={filter} id="t2FilterIpBox" aria-label="Date range" onChange={(e) => {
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
                    <div className='trendChart'>
                        <Bar data={chartData} options={options} />
                    </div>
                </section>
            </div>
            ) : ( <>
                    <div className='trendsBody'>
                        <p className="trendEmpty">Schedule activities regularly to view this trend.</p>
                    </div>
            </> ))
    );
}
