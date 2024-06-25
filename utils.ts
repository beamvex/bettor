export const getTimeString = (now: Date): string => {
  // Custom options for time formatting
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false, // 24-hour format
  };

  // Get the customized time part of the date
  const customTimeString = now.toLocaleTimeString(undefined, options);
  return customTimeString;
};

export const getRemainTime = (date1: Date, date2: Date): string => {
  const remainMillis = date1.getTime() - date2.getTime();
  const remainSecs = Math.floor((remainMillis / 1000) % 60);
  const remainMins = Math.floor(remainMillis / 1000 / 60);
  const remainTime = `${String(remainMins).padStart(2, "0")}:${String(
    remainSecs
  ).padStart(2, "0")}`;
  return remainTime;
};
