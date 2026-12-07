import PropTypes from "prop-types";
import featuresTabHook from "../Noncomponents";
import { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// Profile picture: shows the signed-in email on hover and opens the user page (/user) on click.
export default function Userprofile(props){
    const {state} = useContext(featuresTabHook);
    const navigate = useNavigate();
    const location = useLocation();
    const email = state.emailId || sessionStorage.getItem('email') || "";
    return (<div name={props.elementName} className={props.title}>
        <button type="button" className={`userPicButton ${location.pathname === "/user" ? "userPicButtonActive" : ""}`} title={email} aria-label={`Account and preferences for ${email}`} onClick={() => navigate("/user")}>
            <img src={state.darkMode? "./assets/white-user.svg":"./assets/user.svg"} id="profilepic" className={`userPic  ${state.darkMode? "profilepic1" : "profilepic2"}`} alt="" />
        </button>
    </div>);
};

Userprofile.propTypes = {
    elementName:PropTypes.string,
    className:PropTypes.string,
    src:PropTypes.string.isRequired,
    title:PropTypes.string.isRequired
};
