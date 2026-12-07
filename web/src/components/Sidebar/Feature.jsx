import {useContext} from "react";
import PropTypes from 'prop-types';
import featuresTabHook from "../Noncomponents";
import { useNavigate, useLocation } from 'react-router-dom';

Feature.propTypes = {
    featureName: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
    show: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    path: PropTypes.string.isRequired,
    description: PropTypes.string
};

export default function Feature(props) {
    const {state, takeAction} = useContext(featuresTabHook);
    const navigate = useNavigate();
    const location = useLocation();
    const isSelected = location.pathname === props.path ? "selectFeature" : "";

    const handleNavigation = () => {
        navigate(props.path);
    };

    return (
        <div 
            name={props.featureName} 
            id={"feature" + props.id} 
            className={`feature ${state.darkMode && "featuredarkMode"} ${isSelected}`} 
            title={props.description}
            onClick={() => {
                handleNavigation();
                switch (props.show) {
                    case "cs":
                        takeAction({type: "changeScheduleState"});
                        break;
                    case "da":
                        takeAction({type: "changeDailyActState"});
                        break;
                    default:
                        break;
                }
            }}
        >
            <div className="featureText">
                <p className="featureTitle">{props.title}</p>
                {/* {props.description && <p className="featureDescription">{props.description}</p>} */}
            </div>
        </div>
    );
}
