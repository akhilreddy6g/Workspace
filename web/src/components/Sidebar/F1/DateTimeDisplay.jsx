import React, { useEffect, useState } from 'react';
import { Typography } from '@mui/material';

const DateTimeDisplay = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  function getDayOfWeek(number) {
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    if (number >= 0 && number <= 6) {
        return daysOfWeek[number];
    } else {
        return "Invalid number! Please enter a number between 0 and 6.";
    }
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="dateTimeDisplay">
      <div className="dtdSubContainer">
      <Typography sx={{color:'var(--clock)', display: "flex",justifyContent: "center", fontFamily:"Cambria, Cochin, Georgia, Times, 'Times New Roman', serif", textShadow:"none"}} variant="h3">
        {currentDateTime.toLocaleTimeString()} 
      </Typography>
      <Typography sx={{color:'var(--clock)', display: "flex",justifyContent: "center", fontFamily:"Cambria, Cochin, Georgia, Times, 'Times New Roman', serif",  textShadow:"none"}} variant="h5">
        {`${currentDateTime.toLocaleDateString()}, ${getDayOfWeek(currentDateTime.getDay())}`} 
      </Typography>
      </div>
    </div>
  );
};

export default DateTimeDisplay;
