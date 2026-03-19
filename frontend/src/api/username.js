const USERNAME_URL = `${import.meta.env.VITE_API_BASE_URL}/token/username`;

export const claimUsername = async (token, username) => {
  const res = await fetch(USERNAME_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ username }),
  });
  return res;
};
