const generateReferralCode = (fullName = "") => {
  const prefix = fullName
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 4)
    .toUpperCase()
    .padEnd(4, "X");
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `${prefix}${suffix}`;
};

export { generateReferralCode };
